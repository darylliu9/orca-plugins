import { assert, mockHost, mount, test } from 'orca/testing'
import * as panel from './panel'
import type { Snapshot } from './protocol'

const data: Snapshot = {
  count: 4, source: 'SQLite', projects: [
    { path: 'E:/A', name: '代码', kind: 'git', expanded: true, status: 'available' },
    { path: 'E:/B', name: '资料', kind: 'folder', expanded: false, status: 'available' },
    { path: 'E:/C', name: '重复', kind: 'git', expanded: true, status: 'existing' },
    { path: 'E:/D', name: '失效', kind: 'folder', expanded: true, status: 'unavailable' }
  ]
}

test('预选、搜索、手选、清空及刷新均不写入，搜索后仍可全选完整清单', async () => {
  const host = mockHost({ requests: { 'projects.scan': data } })
  const view = await mount(panel, { host, locale: 'zh-CN' })
  assert.equal(view.find({ label: '代码' })?.props.checked, true)
  assert.equal(view.find({ label: '资料' })?.props.checked, false)
  assert.equal(view.find({ label: '失效' })?.disabled, true)
  assert.equal(view.find({ label: '重复' })?.disabled, true)
  await view.type({ label: '搜索项目' }, 'E:/B')
  assert.equal(view.find({ label: '代码' }), null)
  await view.toggle({ label: '资料' })
  assert.ok(view.find({ text: '导入选中项目（1）' }))
  await view.press({ text: '清空' })
  assert.ok(view.find({ text: '导入选中项目（0）' })?.disabled)
  await view.type({ label: '搜索项目' }, '', { replace: true })
  await view.press({ text: '全选 2' })
  assert.equal(view.find({ label: '代码' })?.props.checked, true)
  await view.press({ text: '仅已展开' })
  assert.equal(view.find({ label: '资料' })?.props.checked, false)
  await view.press({ label: '刷新并预选已展开项目' })
  assert.ok(view.find({ text: '导入选中项目（1）' }))
  assert.deepEqual(view.errors, [])
  assert.deepEqual(view.refusals, [])
  await view.unmount()
})

test('全量导入跳过不可用项，单项失败后只重试失败项', async () => {
  const submitted: string[] = []
  const host = mockHost({ requests: {
    'projects.scan': data,
    'projects.add': ({ paths }) => paths.map(path => {
      submitted.push(path)
      return submitted.length === 1 ? { path, status: 'failed', message: '模拟失败' } : { path, status: 'added' }
    })
  } })
  const view = await mount(panel, { host, locale: 'zh-CN' })
  await view.press({ text: '全选 2' })
  await view.press({ text: '导入选中项目（2）' })
  assert.deepEqual(submitted, ['E:/A', 'E:/B'])
  assert.equal(view.find({ label: '资料' })?.disabled, true)
  await view.press({ text: '导入选中项目（1）' })
  assert.deepEqual(submitted, ['E:/A', 'E:/B', 'E:/A'])
  assert.ok(view.find({ text: '导入选中项目（0）' })?.disabled)
  assert.deepEqual(view.errors, [])
  assert.deepEqual(view.refusals, [])
  await view.unmount()
})

test('英文界面筛选仅导入可见项目，清除搜索后恢复其它勾选', async () => {
  const submitted: string[] = []
  const host = mockHost({ requests: {
    'projects.scan': data,
    'projects.add': ({ paths }) => {
      submitted.push(...paths)
      return paths.map(path => ({ path, status: 'added' }))
    }
  } })
  const view = await mount(panel, { host, locale: 'en-US' })
  await view.type({ label: 'Search projects' }, '资料')
  await view.press({ text: 'Select all 1' })
  await view.press({ text: 'Import selected (1)' })
  assert.deepEqual(submitted, ['E:/B'])
  await view.type({ label: 'Search projects' }, '', { replace: true })
  assert.equal(view.find({ label: '代码' })?.props.checked, true)
  await view.press({ text: '中文' })
  assert.ok(view.find({ text: '导入选中项目（1）' }))
  assert.deepEqual(view.errors, [])
  await view.unmount()
})

test('长清单分批提交且只处理预选项目', async () => {
  const sizes: number[] = []
  const projects = Array.from({ length: 11 }, (_, i) => ({ ...data.projects[0], name: 'demo' + i, path: '/demo/' + i }))
  const host = mockHost({ requests: {
    'projects.scan': { ...data, count: projects.length, projects },
    'projects.add': ({ paths }) => {
      sizes.push(paths.length)
      return paths.map(path => ({ path, status: 'added' }))
    }
  } })
  const view = await mount(panel, { host, locale: 'en' })
  await view.press({ text: 'Import selected (11)' })
  assert.deepEqual(sizes, [4, 4, 3])
  assert.deepEqual(view.errors, [])
  assert.deepEqual(view.refusals, [])
  await view.unmount()
})
