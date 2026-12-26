import { base64Decode, base64Encode, utf8 } from '../tools/codec.js'
import { checkbox, errorText, field, h, hint, output, segmented, set, textarea } from '../ui.js'

export default {
  id: 'base64',
  title: 'Base64 编解码',
  group: 'Encode',
  icon: 'swap',
  color: '#14b8a6',
  description: '文本与 Base64 互转，支持 URL 安全格式',
  keywords: ['base64', 'b64', 'decode', 'encode', 'base64url', 'atob', 'btoa'],
  create() {
    const source = textarea({ rows: 5, placeholder: '待编码文本' })
    const result = h('div', { class: 'result' })
    const out = output('结果')
    const urlSafe = checkbox('URL 安全格式，省略填充', () => update())
    const mode = segmented([['encode', '编码'], ['decode', '解码']], 'encode', (value) => {
      source.placeholder = value === 'encode' ? '待编码文本' : '待解码的 Base64'
      urlSafe.node.hidden = value === 'decode'
      update()
    }, '方向')
    function update() {
      const text = source.value
      if (!text) return set(result)
      try {
        if (mode.get() === 'encode') {
          out.set(base64Encode(text, urlSafe.get()))
          set(result, out.node, hint(`${utf8(text).length} 字节 → ${out.body.textContent.length} 个字符`))
        } else {
          const decoded = base64Decode(text)
          out.set(decoded.text ?? decoded.hex)
          set(result, out.node, hint(decoded.text === undefined ? `${decoded.size} 字节二进制数据，以十六进制显示` : `${decoded.size} 字节 UTF-8 文本`))
        }
      } catch (error) {
        set(result, errorText(error.message, 'base64'))
      }
    }
    source.addEventListener('input', update)
    return {
      node: h('div', {}, h('div', { class: 'bar' }, mode.node, urlSafe.node), field('输入', source), result),
      focus: source,
      fill(value) {
        source.value = value
        mode.set('decode')
      }
    }
  }
}
