import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { assert, test } from 'orca/testing'
import { parseCatalog, type Catalog } from './codex.ts'
import { createBridge, projectsFrom } from './worker.ts'

const directory = dirname(fileURLToPath(import.meta.url))
const base = { name: '项目 A', path: directory, expanded: false }
const catalog: Catalog = { roots: [base], source: 'SQLite', count: 1 }
const signal = new AbortController().signal

test('使用当前用户的侧栏顺序，保留多目录，忽略孤立项和其他用户的状态', () => {
  const data = parseCatalog({
    'local-projects': { a: { rootPaths: ['A'] }, b: { rootPaths: ['B', 'C'] } },
    'project-order': ['a', 'b'],
    'electron-renderer-content-owner': 'current',
    'electron-owner-atoms:current': {
      'unified-sidebar-project-order-v1': ['codex:project:old', 'codex:project:b'],
      'sidebar-project-expanded-v1-codex:b': true
    },
    'electron-owner-atoms:signed-out': { 'sidebar-project-expanded-v1-codex:a': true }
  }, 'SQLite')
  assert.deepEqual(data.roots.map(r => [r.path, r.expanded]), [['B', true], ['C', true], ['A', false]])
  assert.equal(data.count, 2)
})

test('兼容旧 JSON，未记录的展开状态默认关闭，错误格式明确报错', () => {
  const data = parseCatalog({ 'local-projects': { a: { rootPaths: ['A'] } } }, 'JSON')
  assert.equal(data.roots[0].expanded, false)
  assert.throws(() => parseCatalog({}, 'JSON'), /No project list/)
})

test('合并路径和展开标记，忽略其它主机，仅允许可用目录', () => {
  const roots = [base, { name: '别名', path: directory + '/', expanded: true },
    { ...base, path: join(directory, 'missing-folder') }, { ...base, path: '../' }]
  const snapshot = projectsFrom({ ...catalog, roots }, [{ path: directory, connectionId: 'ssh' }])
  assert.deepEqual(snapshot.projects.map(p => p.status), ['available', 'unavailable', 'unavailable'])
  assert.equal(snapshot.projects[0].expanded, true)
  assert.equal(snapshot.projects[0].name, '项目 A / 别名')
  assert.equal(snapshot.projects[0].kind, 'folder')
})

test('提交时校验最新清单，拒绝任意路径，重复请求只添加一次', async () => {
  const added: string[] = []
  const bridge = createBridge({
    catalog: async () => catalog,
    list: async () => added.map(path => ({ path })),
    add: async project => { added.push(project.path) }
  })
  const results = await bridge.add([dirname(directory), directory, directory], signal)
  assert.deepEqual(results.map(item => item.status), ['failed', 'added'])
  assert.equal((await bridge.add([directory], signal))[0].status, 'existing')
  assert.deepEqual(added, [directory])
})

test('并发请求互斥，失败后能重试，取消后不再写入', async () => {
  let tries = 0
  const bridge = createBridge({
    catalog: async () => catalog, list: async () => [],
    add: async () => { if (++tries === 1) throw new Error('模拟失败') }
  })
  const first = bridge.add([directory], signal)
  await assert.rejects(bridge.add([directory], signal), /already running/)
  assert.equal((await first)[0].message, '模拟失败')
  assert.equal((await bridge.add([directory], signal))[0].status, 'added')
  await assert.rejects(bridge.add([directory], AbortSignal.abort()))
  assert.equal(tries, 2)
})

test('一批共用一次清单，逐项保留失败结果并校验路径', async () => {
  const parent = dirname(directory)
  let scans = 0
  const bridge = createBridge({
    catalog: async () => ({ ...catalog, roots: [base, { ...base, path: parent }] }),
    list: async () => { scans++; return [] },
    add: async project => { if (project.path === directory) throw new Error('failed') }
  })
  const results = await bridge.add([directory, parent], signal)
  assert.deepEqual(results.map(r => r.status), ['failed', 'added'])
  await assert.rejects(bridge.add(['../'], signal), /Invalid/)
  await assert.rejects(bridge.add(Array(5).fill(directory), signal), /Invalid/)
  assert.equal(scans, 1)
})

test('旧版仅提供工作区路径时允许手动勾选', () => {
  const data = parseCatalog({ 'electron-saved-workspace-roots': [directory] }, 'JSON')
  assert.deepEqual(data.roots, [{ path: directory, expanded: false, name: 'src' }])
})
