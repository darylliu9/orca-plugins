import {
  atom, Badge, Button, Callout, Checkbox, EmptyState, env, Heading, IconButton, Input,
  plugin, read, Row, Separator, set, Spinner, Stack, Text, update
} from 'orca'
import type { Project, Snapshot } from './protocol'

const snapshot = atom<Snapshot | null>(null)
const selection = atom<string[]>([])
const query = atom('')
const busy = atom('')
const stopping = atom(false)
const notice = atom('')
const errors = atom<string[]>([])
const language = atom('language', '', { persist: 'plugin' })

function t(zh: string, en: string): string {
  return (read(language) || env.locale).toLowerCase().startsWith('zh') ? zh : en
}

function describe(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

function visibleProjects(): Project[] {
  const filter = read(query).trim().toLowerCase()
  const projects = read(snapshot)?.projects ?? []
  return projects.filter(p => (p.name + ' ' + p.path).toLowerCase().includes(filter))
}

function selectMode(mode: 'expanded' | 'all' | 'none') {
  const visible = visibleProjects().filter(p => p.status === 'available')
  const next = new Set(read(selection))
  for (const p of visible) {
    if (mode === 'all' || (mode === 'expanded' && p.expanded)) next.add(p.path)
    else next.delete(p.path)
  }
  set(selection, [...next])
}

async function refresh() {
  if (read(busy)) return
  set(busy, t('正在读取项目…', 'Scanning projects…'))
  set(snapshot, null)
  set(notice, '')
  set(errors, [])
  set(query, '')
  set(selection, [])
  try {
    set(snapshot, await plugin.request('projects.scan'))
    selectMode('expanded')
  } catch (error) {
    set(errors, [describe(error)])
  } finally {
    set(busy, '')
  }
}

export function setup() {
  void refresh()
}

async function importSelected(pending: Project[]) {
  if (!pending.length || read(busy)) return
  const failures: string[] = []
  let added = 0
  let skipped = 0
  set(errors, [])
  set(notice, '')
  set(stopping, false)
  try {
    for (let start = 0; start < pending.length && !read(stopping); start += 4) {
      const batch = pending.slice(start, start + 4)
      set(busy, t('正在导入 ', 'Importing ') + (start + 1) + '–' + (start + batch.length) + ' / ' + pending.length)
      const paths = batch.map(p => p.path)
      const results = await plugin.request('projects.add', { paths }, { timeoutMs: 120000 })
      const completed = new Set<string>()
      for (const result of results) {
        if (result.status === 'failed') {
          failures.push(result.path + ' · ' + result.message)
          continue
        }
        if (result.status === 'added') added++
        else skipped++
        completed.add(result.path)
      }
      update(selection, paths => paths.filter(path => !completed.has(path)))
      update(snapshot, current => current && ({
        ...current,
        projects: current.projects.map((p): Project => completed.has(p.path) ? { ...p, status: 'existing' } : p)
      }))
    }
  } catch (error) {
    failures.push(t('导入中断，请刷新核对进度。', 'Import interrupted. Refresh to check progress. ') + describe(error))
  } finally {
    const summary = t('已导入 ' + added + ' 个', 'Imported ' + added)
    set(notice, summary + (skipped ? t('，已跳过 ', ' · Skipped ') + skipped : ''))
    set(errors, failures)
    set(busy, '')
    set(stopping, false)
  }
}

function ProjectGroup({ title, items }: { title: string; items: Project[] }) {
  if (!items.length) return null
  const selected = read(selection)
  return (
    <Stack gap="sm">
      <Row justify="between">
        <Text weight="semibold">{title}</Text>
        <Badge>{items.length}</Badge>
      </Row>
      {items.map(project => {
        const kind = project.kind === 'git' ? 'Git' : t('文件夹', 'Folder')
        return (
          <Checkbox key={project.path} label={project.name}
            description={project.status === 'unavailable' ? project.path : kind + ' · ' + project.path}
            checked={selected.includes(project.path)}
            disabled={project.status !== 'available' || !!read(busy)}
            onChange={checked => update(selection, paths => checked
              ? [...paths, project.path] : paths.filter(path => path !== project.path))}
          />
        )
      })}
    </Stack>
  )
}

export default function Panel() {
  const data = read(snapshot)
  const projects = data?.projects ?? []
  const available = projects.filter(p => p.status === 'available')
  const filter = read(query).trim()
  const visible = visibleProjects()
  const choices = visible.filter(p => p.status === 'available')
  const selected = read(selection)
  const pending = choices.filter(p => selected.includes(p.path))
  const count = pending.length
  const hidden = selected.length - count
  const expanded = projects.filter(p => p.expanded)
  const allExpandedImported = expanded.length > 0 && expanded.every(p => p.status === 'existing')
  const working = !!read(busy)
  return (
    <Stack gap="md">
      <Row justify="between" wrap>
        <Heading>{t('Codex 默认实例 · Daryl 维护版', 'Codex Desktop · Daryl')}</Heading>
        <Row gap="xs">
          <Button size="sm" variant="ghost" disabled={working} onPress={() => set(language, t('en', 'zh'))}>
            {t('EN', '中文')}
          </Button>
          <IconButton icon="refresh" label={t('刷新并预选已展开项目', 'Refresh and select expanded projects')}
            disabled={working} onPress={refresh} />
        </Row>
      </Row>
      {data && <Text muted size="sm">{t(
        data.count + ' 个项目 · ' + projects.length + ' 个目录 · ' + available.length + ' 个可导入',
        data.count + ' projects · ' + projects.length + ' paths · ' + available.length + ' available'
      )}</Text>}
      {working && <Spinner label={read(busy)} />}
      {read(notice) && <Text tone="success">{read(notice)}</Text>}
      {read(errors).length > 0 && (
        <Callout tone="danger" title={data ? t('请检查以下项目', 'Check these projects') : t('读取失败', 'Scan failed')}>
          {read(errors).map((message, index) => <Text key={index}>{message}</Text>)}
        </Callout>
      )}
      {data && (
        <Stack gap="sm">
          <Input type="search" label={t('搜索项目', 'Search projects')} labelHidden
            placeholder={t('搜索项目名或目录', 'Search by name or path')} value={read(query)}
            disabled={working} onChange={value => set(query, value)} />
          <Row gap="xs" wrap>
            <Button size="sm" variant="outline" disabled={working} onPress={() => selectMode('expanded')}>
              {t('仅已展开', 'Expanded')}
            </Button>
            <Button size="sm" variant="outline" disabled={working} onPress={() => selectMode('all')}>
              {t('全选 ', 'Select all ') + choices.length}
            </Button>
            <Button size="sm" variant="ghost" disabled={working || !count} onPress={() => selectMode('none')}>
              {t('清空', 'Clear')}
            </Button>
          </Row>
          {filter && <Text size="xs" muted>{t('仅操作搜索结果，已保留其他勾选项 ', 'Only matches will be imported. Hidden selections: ') + hidden}</Text>}
          {!filter && !working && !count && allExpandedImported && (
            <Text tone="success" size="sm">
              {t('已展开的项目均已在 Orca 中。', 'All expanded projects are already in Orca.')}
            </Text>
          )}
          <Stack align="stretch">
            {working ? (
              <Button icon="stop" disabled={read(stopping)} onPress={() => set(stopping, true)}>
                {t('本批完成后停止', 'Stop after this batch')}
              </Button>
            ) : (
              <Button icon="download" disabled={!count} onPress={() => importSelected(pending)}>
                {t('导入选中项目（' + count + '）', 'Import selected (' + count + ')')}
              </Button>
            )}
          </Stack>
          <Separator />
          {!visible.length && <EmptyState title={filter ? t('没有匹配的项目', 'No matches') : t('没有本地项目', 'No local projects')} />}
          <ProjectGroup title={t('已展开', 'Expanded projects')} items={choices.filter(p => p.expanded)} />
          <ProjectGroup title={t('其他项目', 'Other projects')} items={choices.filter(p => !p.expanded)} />
          <ProjectGroup title={t('已在 Orca', 'Already in Orca')} items={visible.filter(p => p.status === 'existing')} />
          <ProjectGroup title={t('目录不可用', 'Unavailable')} items={visible.filter(p => p.status === 'unavailable')} />
        </Stack>
      )}
    </Stack>
  )
}
