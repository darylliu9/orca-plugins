import { convert, guessFormat, TOML_TARGETS } from '../tools/toml.js'
import { errorText, field, h, hint, output, segmented, set, textarea } from '../ui.js'

const NAMES = { json: 'JSON', yaml: 'YAML', toml: 'TOML' }

export default {
  id: 'toml',
  title: 'TOML ↔ JSON / YAML',
  group: 'Convert',
  icon: 'cog',
  color: '#9333ea',
  description: '自动识别配置文件并转换格式',
  keywords: ['toml ↔ json / yaml', 'toml', 'cargo', 'rust', 'pyproject', 'python', 'poetry', 'hugo', 'netlify', 'config', 'json', 'yaml', 'convert', 'ini'],
  create() {
    const source = textarea({ rows: 8, placeholder: '[package]\nname = "app"\nversion = "0.1.0"\n\n[dependencies]\nserde = { version = "1", features = ["derive"] }' })
    const target = segmented(TOML_TARGETS, 'json', () => update(), '转换为')
    const out = output('JSON')
    const result = h('div', { class: 'result' })
    function update() {
      if (!source.value.trim()) return set(result, hint('自动识别 TOML、JSON 和 YAML。TOML 无法表示 null 或顶层数组。'))
      const from = guessFormat(source.value)
      let to = target.get()
      if (to === from) to = from === 'toml' ? 'json' : 'toml'
      try {
        out.node.querySelector('.block-head span').textContent = `${NAMES[from]} → ${NAMES[to]}`
        out.set(convert(source.value, from, to))
        set(result, out.node, target.get() === from ? hint(`输入已经是 ${NAMES[from]}，当前显示 ${NAMES[to]}。`) : null)
      } catch (error) {
        set(result, errorText(error.message, 'toml'))
      }
    }
    source.addEventListener('input', update)
    update()
    return {
      node: h('div', {}, field('输入', source), field('转换为', target.node), result),
      focus: source,
      fill(value) {
        source.value = value
        target.set(guessFormat(value) === 'toml' ? 'json' : 'toml')
      }
    }
  }
}
