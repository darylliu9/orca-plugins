import { redact } from '../tools/redact.js'
import { checkbox, field, h, hint, output, set, textarea } from '../ui.js'

export default {
  id: 'redact',
  title: '敏感信息脱敏',
  group: 'Text',
  icon: 'eyeoff',
  color: '#e11d48',
  description: '遮盖日志中的密钥、令牌、密码和个人信息',
  keywords: ['redact secrets', 'redact', 'mask', 'secret', 'secrets', 'token', 'api key', 'password', 'credentials', 'sanitize', 'scrub', 'log', 'share', 'issue', 'obfuscate', 'pii', 'leak'],
  create() {
    const source = textarea({ rows: 8, placeholder: 'DATABASE_URL=postgres://app:hunter2@db:5432/prod\ncurl -H "Authorization: Bearer abc123…" …' })
    const emails = checkbox('邮箱', () => update())
    const ips = checkbox('IP 地址', () => update())
    const keep = checkbox('保留末尾 4 个字符', () => update())
    const out = output('脱敏结果')
    const result = h('div', { class: 'result' })
    function update() {
      if (!source.value.trim()) return set(result, hint('遮盖 API 密钥、令牌、JWT、私钥、网址密码、认证头、Cookie 和敏感字段。相同内容使用相同标记。'))
      const { text, found, total } = redact(source.value, { emails: emails.get(), ips: ips.get(), keep: keep.get() ? 4 : 0 })
      out.set(text)
      set(result, out.node,
        total
          ? hint(`${total} 项已遮盖：${found.map(({ kind, count }) => `${count} ${kind.replace(/-/g, ' ')}`).join(', ')}。特殊格式可能遗漏，分享前请复核。`)
          : hint('未发现常见敏感信息，分享前请人工复核。'))
    }
    source.addEventListener('input', update)
    update()
    return {
      node: h('div', {}, field('文本', source), h('div', { class: 'bar' }, emails.node, ips.node, keep.node), result),
      focus: source,
      fill(value) {
        source.value = value
        update()
      }
    }
  }
}
