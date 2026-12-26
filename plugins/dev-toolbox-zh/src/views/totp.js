import { base32Decode, base32Encode, otpauthUri, parseOtpauth, totp } from '../tools/totp.js'
import { copyButton, errorText, field, h, hint, input, rows, set } from '../ui.js'

export default {
  id: 'totp',
  title: '动态验证码',
  group: 'Generate',
  icon: 'timer',
  color: '#0ea5e9',
  description: '本地生成 TOTP 双因素认证码',
  keywords: ['totp / 2fa', 'totp', 'otp', '2fa', 'mfa', 'two factor', 'authenticator', 'otpauth', 'hotp', 'google authenticator', 'base32'],
  create() {
    const secret = input({ placeholder: 'JBSWY3DPEHPK3PXP 或 otpauth://totp/…', class: 'mono', 'aria-label': '密钥' })
    const digits = h('select', { 'aria-label': '位数', onchange: () => update() }, ['6', '8'].map((d) => h('option', { value: d }, `${d} 位`)))
    const period = h('select', { 'aria-label': '周期', onchange: () => update() }, ['30', '60'].map((p) => h('option', { value: p }, `${p} s`)))
    const algorithm = h('select', { 'aria-label': '算法', onchange: () => update() }, ['SHA1', 'SHA256', 'SHA512'].map((a) => h('option', { value: a }, a)))
    const result = h('div', { class: 'result' })
    const generate = h('button', { type: 'button', class: 'secondary', onclick: () => {
      secret.value = base32Encode(crypto.getRandomValues(new Uint8Array(20)))
      update()
    } }, '新建密钥')
    let timer = null
    let options = null
    let active = true
    function render() {
      if (!options) return
      const { key, label, ...opts } = options
      const now = totp(key, opts)
      const code = h('span', { class: 'otp' }, now.code.replace(/(\d{3})(?=\d)/g, '$1 '))
      set(result,
        h('div', { class: 'otp-box' }, code, copyButton(() => now.code, '复制验证码'),
          h('span', { class: 'otp-time', style: `--left:${now.remaining / opts.period}` }, `${now.remaining}s`)),
        rows([
          ['下一组', now.next],
          ['上一组', now.previous],
          label ? ['账号', label] : null,
          ['URI', otpauthUri({ secret: base32Encode(key), digits: opts.digits, period: opts.period, algorithm: opts.algorithm, issuer: label?.split(':')[0] ?? '', account: label?.split(':').slice(1).join(':') || 'user@example.com' })]
        ].filter(Boolean)),
        hint('为容忍时钟偏差，服务器可能接受前后相邻的验证码。'))
    }
    function update() {
      clearInterval(timer)
      options = null
      const value = secret.value.trim()
      if (!value) return set(result, hint('请仅使用测试密钥。持有密钥的人均可生成验证码。'))
      try {
        if (value.startsWith('otpauth://')) {
          const uri = parseOtpauth(value)
          digits.value = String(uri.digits)
          period.value = String(uri.period)
          algorithm.value = uri.algorithm
          options = { key: base32Decode(uri.secret), label: uri.label, digits: uri.digits, period: uri.period, algorithm: uri.algorithm }
        } else {
          options = { key: base32Decode(value), digits: Number(digits.value), period: Number(period.value), algorithm: algorithm.value }
        }
        render()
        if (active) timer = setInterval(render, 1000)
      } catch (error) {
        options = null
        set(result, errorText(error.message, 'totp'))
      }
    }
    secret.addEventListener('input', update)
    update()
    return {
      node: h('div', {}, field('Base32 密钥或 otpauth URI', secret), h('div', { class: 'bar' }, digits, period, algorithm, generate), result),
      focus: secret,
      setActive(value) {
        if (active === value) return
        active = value
        clearInterval(timer)
        if (active && options) {
          render()
          timer = setInterval(render, 1000)
        }
      },
      fill(value) {
        secret.value = value
        update()
      }
    }
  }
}
