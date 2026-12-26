import { basicAuth, describeHash, hashPassword, htpasswdLine, MAX_BYTES, tooLong, verifyPassword } from '../tools/bcrypt.js'
import { errorText, field, h, hint, input, rows, segmented, set } from '../ui.js'

export default {
  id: 'bcrypt',
  title: 'bcrypt 与基本认证',
  group: 'Generate',
  icon: 'shield',
  color: '#64748b',
  description: '生成或验证密码哈希，生成 htpasswd 和 Basic Auth',
  keywords: ['bcrypt & basic auth', 'bcrypt', 'password', 'hash', 'verify', 'compare', 'htpasswd', 'nginx', 'apache', 'basic auth', 'authorization', 'header', 'seed'],
  create() {
    const user = input({ placeholder: '用户名（htpasswd 与基本认证）', value: 'admin' })
    const password = input({ type: 'text', placeholder: '密码' })
    const hash = input({ placeholder: '$2b$10$…', class: 'mono' })
    const cost = input({ type: 'number', min: 4, max: 15, value: 10, 'aria-label': '计算成本' })
    const result = h('div', { class: 'result' })
    let run = 0
    const hashFields = h('div', { class: 'stack' }, h('div', { class: 'inline' }, field('用户名', user), field('计算成本', cost)))
    const verifyFields = h('div', { class: 'stack', hidden: true }, field('哈希', hash))
    const mode = segmented([['hash', '哈希'], ['verify', '验证']], 'hash', (value) => {
      hashFields.hidden = value !== 'hash'
      verifyFields.hidden = value !== 'verify'
      update()
    }, '模式')
    async function update() {
      const id = ++run
      const pw = password.value
      if (!pw) return set(result, hint('本机计算，成本每增加 1，耗时约翻倍。常用值为 10 至 12。'))
      const warning = tooLong(pw) ? errorText(`bcrypt 只使用密码的前 ${MAX_BYTES} 字节。`) : null
      try {
        if (mode.get() === 'hash') {
          const rounds = Math.min(15, Math.max(4, Number(cost.value) || 10))
          set(result, hint(`正在计算哈希，成本 ${rounds}…`))
          const started = performance.now()
          const value = await hashPassword(pw, rounds)
          if (id !== run) return
          const took = Math.round(performance.now() - started)
          set(result,
            rows([
              ['bcrypt', value],
              ['htpasswd', htpasswdLine(user.value || 'admin', value)],
              ['基本认证', basicAuth(user.value || 'admin', pw)]
            ]),
            warning,
            hint(`耗时 ${took} 毫秒。每次使用随机盐，生成的哈希均可验证。`))
        } else {
          if (!hash.value.trim()) return set(result, hint('粘贴 bcrypt 哈希以验证密码。'))
          const ok = await verifyPassword(pw, hash.value)
          if (id !== run) return
          const info = describeHash(hash.value)
          set(result,
            rows([
              ['结果', ok ? '匹配成功' : '不匹配', ok ? { text: '匹配', kind: 'ok' } : { text: '不匹配', kind: 'bad' }],
              ['计算成本', String(info.cost)],
              ['版本', `$${info.version}$`]
            ]),
            warning)
        }
      } catch (error) {
        if (id === run) set(result, errorText(error.message, 'bcrypt'))
      }
    }
    for (const control of [user, password, hash, cost]) control.addEventListener('input', update)
    update()
    return {
      node: h('div', {}, mode.node, field('密码', password), hashFields, verifyFields, result),
      focus: password,
      fill(value) {
        hash.value = value.trim()
        mode.set('verify')
      }
    }
  }
}
