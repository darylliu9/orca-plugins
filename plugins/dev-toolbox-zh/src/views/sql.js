import { formatSql, minifySql } from '../tools/sql.js'
import { checkbox, field, h, hint, output, segmented, set, textarea } from '../ui.js'

export default {
  id: 'sql',
  title: 'SQL 格式化',
  group: 'Format',
  icon: 'database',
  color: '#3b82f6',
  description: '缩进、压缩和关键字大写',
  keywords: ['sql formatter', 'sql', 'query', 'format', 'prettify', 'beautify', 'minify', 'postgres', 'mysql', 'sqlite', 'select', 'orm', 'log'],
  create() {
    const source = textarea({ rows: 7, placeholder: "select id, name from users where active = true and role = 'admin' order by name" })
    const result = h('div', { class: 'result' })
    const out = output('结果')
    const upper = checkbox('关键字大写', () => update(), true)
    const style = segmented([['2', '2 个空格'], ['4', '4 个空格'], ['min', '单行']], '2', () => update(), '布局')
    function update() {
      if (!source.value.trim()) return set(result, hint('适合日志或 ORM 查询。保留字符串、引号内名称和注释。'))
      const value = style.get()
      out.set(value === 'min' ? minifySql(source.value) : formatSql(source.value, { uppercase: upper.get(), indent: ' '.repeat(Number(value)) }).trimEnd())
      set(result, out.node)
    }
    source.addEventListener('input', update)
    update()
    return {
      node: h('div', {}, field('SQL', source), h('div', { class: 'bar' }, style.node, upper.node), result),
      focus: source,
      fill(value) {
        source.value = value
        update()
      }
    }
  }
}
