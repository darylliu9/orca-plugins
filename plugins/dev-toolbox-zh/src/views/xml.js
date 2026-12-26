import { describeXml, formatXml, minifyXml } from '../tools/xml.js'
import { checkbox, errorText, field, h, hint, output, segmented, set, textarea } from '../ui.js'

export default {
  id: 'xml',
  title: 'XML 格式化',
  group: 'Format',
  icon: 'brackets',
  color: '#f97316',
  description: '美化、压缩和校验 XML、SVG 与 plist',
  keywords: ['xml formatter', 'xml', 'svg', 'plist', 'pom', 'maven', 'android', 'rss', 'soap', 'format', 'prettify', 'beautify', 'minify', 'validate'],
  create() {
    const source = textarea({ rows: 8, placeholder: '<config><item id="1">value</item></config>' })
    const result = h('div', { class: 'result' })
    const out = output('结果')
    const comments = checkbox('保留注释', () => update(), true)
    const style = segmented([['2', '2 个空格'], ['4', '4 个空格'], ['tab', '制表符'], ['min', '压缩']], '2', (value) => {
      comments.node.hidden = value !== 'min'
      update()
    }, '缩进')
    comments.node.hidden = true
    function update() {
      if (!source.value.trim()) return set(result, hint('检查标签嵌套和闭合，未校验 Schema。'))
      try {
        const value = style.get()
        out.set(value === 'min' ? minifyXml(source.value, { comments: comments.get() }) : formatXml(source.value, { indent: value === 'tab' ? '\t' : Number(value) }))
        const { root, elements } = describeXml(source.value)
        set(result, hint(`格式正确 · 根节点 <${root ?? '—'}> · ${elements} 个元素`), out.node)
      } catch (error) {
        set(result, errorText(error.message, 'xml'))
      }
    }
    source.addEventListener('input', update)
    update()
    return {
      node: h('div', {}, field('XML', source), h('div', { class: 'bar' }, style.node, comments.node), result),
      focus: source,
      fill(value) {
        source.value = value
        update()
      }
    }
  }
}
