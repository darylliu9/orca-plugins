import { jsonToYaml, parseYaml } from '../tools/yaml.js'
import { checkbox, errorText, field, h, hint, output, segmented, set, textarea } from '../ui.js'

export default {
  id: 'yaml',
  title: 'YAML ↔ JSON',
  group: 'Convert',
  icon: 'file',
  color: '#14b8a6',
  description: '双向转换配置，按行定位错误',
  keywords: ['yaml ↔ json', 'yml', 'json', 'convert', 'kubernetes', 'k8s', 'compose', 'config', 'validate'],
  create() {
    const source = textarea({ rows: 8, placeholder: 'name: app\nreplicas: 2\nports:\n  - 80' })
    const result = h('div', { class: 'result' })
    const out = output('JSON')
    const sort = checkbox('按键名排序', () => update())
    const direction = segmented([['toJson', 'YAML → JSON'], ['toYaml', 'JSON → YAML']], 'toJson', (value) => {
      source.placeholder = value === 'toJson' ? 'name: app\nreplicas: 2\nports:\n  - 80' : '{"name": "app", "replicas": 2}'
      update()
    }, '方向')
    function update() {
      if (!source.value.trim()) return set(result, hint('多份 YAML 文档用 --- 分隔，结果合并为 JSON 数组。'))
      try {
        if (direction.get() === 'toJson') {
          const { value, documents } = parseYaml(source.value)
          out.node.querySelector('.block-head span').textContent = 'JSON'
          out.set(JSON.stringify(sort.get() ? sortKeys(value) : value, null, 2))
          set(result, out.node, documents > 1 ? hint(`${documents} 份文档已合并为数组。`) : null)
        } else {
          out.node.querySelector('.block-head span').textContent = 'YAML'
          out.set(jsonToYaml(source.value, { sortKeys: sort.get() }))
          set(result, out.node)
        }
      } catch (error) {
        set(result, errorText(error.message, 'yaml'))
      }
    }
    source.addEventListener('input', update)
    update()
    return {
      node: h('div', {}, h('div', { class: 'bar' }, direction.node, sort.node), field('输入', source), result),
      focus: source,
      fill(value) {
        source.value = value
        direction.set(/^\s*[[{]/.test(value) ? 'toYaml' : 'toJson')
      }
    }
  }
}

function sortKeys(value) {
  if (Array.isArray(value)) return value.map(sortKeys)
  if (value && typeof value === 'object') return Object.fromEntries(Object.keys(value).sort().map((key) => [key, sortKeys(value[key])]))
  return value
}
