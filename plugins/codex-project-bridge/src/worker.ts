import { execFile } from 'node:child_process'
import { existsSync, realpathSync, statSync } from 'node:fs'
import { isAbsolute, join, resolve } from 'node:path'
import { promisify } from 'node:util'
import type { OrcaWorkerApi } from 'orca/worker'
import { readCodex, type Catalog } from './codex.ts'
import type { ImportResult, Project, Snapshot } from './protocol'

const execute = promisify(execFile)
type Repo = { path: string; connectionId?: string | null }
type CliReply = { ok: boolean; result?: { repos?: Repo[] }; error?: { message?: string } }
type Services = {
  catalog: () => Promise<Catalog>
  list: (signal: AbortSignal) => Promise<Repo[]>
  add: (project: Project, signal: AbortSignal) => Promise<void>
}

function cliPath(): string {
  const configured = process.env.ORCA_CLI_COMMAND
  if (configured && isAbsolute(configured) && existsSync(configured)) return configured
  if (process.platform === 'linux') return 'orca-ide'
  if (process.platform === 'darwin') {
    const bundled = '/Applications/Orca.app/Contents/Resources/bin/orca'
    return existsSync(bundled) ? bundled : 'orca'
  }
  const local = process.env.LOCALAPPDATA
  const installed = local && join(local, 'Programs', 'orca', 'resources', 'bin', 'orca.exe')
  return installed && existsSync(installed) ? installed : 'orca.exe'
}

async function repoCommand(args: string[], signal: AbortSignal): Promise<CliReply> {
  const env = { ...process.env }
  delete env.ELECTRON_RUN_AS_NODE
  delete env.BUN_BE_BUN
  delete env.BUN_OPTIONS
  const command = ['repo', ...args, '--environment', 'local', '--json']
  let output: string
  try {
    const result = await execute(cliPath(), command, {
      env, signal, windowsHide: true, shell: false, timeout: 20000, maxBuffer: 8 * 1024 * 1024
    })
    output = result.stdout
  } catch (error) {
    const failure = error as { stdout?: string; code?: string; killed?: boolean }
    if (failure.code === 'ENOENT') throw new Error('Orca CLI not found. Check the local installation.')
    if (!failure.stdout || failure.killed) throw new Error('Orca CLI did not respond. Refresh and retry.')
    output = failure.stdout
  }
  const reply: CliReply = JSON.parse(output)
  if (!reply.ok) throw new Error(reply.error?.message || 'Orca rejected the operation.')
  return reply
}

const local: Services = {
  catalog: readCodex,
  async list(signal) {
    const reply = await repoCommand(['list'], signal)
    const repos = reply.result?.repos
    if (!Array.isArray(repos)) throw new Error('Cannot read the local Orca project list.')
    return repos
  },
  async add(project, signal) {
    await repoCommand(['add', '--path', project.path, '--kind', project.kind], signal)
  }
}

function validPath(path: string): boolean {
  return typeof path === 'string' && !/[\x00-\x1f]/.test(path) && isAbsolute(path)
}

function keyFor(path: string): string {
  let key = resolve(path)
  try {
    key = realpathSync.native(key)
  } catch {
    // 失效的路径仍保留在列表中，供用户核对。
  }
  return process.platform === 'win32' ? key.toLowerCase() : key
}

function inspect(path: string, existing: Set<string>, key: string): Pick<Project, 'kind' | 'status'> {
  try {
    if (statSync(path).isDirectory()) {
      const git = statSync(join(path, '.git'), { throwIfNoEntry: false })
      return {
        kind: git?.isDirectory() || git?.isFile() ? 'git' : 'folder',
        status: existing.has(key) ? 'existing' : 'available'
      }
    }
  } catch {
    // 目录离线、无访问权限或已被移走。
  }
  return { kind: 'folder', status: 'unavailable' }
}

export function projectsFrom(catalog: Catalog, repos: Repo[]): Snapshot {
  const existing = new Set(repos.filter(repo => !repo.connectionId && validPath(repo.path))
    .map(repo => keyFor(repo.path)))
  const byPath = new Map<string, Project>()
  for (const root of catalog.roots) {
    const valid = validPath(root.path)
    const key = valid ? keyFor(root.path) : 'invalid:' + root.path
    const saved = byPath.get(key)
    if (saved) {
      saved.expanded ||= root.expanded
      if (saved.name !== root.name) saved.name += ' / ' + root.name
      continue
    }
    const project: Project = { ...root, kind: 'folder', status: 'unavailable' }
    if (valid) Object.assign(project, inspect(root.path, existing, key))
    byPath.set(key, project)
  }
  const projects = [...byPath.values()].sort((a, b) => Number(b.expanded) - Number(a.expanded))
  return { projects, count: catalog.count, source: catalog.source }
}

export function createBridge(services: Services = local) {
  let adding = false
  async function scan(signal: AbortSignal): Promise<Snapshot> {
    const [catalog, repos] = await Promise.all([services.catalog(), services.list(signal)])
    return projectsFrom(catalog, repos)
  }

  async function add(paths: string[], signal: AbortSignal): Promise<ImportResult[]> {
    if (adding) throw new Error('An import is already running.')
    if (!Array.isArray(paths) || !paths.length || paths.length > 4 || !paths.every(validPath)) {
      throw new Error('Invalid project selection.')
    }
    adding = true
    try {
      // 每批最多 4 个目录，共用一次实时清单，按顺序提交以便处理部分失败。
      const snapshot = await scan(signal)
      const projects = new Map(snapshot.projects.map(project => [project.path, project]))
      const results: ImportResult[] = []
      for (const path of new Set(paths)) {
        signal.throwIfAborted()
        const project = projects.get(path)
        if (!project || project.status === 'unavailable') {
          results.push({ path, status: 'failed', message: 'Project unavailable. Refresh and retry.' })
        } else if (project.status === 'existing') {
          results.push({ path, status: 'existing' })
        } else {
          try {
            await services.add(project, signal)
            results.push({ path, status: 'added' })
          } catch (error) {
            signal.throwIfAborted()
            const message = error instanceof Error ? error.message : 'Import failed.'
            results.push({ path, status: 'failed', message })
          }
        }
      }
      return results
    } finally {
      adding = false
    }
  }
  return { scan, add }
}

export default function activate(orca: OrcaWorkerApi): void {
  const bridge = createBridge()
  orca.panels.handle('projects.scan', (_, { signal }) => bridge.scan(signal))
  orca.panels.handle('projects.add', ({ paths }, { signal }) => bridge.add(paths, signal))
}
