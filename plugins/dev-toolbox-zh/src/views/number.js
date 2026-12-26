import { bitLength, codePointChar, formatInteger, group, parseInteger, twosComplement } from '../tools/number.js'
import { errorText, field, h, hint, input, rows, segmented, set } from '../ui.js'

const NAMES = { 2: '二进制', 8: '八进制', 10: '十进制', 16: '十六进制' }

export default {
  id: 'number',
  title: '进制转换',
  group: 'Convert',
  icon: 'binary',
  color: '#6366f1',
  description: '任意大小整数的十进制、十六进制、二进制和八进制互转',
  keywords: ['number base', 'hex', 'hexadecimal', 'binary', 'octal', 'decimal', 'radix', 'base', 'bits', 'twos complement', 'bigint'],
  create() {
    const source = input({ placeholder: '255, 0xff, 0b1111_1111 或 0o377', class: 'mono' })
    const result = h('div', { class: 'result' })
    const base = segmented([['auto', '自动'], ['10', '十进制'], ['16', '十六进制'], ['2', '二进制'], ['8', '八进制']], 'auto', () => update(), '输入进制')
    function update() {
      try {
        const parsed = parseInteger(source.value, base.get() === 'auto' ? 'auto' : Number(base.get()))
        if (!parsed) return set(result, hint('支持任意大小的精确整数。忽略数字间的空格、下划线和逗号。'))
        const { value, radix } = parsed
        const other = twosComplement(value)
        const char = codePointChar(value)
        const bits = bitLength(value)
        set(result,
          rows([
            ['十进制', value.toString()],
            ['十六进制', formatInteger(value, 16)],
            ['二进制', formatInteger(value, 2)],
            ['八进制', formatInteger(value, 8)],
            other ? [`${other.width} 位${value < 0n ? '无符号' : '有符号'}`, other.value.toString()] : null,
            char ? ['字符', char, { text: `U+${value.toString(16).toUpperCase().padStart(4, '0')}` }] : null
          ].filter(Boolean)),
          h('pre', { class: 'out bits', 'aria-label': '位数' }, group((value < 0n ? -value : value).toString(2), 4)),
          hint(`按${NAMES[radix]}读取，${bits} 位，${Math.max(1, Math.ceil(bits / 8))} 字节。绝对值 ${group(value.toString().replace('-', ''), 3, ',')}。`))
      } catch (error) {
        set(result, errorText(error.message, 'number'))
      }
    }
    source.addEventListener('input', update)
    update()
    return {
      node: h('div', {}, field('数字', source), base.node, result),
      focus: source,
      fill(value) {
        source.value = value
        base.set('auto')
      }
    }
  }
}
