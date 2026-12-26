import { stripAnsi } from '../tools/ansi.js'
import { checkbox, field, h, hint, output, set, textarea } from '../ui.js'

export default {
  id: 'ansi',
  title: '清理终端输出',
  group: 'Format',
  icon: 'eraser',
  color: '#475569',
  description: '清除终端和 CI 日志中的 ANSI 颜色与光标控制码',
  keywords: ['clean terminal output', 'ansi', 'escape', 'color', 'colour', 'terminal', 'console', 'log', 'strip', 'clean', 'tty', 'x1b', '033', 'ci', 'output'],
  create() {
    const source = textarea({ rows: 8, placeholder: '\\x1b[32m✓\\x1b[0m 12 passed\n\\x1b[31m✗\\x1b[0m 1 failed' })
    const trim = checkbox('清理行尾', () => update(), true)
    const squeeze = checkbox('合并空行', () => update())
    const out = output('纯文本')
    const result = h('div', { class: 'result' })
    function update() {
      if (!source.value) return set(result, hint('粘贴终端或 CI 日志。也会移除写成文本的 ANSI 控制序列。'))
      const clean = stripAnsi(source.value, { trim: trim.get(), squeeze: squeeze.get() })
      out.set(clean.text)
      set(result, out.node, hint(clean.removed ? `${clean.removed} 个转义序列已移除。` : '未发现转义序列。'))
    }
    source.addEventListener('input', update)
    update()
    return {
      node: h('div', {}, field('终端输出', source), h('div', { class: 'bar' }, trim.node, squeeze.node), result),
      focus: source,
      fill(value) {
        source.value = value
        update()
      }
    }
  }
}
