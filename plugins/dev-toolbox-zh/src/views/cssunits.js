import { lengthRows, parseLength, pxToRemInCss, toPx } from '../tools/cssunits.js'
import { errorText, field, h, hint, input, output, rows, set, textarea } from '../ui.js'

export default {
  id: 'cssunits',
  title: 'CSS 长度换算',
  group: 'Convert',
  icon: 'ruler',
  color: '#0ea5e9',
  description: 'px、rem 等单位互转，批量转换样式表',
  keywords: ['px ↔ rem', 'px', 'rem', 'em', 'pt', 'vw', 'vh', 'css', 'units', 'font size', 'tailwind', 'spacing', 'convert'],
  create() {
    const value = input({ placeholder: '24px, 1.5rem, 12pt, 50vw', class: 'mono', value: '24px' })
    const root = input({ type: 'number', value: 16, min: 1, 'aria-label': '根字号' })
    const width = input({ type: 'number', value: 1440, min: 1, 'aria-label': '视口宽度' })
    const css = textarea({ rows: 5, placeholder: '.card { padding: 24px 16px; font-size: 14px; border: 1px solid; }' })
    const result = h('div', { class: 'result' })
    const cssResult = h('div', { class: 'result' })
    const out = output('转为 rem')
    function update() {
      const base = Number(root.value) || 16
      try {
        const length = parseLength(value.value)
        set(result, length ? rows(lengthRows(toPx(length, { root: base, width: Number(width.value) || 1440 }), { root: base, width: Number(width.value) || 1440 })) : null)
      } catch (error) {
        set(result, errorText(error.message, 'cssunits'))
      }
      if (!css.value.trim()) return set(cssResult)
      const converted = pxToRemInCss(css.value, base)
      out.set(converted.css)
      set(cssResult, out.node, hint(`${converted.count} 处长度已转换，保留 0 和 1px 细边框。`))
    }
    for (const control of [value, root, width, css]) control.addEventListener('input', update)
    update()
    return {
      node: h('div', {},
        field('长度', value),
        h('div', { class: 'inline' }, field('根字号（px）', root), field('视口宽度（px）', width)),
        result,
        field('样式表转换，px → rem', css),
        cssResult),
      focus: value,
      fill(text) {
        value.value = text
        update()
      }
    }
  }
}
