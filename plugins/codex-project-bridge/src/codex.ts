import { existsSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { basename, join } from 'node:path'
import type { DatabaseSync } from 'node:sqlite'
import type { Snapshot } from './protocol'

const expansion = 'sidebar-project-expanded-v1-codex:'
const sidebar = 'unified-sidebar-project-order-v1'
const ownerKey = 'electron-renderer-content-owner'
const stateBase = '.codex-global-state'

type State = Record<string, unknown>
export type Root = { name: string; path: string; expanded: boolean }
export type Catalog = Pick<Snapshot, 'source' | 'count'> & { roots: Root[] }

function record(value: unknown): State {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as State : {}
}

function strings(value: unknown): string[] {
  return Array.isArray(value) ? value.filter(item => typeof item === 'string') : []
}

function ownerScope(state: State): string {
  const owner = state[ownerKey]
  return 'electron-owner-atoms:' + (typeof owner === 'string' && owner ? owner : 'signed-out')
}

async function openDatabase(file: string): Promise<Pick<DatabaseSync, 'exec' | 'prepare' | 'close'>> {
  if (process.versions.bun) {
    const moduleName = 'bun:sqlite'
    const { Database } = await import(moduleName)
    return new Database(file, { readonly: true })
  }
  const { DatabaseSync } = await import('node:sqlite')
  return new DatabaseSync(file, { readOnly: true })
}

async function readDatabase(file: string): Promise<State> {
  const db = await openDatabase(file)
  try {
    // 在同一只读快照内读取侧栏顺序和当前用户的展开标记。
    db.exec('PRAGMA query_only=ON; BEGIN')
    const globals = db.prepare(
      "SELECT key, value FROM settings WHERE scope = 'global' AND key IN (?, ?, ?)"
    ).all('local-projects', 'project-order', ownerKey)
    const state: State = {}
    for (const row of globals) state[String(row.key)] = JSON.parse(String(row.value))
    const scope = ownerScope(state)
    const flags = db.prepare(
      'SELECT key, value FROM settings WHERE scope = ? AND (key = ? OR key GLOB ?)'
    ).all(scope, sidebar, expansion + '*')
    const atoms: State = {}
    for (const row of flags) atoms[String(row.key)] = JSON.parse(String(row.value))
    state[scope] = atoms
    return state
  } finally {
    db.close()
  }
}

export function parseCatalog(state: State, source: Catalog['source']): Catalog {
  if (source === 'JSON' && state['local-projects'] == null) {
    const paths = strings(state['electron-saved-workspace-roots'])
    if (paths.length) {
      const roots = paths.map(path => ({ path, name: basename(path) || path, expanded: false }))
      return { source, roots, count: roots.length }
    }
  }
  if (!state['local-projects'] || typeof state['local-projects'] !== 'object' || Array.isArray(state['local-projects'])) {
    throw new Error('No project list found. Open a local project in Codex Desktop, then refresh.')
  }
  const local = record(state['local-projects'])
  const atoms = record(state[ownerScope(state)] ?? state['electron-persisted-atom-state'])
  const prefix = 'codex:project:'
  const ordered = strings(atoms[sidebar]).filter(id => id.startsWith(prefix)).map(id => id.slice(prefix.length))
  const ids = new Set([...ordered, ...strings(state['project-order']), ...Object.keys(local)])
  const roots: Root[] = []
  for (const id of ids) {
    const project = record(local[id])
    const expanded = atoms[expansion + id] === true
    for (const path of strings(project.rootPaths)) {
      const name = typeof project.name === 'string' && project.name.trim() || basename(path) || path
      roots.push({ name, path, expanded })
    }
  }
  return { source, count: Object.keys(local).length, roots }
}

export async function readCodex(directory = join(homedir(), '.codex')): Promise<Catalog> {
  const base = join(directory, stateBase)
  if (existsSync(base + '.sqlite')) {
    return parseCatalog(await readDatabase(base + '.sqlite'), 'SQLite')
  }
  if (existsSync(base + '.json')) {
    let state: State
    try {
      state = JSON.parse(readFileSync(base + '.json', 'utf8'))
    } catch {
      // 避免解析错误把旧状态文件中的私人内容带到面板。
      throw new Error('Cannot read Codex JSON. Reopen Codex Desktop and refresh.')
    }
    return parseCatalog(state, 'JSON')
  }
  throw new Error('Start Codex Desktop with the default profile, then refresh.')
}
