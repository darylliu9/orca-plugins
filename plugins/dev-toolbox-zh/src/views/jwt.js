import { decodeJwt, signJwt, SIGNING_ALGS, verifyJwt } from '../tools/jwt.js'
import { localString, relative } from '../tools/time.js'
import { copyButton, errorText, field, h, hint, input, output, rows, segmented, set, textarea } from '../ui.js'

const SAMPLE_PAYLOAD = () => JSON.stringify({ sub: 'user_123', name: 'Ada', iat: Math.floor(Date.now() / 1000), exp: Math.floor(Date.now() / 1000) + 3600 }, null, 2)

export default {
  id: 'jwt',
  title: 'JWT 解析',
  group: 'Inspect',
  icon: 'key',
  color: '#f59e0b',
  description: '解码令牌、验证签名和生成测试令牌',
  keywords: ['jwt decoder', 'token', 'bearer', 'auth', 'jws', 'claims', 'exp', 'verify', 'sign', 'hs256', 'secret', 'encode'],
  create() {
    // Decode
    const token = textarea({ rows: 5, placeholder: '粘贴 JWT（eyJ…），可带 Bearer 前缀' })
    const secret = input({ placeholder: '可选，HS256/384/512 密钥' })
    const result = h('div', { class: 'result' })
    const header = output('头部')
    const payload = output('载荷')
    function decode() {
      if (!token.value.trim()) return set(result, hint('仅在本机解码。'))
      try {
        const jwt = decodeJwt(token.value)
        header.set(JSON.stringify(jwt.header, null, 2))
        payload.set(JSON.stringify(jwt.payload, null, 2))
        const times = jwt.times.map((t) => [
          { Expires: '到期时间', 'Issued at': '签发时间', 'Not before': '生效时间', 'Authenticated at': '认证时间' }[t.label],
          localString(t.date),
          t.status ? { text: { valid: '有效', expired: '已过期', 'not yet valid': '尚未生效' }[t.status], kind: t.status === 'valid' ? 'ok' : 'bad' } : { text: relative(t.date) }
        ])
        let check
        if (jwt.unsigned) check = hint('令牌没有签名（alg 为 none），来源无法验证。')
        else if (!secret.value) check = hint(`签名算法为 ${jwt.header?.alg ?? '未知算法'}。输入密钥即可验证签名。`)
        else {
          const valid = verifyJwt(token.value, secret.value)
          check = valid === null
            ? hint(`${jwt.header.alg} 签名需要签发方公钥。此处仅支持验证 HS256、HS384 和 HS512。`)
            : rows([['签名', jwt.header.alg, valid ? { text: '验证通过', kind: 'ok' } : { text: '无效', kind: 'bad' }]])
        }
        set(result, times.length ? rows(times) : null, check, header.node, payload.node)
      } catch (error) {
        set(result, errorText(error.message, 'jwt'))
      }
    }
    token.addEventListener('input', decode)
    secret.addEventListener('input', decode)
    const decodePane = h('div', { class: 'stack' }, field('令牌', token), field('密钥', secret), result)

    // Sign
    const claims = textarea({ rows: 7, placeholder: '{"sub": "user_123"}' })
    claims.value = SAMPLE_PAYLOAD()
    const signSecret = input({ placeholder: '共享密钥' })
    const alg = h('select', { 'aria-label': '算法', onchange: () => sign() }, SIGNING_ALGS.map((name) => h('option', { value: name }, name)))
    const signed = h('div', { class: 'result' })
    const tokenOut = h('pre', { class: 'out' })
    function sign() {
      if (!signSecret.value) return set(signed, hint('输入测试密钥以签名。持有密钥的人均可生成令牌。'))
      let value
      try {
        value = JSON.parse(claims.value)
      } catch (error) {
        return set(signed, errorText(error.message, 'json'))
      }
      tokenOut.textContent = signJwt(value, signSecret.value, alg.value)
      set(signed, h('div', { class: 'block' }, h('div', { class: 'block-head' }, h('span', {}, '令牌'), copyButton(() => tokenOut.textContent)), tokenOut))
    }
    claims.addEventListener('input', sign)
    signSecret.addEventListener('input', sign)
    const signPane = h('div', { class: 'stack', hidden: true },
      field('载荷', claims),
      h('div', { class: 'inline' }, field('密钥', signSecret), field('算法', alg)),
      signed)

    const mode = segmented([['decode', '解码'], ['sign', '签名']], 'decode', (value) => {
      decodePane.hidden = value !== 'decode'
      signPane.hidden = value !== 'sign'
      ;(value === 'decode' ? token : claims).focus()
    }, '模式')
    decode()
    sign()
    return {
      node: h('div', {}, mode.node, decodePane, signPane),
      focus: token,
      fill(value) {
        mode.set('decode')
        token.value = value
        decode()
      }
    }
  }
}
