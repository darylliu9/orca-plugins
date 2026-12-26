import { generatePassword, strength } from '../tools/ids.js'
import { checkbox, copyButton, field, h, hint, input, rows, set } from '../ui.js'

export default {
  id: 'password',
  title: '密码生成器',
  group: 'Generate',
  icon: 'asterisk',
  color: '#f43f5e',
  description: '设置长度和字符集，批量生成随机密码',
  keywords: ['password generator', 'password', 'passphrase', 'secret', 'random', 'generate', 'strong', 'entropy', 'api key'],
  create() {
    const length = input({ type: 'number', min: 4, max: 128, value: 20, 'aria-label': '长度' })
    const options = {
      lower: checkbox('a–z', () => generate(), true),
      upper: checkbox('A–Z', () => generate(), true),
      digits: checkbox('0–9', () => generate(), true),
      symbols: checkbox('!@#$', () => generate(), true),
      avoidAmbiguous: checkbox('排除相似字符（l 1 I O 0）', () => generate())
    }
    const out = h('pre', { class: 'out password' })
    const result = h('div', { class: 'result' })
    function generate() {
      const n = Math.min(128, Math.max(4, Number(length.value) || 20))
      const settings = Object.fromEntries(Object.entries(options).map(([key, box]) => [key, box.get()]))
      const list = Array.from({ length: 5 }, () => generatePassword({ length: n, ...settings }))
      out.textContent = list.map((p) => p.password).join('\n')
      const level = strength(list[0].entropy)
      set(result,
        h('div', { class: 'block' },
          h('div', { class: 'block-head' },
            h('span', {}, '密码'),
            h('button', { type: 'button', class: 'secondary small', onclick: generate }, '重新生成'),
            copyButton(() => out.textContent.split('\n')[0], '复制第一条', '复制首条')),
          out),
        rows([['强度', `${list[0].entropy} 位`, { text: { weak: '弱', fair: '一般', strong: '强', 'very strong': '很强' }[level.label], kind: level.kind }]]),
        hint('每个密码至少包含所选各类字符中的一个，使用本机安全随机数生成。'))
    }
    length.addEventListener('input', generate)
    generate()
    return {
      node: h('div', {}, field('长度', length), h('div', { class: 'bar' }, Object.values(options).map((box) => box.node)), result),
      focus: length
    }
  }
}
