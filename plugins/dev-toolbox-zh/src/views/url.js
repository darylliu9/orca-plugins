import { parseUrl, urlDecode, urlEncode } from '../tools/codec.js'
import { checkbox, errorText, field, h, output, rows, segmented, set, textarea } from '../ui.js'

const PLACEHOLDERS = {
  parse: 'https://example.com/path?query=1#top',
  encode: '待编码文本',
  decode: '已编码文本，例如 a%20b%26c'
}

export default {
  id: 'url',
  title: 'URL 编解码',
  group: 'Encode',
  icon: 'link',
  color: '#0ea5e9',
  description: '解析网址、查询参数和百分号编码',
  keywords: ['url', 'uri', 'query', 'percent', 'encodeURIComponent', 'params', 'link'],
  create() {
    const source = textarea({ rows: 4, placeholder: PLACEHOLDERS.parse })
    const result = h('div', { class: 'result' })
    const out = output('结果')
    const whole = checkbox('完整网址（保留 : / ? & =）', () => update())
    whole.node.hidden = true
    const mode = segmented([['parse', '解析'], ['encode', '编码'], ['decode', '解码']], 'parse', (value) => {
      source.placeholder = PLACEHOLDERS[value]
      whole.node.hidden = value !== 'encode'
      update()
    }, '模式')
    function update() {
      const text = source.value
      if (!text) return set(result)
      try {
        if (mode.get() === 'encode') {
          out.set(urlEncode(text, whole.get()))
          set(result, out.node)
        } else if (mode.get() === 'decode') {
          out.set(urlDecode(text))
          set(result, out.node)
        } else {
          const parts = parseUrl(text)
          if (!parts) return set(result, errorText('请输入包含协议的完整网址，例如 https://example.com。'))
          const entries = [['协议', parts.protocol], ['用户', parts.username], ['主机', parts.host], ['端口', parts.port], ['路径', parts.path], ['片段', parts.fragment]]
          set(result,
            rows(entries.filter(([, value]) => value)),
            parts.query.length ? h('div', { class: 'subhead' }, `查询参数 (${parts.query.length})`) : null,
            parts.query.length ? rows(parts.query) : null)
        }
      } catch (error) {
        set(result, errorText(error.message, 'url'))
      }
    }
    source.addEventListener('input', update)
    return {
      node: h('div', {}, h('div', { class: 'bar' }, mode.node, whole.node), field('输入', source), result),
      focus: source,
      fill(value) {
        source.value = value
        mode.set(/%[0-9a-f]{2}/i.test(value) && !/^[a-z][a-z0-9+.-]*:\/\//i.test(value) ? 'decode' : 'parse')
      }
    }
  }
}
