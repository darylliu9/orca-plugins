import { describeJson, formatJson } from '../tools/json.js'
import { checkbox, errorText, field, h, hint, output, segmented, set, textarea } from '../ui.js'

export default {
  id: 'json',
  title: 'JSON 格式化',
  group: 'Format',
  icon: 'braces',
  color: '#eab308',
  description: '校验、缩进、压缩和排序键名',
  keywords: ['json formatter', 'format', 'prettify', 'beautify', 'minify', 'validate', 'lint', 'sort'],
  create() {
    const source = textarea({ rows: 8, placeholder: '{"示例": "粘贴 JSON"}' })
    const result = h('div', { class: 'result' })
    const out = output('结果')
    const sort = checkbox('按键名排序', () => update())
    const style = segmented([['2', '2 个空格'], ['4', '4 个空格'], ['tab', '制表符'], ['0', '压缩']], '2', () => update(), '缩进')
    function update() {
      if (!source.value.trim()) return set(result)
      try {
        const indent = style.get() === 'tab' ? '\t' : Number(style.get())
        out.set(formatJson(source.value, { indent, sort: sort.get() }))
        set(result, hint(`JSON 有效 · ${describeJson(source.value)}`), out.node)
      } catch (error) {
        set(result, errorText(error.message, 'json'))
      }
    }
    source.addEventListener('input', update)
    return {
      node: h('div', {}, field('JSON', source), h('div', { class: 'bar' }, style.node, sort.node), result),
      focus: source,
      fill(value) {
        source.value = value
        update()
      }
    }
  }
}
