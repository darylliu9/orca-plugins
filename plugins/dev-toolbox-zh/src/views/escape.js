import { ESCAPERS } from '../tools/escape.js'
import { errorText, field, h, hint, output, segmented, set, textarea } from '../ui.js'

const NOTES = {
  html: { escape: '将 HTML 文本和属性中的特殊符号转为实体。', unescape: '解析命名实体（&hellip;）和数字实体（&#8230;、&#x2026;）。' },
  json: { escape: '输出 JSON 或 JavaScript 字符串字面量的内部内容。', unescape: '可省略首尾引号。' },
  unicode: { escape: '将非 ASCII 字符转为 JSON、JavaScript 和 Java 支持的 Unicode 转义。', unescape: '支持四位、花括号、十六进制和 U+ 码点形式。' }
}

export default {
  id: 'escape',
  title: '文本转义',
  group: 'Encode',
  icon: 'code',
  color: '#f97316',
  description: 'HTML 实体、JSON 字符串与 Unicode 转义和还原',
  keywords: ['escape', 'unescape', 'html', 'entities', 'entity', 'json', 'string', 'stringify', 'unicode', 'quote', 'backslash', '\\u'],
  create() {
    const source = textarea({ rows: 5, placeholder: '待转义文本' })
    const result = h('div', { class: 'result' })
    const out = output('结果')
    const note = hint('')
    const kind = segmented(Object.entries(ESCAPERS).map(([id, { label }]) => [id, label]), 'html', () => update(), '格式')
    const direction = segmented([['escape', '转义'], ['unescape', '还原']], 'escape', (value) => {
      source.placeholder = value === 'escape' ? '待转义文本' : '待还原文本'
      update()
    }, '方向')
    function update() {
      note.textContent = NOTES[kind.get()][direction.get()]
      if (!source.value) return set(result)
      try {
        out.set(ESCAPERS[kind.get()][direction.get()](source.value))
        set(result, out.node)
      } catch (error) {
        set(result, errorText(error.message, 'escape'))
      }
    }
    source.addEventListener('input', update)
    update()
    return {
      node: h('div', {}, h('div', { class: 'bar' }, kind.node, direction.node), field('输入', source), note, result),
      focus: source,
      fill(value) {
        source.value = value
        kind.set(/&(#\d+|#x[0-9a-f]+|[a-z]+);/i.test(value) ? 'html' : 'unicode')
        direction.set('unescape')
      }
    }
  }
}
