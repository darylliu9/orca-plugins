import { bytesToBase64, utf8 } from '../tools/codec.js'
import { DIGESTS, hex, hmac } from '../tools/hash.js'
import { field, h, hint, input, rows, segmented, set, textarea } from '../ui.js'

export default {
  id: 'hash',
  title: '哈希与 HMAC',
  group: 'Generate',
  icon: 'hash',
  color: '#84cc16',
  description: '计算文本摘要和消息认证码',
  keywords: ['hash & hmac', 'md5', 'sha', 'sha1', 'sha256', 'sha512', 'digest', 'checksum', 'hmac', 'signature', 'webhook'],
  create() {
    const source = textarea({ rows: 4, placeholder: '待计算摘要的文本（UTF-8）' })
    const key = input({ placeholder: '可选，HMAC 密钥' })
    const result = h('div', { class: 'result' })
    const encoding = segmented([['hex', '十六进制'], ['base64', 'Base64']], 'hex', () => update(), '输出编码')
    function update() {
      const message = utf8(source.value)
      const secret = key.value ? utf8(key.value) : null
      const encode = encoding.get() === 'hex' ? hex : (bytes) => bytesToBase64(bytes)
      set(result,
        rows(Object.keys(DIGESTS).map((name) => [
          secret ? `HMAC-${name}` : name,
          encode(secret ? hmac(name, secret, message) : DIGESTS[name].digest(message))
        ])),
        hint(secret
          ? '使用密钥计算 HMAC，可用于核对 GitHub、Stripe 和 Slack 的 Webhook 签名。'
          : 'MD5 和 SHA-1 仅适合一般校验。'))
    }
    source.addEventListener('input', update)
    key.addEventListener('input', update)
    update()
    return {
      node: h('div', {}, field('文本', source), field('HMAC 密钥', key), encoding.node, result),
      focus: source,
      fill(value) {
        source.value = value
        update()
      }
    }
  }
}
