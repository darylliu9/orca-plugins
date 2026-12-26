import { countText } from '../tools/text.js'
import { field, h, hint, rows, set, textarea } from '../ui.js'

const format = (n) => n.toLocaleString('en-US')

export default {
  id: 'stats',
  title: '文本统计',
  group: 'Text',
  icon: 'gauge',
  color: '#f97316',
  description: '字数、词数、行数、字节与阅读时间',
  keywords: ['text stats', 'count', 'length', 'characters', 'chars', 'words', 'lines', 'bytes', 'size', 'tokens', 'llm'],
  create() {
    const source = textarea({ rows: 7, placeholder: '粘贴待统计文本' })
    const result = h('div', { class: 'result' })
    function update() {
      const c = countText(source.value)
      const minutes = c.readingMinutes < 1 ? '不到 1 分钟' : `${Math.round(c.readingMinutes)} 分钟`
      set(result,
        rows([
          ['字符数', format(c.characters)],
          ['词数', format(c.words)],
          ['行数', format(c.lines)],
          ['段落数', format(c.paragraphs)],
          ['字节数（UTF-8）', format(c.bytes)],
          ['UTF-16 代码单元', format(c.codeUnits), c.codeUnits !== c.characters ? { text: 'JS .length' } : null],
          ['Token 数', `≈ ${format(c.tokens)}`, { text: '估算' }]
        ]),
        hint(`按可见字符统计，👋🏽 计为一个字符。Token 数为估算值。预计阅读时间为 ${minutes}。`))
    }
    source.addEventListener('input', update)
    update()
    return {
      node: h('div', {}, field('文本', source), result),
      focus: source,
      fill(value) {
        source.value = value
        update()
      }
    }
  }
}
