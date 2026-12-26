import { compareVersions, describeRange, increment, parseVersion, satisfies, sortVersions } from '../tools/semver.js'
import { errorText, field, h, hint, input, output, rows, segmented, set, textarea } from '../ui.js'

export default {
  id: 'semver',
  title: '语义版本',
  group: 'Inspect',
  icon: 'tag',
  color: '#10b981',
  description: '比较版本、检查 npm 版本范围和排序',
  keywords: ['semver', 'version', 'range', 'caret', 'tilde', 'npm', 'package.json', 'compare', 'sort', 'bump', 'release'],
  create() {
    const version = input({ placeholder: '1.4.2', class: 'mono', 'aria-label': '版本' })
    const range = input({ placeholder: '^1.2.0 || >=2.1.0 <3', class: 'mono', 'aria-label': '范围' })
    const list = textarea({ rows: 6, placeholder: '1.10.0\n1.2.0\n1.2.0-beta.2\n2.0.0' })
    const result = h('div', { class: 'result' })
    const sorted = output('排序结果')
    const mode = segmented([['check', '检查'], ['sort', '排序']], 'check', () => layout(), '模式')
    const checkFields = h('div', { class: 'stack' }, field('版本', version), field('范围或另一版本', range))
    const sortFields = field('每行一个版本', list)
    function layout() {
      checkFields.hidden = mode.get() !== 'check'
      sortFields.hidden = mode.get() !== 'sort'
      update()
    }
    function update() {
      try {
        if (mode.get() === 'sort') {
          if (!list.value.trim()) return set(result, hint('预发布版排在正式版之前，例如 1.0.0-rc.1 < 1.0.0。'))
          const { sorted: ordered, invalid } = sortVersions(list.value.split('\n'))
          sorted.set(ordered.join('\n'))
          return set(result, sorted.node, invalid.length ? errorText(`无效版本：${invalid.join(', ')}`) : null)
        }
        const v = version.value.trim()
        const r = range.value.trim()
        if (!v) return set(result, hint('npm 范围中，^ 保持最左非零位，~ 允许补丁升级，1.x 接受任意 1.y.z。'))
        const parsed = parseVersion(v)
        const out = []
        if (r) {
          let isVersion = true
          try {
            parseVersion(r)
          } catch {
            isVersion = false
          }
          if (isVersion) {
            const c = compareVersions(parsed, r)
            out.push(rows([['比较', `${v} ${c < 0 ? '<' : c > 0 ? '>' : '='} ${r}`]]))
          } else {
            const ok = satisfies(parsed, r)
            out.push(rows([
              ['满足范围', ok ? '是' : '否', ok ? { text: '在范围内', kind: 'ok' } : { text: '超出范围', kind: 'bad' }],
              ['范围含义', describeRange(r)]
            ]))
            if (!ok && parsed.prerelease.length) out.push(hint('预发布版本只匹配明确包含相同 x.y.z 预发布版本的范围。'))
          }
        }
        out.push(h('p', { class: 'subhead' }, '下一版本'), rows([
          ['补丁', increment(v, 'patch')],
          ['次版本', increment(v, 'minor')],
          ['主版本', increment(v, 'major')],
          ['预发布', increment(v, 'prerelease')]
        ]))
        set(result, ...out)
      } catch (error) {
        set(result, errorText(error.message, 'semver'))
      }
    }
    for (const node of [version, range, list]) node.addEventListener('input', update)
    layout()
    return {
      node: h('div', {}, h('div', { class: 'bar' }, mode.node), checkFields, sortFields, result),
      focus: version,
      fill(value) {
        const text = value.trim()
        if (text.includes('\n')) {
          list.value = text
          mode.set('sort')
        } else if (/^[v=]?\d+\.\d+\.\d+\S*$/.test(text)) {
          version.value = text
          mode.set('check')
        } else {
          range.value = text
          mode.set('check')
        }
      }
    }
  }
}
