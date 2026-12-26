import { decodePem } from '../tools/cert.js'
import { localString } from '../tools/time.js'
import { errorText, field, h, hint, rows, set, textarea } from '../ui.js'

const STATUS = { valid: 'ok', 'expires soon': '', expired: 'bad', 'not yet valid': 'bad' }

function certRows(c) {
  if (c.type === 'request') {
    return rows([
      ['类型', '证书签名请求'],
      ['主题', c.subject.text],
      c.san.length ? ['备用名称（SAN）', c.san.join('\n')] : null,
      ['密钥', c.key.label.replace('-bit', ' 位')],
      ['签名', c.signature]
    ].filter(Boolean))
  }
  const days = c.daysLeft >= 0 ? `剩余 ${c.daysLeft} 天` : `${-c.daysLeft} 天前`
  return rows([
    ['通用名称', c.subject.cn ?? '—', c.selfSigned ? { text: '自签名' } : c.ca ? { text: 'CA' } : null],
    c.san.length ? ['备用名称（SAN）', c.san.join('\n')] : null,
    ['到期时间', localString(c.notAfter), { text: `${{ valid: '有效', expired: '已过期', 'expires soon': '即将到期', 'not yet valid': '尚未生效' }[c.status]} · ${days}`, kind: STATUS[c.status] }],
    ['生效时间', localString(c.notBefore)],
    ['签发者', c.issuer.text],
    ['主题', c.subject.text],
    ['密钥', c.key.label.replace('-bit', ' 位')],
    ['签名', c.signature],
    c.keyUsage.length ? ['密钥用途', c.keyUsage.join(', ')] : null,
    c.extKeyUsage.length ? ['扩展用途', c.extKeyUsage.join(', ')] : null,
    ['序列号', c.serial],
    ['SHA-256', c.sha256],
    ['SHA-1', c.sha1]
  ].filter(Boolean))
}

export default {
  id: 'cert',
  title: '证书解析',
  group: 'Inspect',
  icon: 'badge',
  color: '#22c55e',
  description: '查看 X.509 证书链、签名请求和有效期',
  keywords: ['certificate decoder', 'ssl', 'tls', 'x509', 'x.509', 'pem', 'certificate', 'cert', 'csr', 'expiry', 'expire', 'san', 'fingerprint', 'https', 'letsencrypt', 'chain'],
  create() {
    const source = textarea({ rows: 6, placeholder: '-----BEGIN CERTIFICATE-----\n…\n-----END CERTIFICATE-----' })
    const result = h('div', { class: 'result' })
    function update() {
      try {
        const certs = decodePem(source.value)
        if (!certs) return set(result, hint('粘贴单张证书、完整证书链（fullchain.pem）或 CSR。'))
        set(result, certs.map((c, i) => h('div', { class: 'stack' },
          certs.length > 1 ? h('div', { class: 'subhead' }, i === 0 ? '证书 1 · 叶证书' : `证书 ${i + 1}${c.ca ? ' · CA' : ''}`) : null,
          certRows(c))))
      } catch (error) {
        set(result, errorText(error.message, 'cert'))
      }
    }
    source.addEventListener('input', update)
    update()
    return {
      node: h('div', {}, field('PEM', source), result),
      focus: source,
      fill(value) {
        source.value = value
        update()
      }
    }
  }
}
