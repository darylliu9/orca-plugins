import { parseSshKeys } from '../tools/sshkey.js'
import { errorText, field, h, hint, rows, set, textarea } from '../ui.js'

export default {
  id: 'sshkey',
  title: 'SSH 公钥',
  group: 'Inspect',
  icon: 'fingerprint',
  color: '#64748b',
  description: '查看密钥类型、长度与指纹',
  keywords: ['ssh key', 'ssh', 'key', 'public key', 'pub', 'fingerprint', 'authorized_keys', 'ed25519', 'rsa', 'ecdsa', 'github', 'deploy key'],
  create() {
    const source = textarea({ rows: 5, placeholder: 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAA… you@laptop\n\n也可粘贴完整的 authorized_keys 文件。' })
    const result = h('div', { class: 'result' })
    function update() {
      if (!source.value.trim()) return set(result, hint('请仅粘贴公钥（.pub），对照 GitHub 或 ssh 显示的 SHA256 指纹。'))
      try {
        const { keys, errors } = parseSshKeys(source.value)
        set(result,
          keys.map((key, i) => h('div', { class: 'stack' },
            keys.length > 1 ? h('p', { class: 'subhead' }, `公钥 ${i + 1}${key.comment ? ` · ${key.comment}` : ''}`) : null,
            rows([
              ['类型', key.label, key.weak ? { text: '弱密钥', kind: 'bad' } : null],
              key.bits ? ['长度', `${key.bits} 位`] : null,
              ['SHA256', key.sha256],
              ['MD5', key.md5],
              key.comment ? ['备注', key.comment] : null,
              key.options ? ['选项', key.options] : null
            ].filter(Boolean)))),
          errors.map((message) => errorText(message, 'sshkey')),
          keys.some((key) => key.weak) ? hint('当前 OpenSSH 可能拒绝低于 2048 位的 RSA 密钥及 DSA 密钥。') : null)
      } catch (error) {
        set(result, errorText(error.message, 'sshkey'))
      }
    }
    source.addEventListener('input', update)
    update()
    return {
      node: h('div', {}, field('公钥', source), result),
      focus: source,
      fill(value) {
        source.value = value
        update()
      }
    }
  }
}
