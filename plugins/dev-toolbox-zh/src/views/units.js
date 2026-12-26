import { durationRows, parseDuration, parseSize, sizeRows } from '../tools/units.js'
import { errorText, field, h, hint, input, rows, segmented, set } from '../ui.js'

const PLACEHOLDERS = { size: '1.5 GB、512 MiB、2g 或 1048576', duration: '1h30m、90s、250ms、01:30:00 或 PT1H30M' }

export default {
  id: 'units',
  title: '大小与时长换算',
  group: 'Convert',
  icon: 'ruler',
  color: '#eab308',
  description: '数据容量、字节和时间单位转换',
  keywords: ['size & duration', 'bytes', 'kb', 'mb', 'gb', 'kib', 'mib', 'gib', 'size', 'storage', 'memory', 'duration', 'time', 'ms', 'seconds', 'minutes', 'timeout', 'iso 8601', 'units'],
  create() {
    const source = input({ class: 'mono' })
    const result = h('div', { class: 'result' })
    const unit = segmented([['ms', '毫秒'], ['s', '秒']], 'ms', () => update(), '纯数字单位')
    const unitField = h('div', { class: 'inline', hidden: true }, field('纯数字单位', unit.node))
    const mode = segmented([['size', '容量'], ['duration', '时长']], 'size', (value) => {
      source.placeholder = PLACEHOLDERS[value]
      unitField.hidden = value !== 'duration'
      update()
    }, '类型')
    source.placeholder = PLACEHOLDERS.size
    function update() {
      try {
        if (mode.get() === 'size') {
          const bytes = parseSize(source.value)
          if (bytes === null) return set(result, hint('KB、MB、GB 按 1000 换算，KiB、MiB、GiB 和单独的 k、m、g 按 1024 换算。'))
          set(result, rows(sizeRows(bytes)))
        } else {
          const ms = parseDuration(source.value, unit.get())
          if (ms === null) return set(result, hint('支持 Go 与 Prometheus 写法（1h30m）、时钟（01:30:00）及 ISO 8601（PT1H30M）。'))
          set(result, rows(durationRows(ms)))
        }
      } catch (error) {
        set(result, errorText(error.message, 'units'))
      }
    }
    source.addEventListener('input', update)
    update()
    return {
      node: h('div', {}, mode.node, field('数值', source), unitField, result),
      focus: source,
      fill(value) {
        source.value = value
        mode.set(/^\s*(\d+(\.\d+)?\s*(b|bytes?|[kmgtp]i?b|[kmgt])\s*)$/i.test(value) ? 'size' : 'duration')
      }
    }
  }
}
