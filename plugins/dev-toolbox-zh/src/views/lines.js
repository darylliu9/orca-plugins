import { processLines, SORTS } from '../tools/text.js'
import { checkbox, field, h, hint, output, set, textarea } from '../ui.js'

export default {
  id: 'lines',
  title: '文本行处理',
  group: 'Text',
  icon: 'lines',
  color: '#3b82f6',
  description: '去重、排序、去空行、清理空格、反转或打乱',
  keywords: ['line tools', 'sort', 'unique', 'dedupe', 'duplicate', 'uniq', 'trim', 'empty', 'reverse', 'shuffle', 'list'],
  create() {
    const source = textarea({ rows: 7, placeholder: '每行一项' })
    const result = h('div', { class: 'result' })
    const out = output('结果')
    const sort = h('select', { 'aria-label': '顺序', onchange: () => update() }, SORTS.map(([value, label]) => h('option', { value }, label)))
    const trim = checkbox('去除首尾空白', () => update(), true)
    const dropEmpty = checkbox('删除空行', () => update(), true)
    const unique = checkbox('去重', () => update(), true)
    const ignoreCase = checkbox('忽略大小写', () => update())
    function update() {
      if (!source.value) return set(result)
      const lines = processLines(source.value, {
        trim: trim.get(), dropEmpty: dropEmpty.get(), unique: unique.get(), ignoreCase: ignoreCase.get(), sort: sort.value
      })
      out.set(lines.text)
      const removed = lines.duplicates ? `，已移除 ${lines.duplicates} 个重复行` : ''
      set(result, out.node, hint(`${lines.before} 行 → ${lines.after} 行${removed}。自然排序时 file9 排在 file10 前。`))
    }
    source.addEventListener('input', update)
    return {
      node: h('div', {},
        field('行数', source),
        h('div', { class: 'inline' }, field('顺序', sort)),
        h('div', { class: 'bar' }, trim.node, dropEmpty.node, unique.node, ignoreCase.node),
        result),
      focus: source,
      fill(value) {
        source.value = value
        update()
      }
    }
  }
}
