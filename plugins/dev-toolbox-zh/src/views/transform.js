import { transform, TRANSFORMS } from '../tools/transform.js'
import { errorText, field, h, hint, input, output, segmented, set, textarea } from '../ui.js'

const NOTES = {
  accents: '移除音标，包括越南语 đ，例如 Tiếng Việt → Tieng Viet。',
  slug: '逐行生成小写 ASCII 短链接名，单词间以短横线连接。',
  sqlIn: '保留数字，文本加引号，单引号重复转义。',
  jsonArray: '纯数字列表转为数值数组。',
  table: '粘贴制表符分隔的表格或 CSV，首行为表头。',
  straight: '将弯引号、撇号、省略号及不换行空格转为普通 ASCII 字符。'
}

export default {
  id: 'transform',
  title: '文本转换',
  group: 'Text',
  icon: 'wand',
  color: '#10b981',
  description: '去音标、拼接列表、SQL IN 与 Markdown 表格',
  keywords: ['text transform', 'accents', 'diacritics', 'vietnamese', 'bo dau', 'slug', 'slugify', 'sql', 'in', 'list', 'join', 'split', 'quote', 'wrap', 'markdown', 'table', 'trim', 'whitespace', 'reverse', 'tabs'],
  create() {
    const source = textarea({ rows: 6, placeholder: '输入文本，或每行一项' })
    const result = h('div', { class: 'result' })
    const out = output('结果')
    const prefix = input({ value: "'", 'aria-label': '行前', class: 'mono' })
    const suffix = input({ value: "',", 'aria-label': '行后', class: 'mono' })
    const separator = input({ value: ', ', 'aria-label': '分隔符', class: 'mono' })
    const wrapOptions = h('div', { class: 'inline', hidden: true }, field('前缀', prefix), field('后缀', suffix))
    const listOptions = h('div', { class: 'inline', hidden: true }, field('分隔符', separator))
    const note = hint('')
    const action = segmented(TRANSFORMS.map(([id, label]) => [id, label]), 'accents', () => update(), '转换')
    action.node.classList.add('chips-grid')
    function update() {
      const id = action.get()
      wrapOptions.hidden = id !== 'wrap'
      listOptions.hidden = id !== 'toList'
      note.textContent = NOTES[id] ?? ''
      if (!source.value) return set(result)
      try {
        out.set(transform(source.value, id, { prefix: prefix.value, suffix: suffix.value, separator: separator.value.replace(/\\t/g, '\t').replace(/\\n/g, '\n') }))
        set(result, out.node)
      } catch (error) {
        set(result, errorText(error.message, 'transform'))
      }
    }
    for (const control of [source, prefix, suffix, separator]) control.addEventListener('input', update)
    update()
    return {
      node: h('div', {}, field('输入', source), action.node, wrapOptions, listOptions, note, result),
      focus: source,
      fill(value) {
        source.value = value
        update()
      }
    }
  }
}
