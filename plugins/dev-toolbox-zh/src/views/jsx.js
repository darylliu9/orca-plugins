import { htmlToJsx } from '../tools/jsx.js'
import { checkbox, field, h, hint, input, output, set, textarea } from '../ui.js'

export default {
  id: 'jsx',
  title: 'HTML 转 JSX',
  group: 'Convert',
  icon: 'atom',
  color: '#06b6d4',
  description: '转换 HTML、SVG、属性和内联样式',
  keywords: ['html to jsx', 'jsx', 'react', 'html', 'svg', 'tsx', 'component', 'classname', 'icon', 'convert', 'next'],
  create() {
    const source = textarea({ rows: 8, placeholder: '<div class="card" style="padding: 8px">\n  <img src="a.png">\n</div>' })
    const wrap = checkbox('封装为组件', () => update())
    const name = input({ value: '组件', 'aria-label': '组件名' })
    const nameField = h('div', { class: 'inline', hidden: true }, field('组件名', name))
    const result = h('div', { class: 'result' })
    const out = output('JSX')
    function update() {
      nameField.hidden = !wrap.get()
      if (!source.value.trim()) return set(result, hint('转换属性名、内联样式、空元素、注释、事件处理器与文本中的花括号。'))
      const component = wrap.get() ? (name.value.trim() || '组件').replace(/^[a-z]/, (c) => c.toUpperCase()).replace(/[^\w$]/g, '') : null
      out.set(htmlToJsx(source.value, { component }))
      set(result, out.node)
    }
    source.addEventListener('input', update)
    name.addEventListener('input', update)
    update()
    return {
      node: h('div', {}, field('HTML 或 SVG', source), wrap.node, nameField, result),
      focus: source,
      fill(value) {
        source.value = value
        update()
      }
    }
  }
}
