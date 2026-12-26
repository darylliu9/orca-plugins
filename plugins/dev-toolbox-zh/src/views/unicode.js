import { decodeUnicode, encodeUnicode, UNICODE_MODES } from '../tools/unicode.js'
import { checkbox, errorText, field, h, hint, output, segmented, set, textarea } from '../ui.js'

export default {
  id: 'unicode',
  title: 'Unicode 编码',
  group: 'Encode',
  icon: 'code',
  color: '#14b8a6',
  description: 'Unicode、HTML 和 CSS 转义互转',
  keywords: ['unicode', '转义', '\\u', '码点', 'html entity', 'css'],
  create() {
    const source = textarea({ rows: 5, placeholder: '输入中文或转义文本' })
    const result = h('div', { class: 'result' })
    const out = output('结果')
    const mode = segmented(UNICODE_MODES, 'utf16', update, '编码格式')
    const direction = segmented([['encode', '编码'], ['decode', '解码']], 'encode', update, '方向')
    const ascii = checkbox('保留 ASCII 字符', update, true)
    function update() {
      ascii.node.hidden = direction.get() === 'decode' || ['css', 'point'].includes(mode.get())
      if (!source.value) return set(result, hint('输入文本后即时转换。'))
      try {
        const value = direction.get() === 'encode' ? encodeUnicode(source.value, mode.get(), ascii.get()) : decodeUnicode(source.value, mode.get())
        out.set(value)
        set(result, out.node)
      } catch (error) {
        set(result, errorText(error.message, 'unicode'))
      }
    }
    source.addEventListener('input', update)
    update()
    return {
      node: h('div', {}, h('div', { class: 'bar' }, mode.node, direction.node, ascii.node), field('输入', source), result),
      focus: source
    }
  }
}
