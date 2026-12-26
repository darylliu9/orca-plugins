import { BLACK, contrast, contrastLevel, parseColor, toHex, toHsl, toOklch, toRgb, WHITE } from '../tools/color.js'
import { errorText, field, h, hint, input, rows, set } from '../ui.js'

export default {
  id: 'color',
  title: '颜色转换',
  group: 'Convert',
  icon: 'droplet',
  color: '#ec4899',
  description: 'HEX、RGB、HSL、OKLCH 互转和对比度检查',
  keywords: ['color', 'colour', 'hex', 'rgb', 'rgba', 'hsl', 'oklch', 'css', 'contrast', 'wcag', 'picker'],
  create() {
    const source = input({ placeholder: '#3b82f6、rgb(…)、hsl(…) 或 oklch(…)' })
    const picker = h('input', { type: 'color', class: 'picker', 'aria-label': '选取颜色', value: '#3b82f6' })
    const swatch = h('div', { class: 'swatch', 'aria-hidden': 'true' })
    const result = h('div', { class: 'result' })
    function badge(ratio) {
      const level = contrastLevel(ratio)
      return { text: { Fails: '未通过', 'AA large': 'AA 大字' }[level] ?? level, kind: level === 'Fails' ? 'bad' : level === 'AA large' ? '' : 'ok' }
    }
    function update() {
      try {
        const color = parseColor(source.value)
        if (!color) {
          swatch.style.boxShadow = ''
          return set(result, hint('输入或选取颜色。支持透明度，例如 #3b82f680、rgb(59 130 246 / 0.5)。'))
        }
        // An inset shadow paints over the checkerboard, so alpha shows through it.
        swatch.style.boxShadow = `inset 0 0 0 32px ${toRgb(color)}`
        picker.value = toHex({ ...color, a: 1 })
        const onWhite = contrast(color, WHITE)
        const onBlack = contrast(color, BLACK)
        set(result,
          rows([
            ['HEX', toHex(color)],
            ['RGB', toRgb(color)],
            ['HSL', toHsl(color)],
            ['OKLCH', toOklch(color)]
          ]),
          h('div', { class: 'subhead' }, '文字对比度（WCAG 2）'),
          rows([
            ['白底', `${onWhite.toFixed(2)}:1`, badge(onWhite)],
            ['黑底', `${onBlack.toFixed(2)}:1`, badge(onBlack)]
          ]),
          color.outOfGamut ? hint('此颜色超出 sRGB 色域，已显示近似颜色。') : null,
          color.a < 1 ? hint('对比度按不透明颜色计算。') : null)
      } catch (error) {
        swatch.style.boxShadow = ''
        set(result, errorText(error.message, 'color'))
      }
    }
    function fill(value) {
      source.value = value
      update()
    }
    source.addEventListener('input', update)
    picker.addEventListener('input', () => fill(picker.value))
    fill('#3b82f6')
    return {
      node: h('div', {}, h('div', { class: 'inline color-input' }, swatch, field('颜色', source), picker), result),
      focus: source,
      fill
    }
  }
}
