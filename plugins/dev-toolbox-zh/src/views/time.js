import { parseTime, timeRows, timeZones, zoneString } from '../tools/time.js'
import { errorText, field, h, hint, input, rows, set } from '../ui.js'

export default {
  id: 'time',
  title: '时间戳',
  group: 'Inspect',
  icon: 'clock',
  color: '#3b82f6',
  description: 'Unix 时间与日期互转，查看不同时区',
  keywords: ['timestamp', 'unix', 'epoch', 'date', 'iso', 'utc', 'timezone', 'time zone', 'milliseconds', 'convert'],
  create() {
    const source = input({ placeholder: 'Unix 时间（秒、毫秒、微秒）或日期' })
    const result = h('div', { class: 'result' })
    const zones = timeZones()
    const localZone = Intl.DateTimeFormat().resolvedOptions().timeZone
    const zone = h('select', { 'aria-label': '附加时区', onchange: () => update() },
      zones.map((name) => h('option', { value: name }, name.replace(/_/g, ' '))))
    zone.value = localZone === 'America/New_York' ? 'Europe/London' : 'America/New_York'
    const now = h('button', { type: 'button', class: 'secondary', onclick: () => fill(String(Math.floor(Date.now() / 1000))) }, '现在')
    function update() {
      try {
        const parsed = parseTime(source.value)
        if (!parsed) return set(result, hint('按长度区分秒、毫秒、微秒和纳秒。支持 2026-10-31 09:00 或 ISO 8601 日期。'))
        const zoneRows = timeRows(parsed.date)
        zoneRows.splice(1, 0, [zone.value.replace(/_/g, ' ').replace(/^.*\//, ''), zoneString(parsed.date, zone.value)])
        set(result,
          rows(zoneRows),
          hint(parsed.unit === 'date' ? '未指定时区的日期按本地时间处理。' : `按自 1970-01-01 UTC 起的${{ seconds: '秒', milliseconds: '毫秒', microseconds: '微秒', nanoseconds: '纳秒' }[parsed.unit]}数读取。`))
      } catch (error) {
        set(result, errorText(error.message, 'time'))
      }
    }
    function fill(value) {
      source.value = value
      update()
    }
    source.addEventListener('input', update)
    fill(String(Math.floor(Date.now() / 1000)))
    return {
      node: h('div', {}, h('div', { class: 'inline' }, field('时间', source), now), field('其他时区', zone), result),
      focus: source,
      fill
    }
  }
}
