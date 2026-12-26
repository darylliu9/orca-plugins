import { asciiFormats, asciiFromChar, asciiFromNumber } from '../tools/ascii.js'
import { errorText, field, h, input, rows, segmented, set } from '../ui.js'

export default {
  id: 'ascii',
  title: 'ASCII 转换',
  group: 'Convert',
  icon: 'type',
  color: '#f59e0b',
  description: '字符与十进制、十六进制、八进制、二进制互转',
  keywords: ['ascii', '字符', '十进制', '十六进制', '八进制', '二进制'],
  create() {
    const source = input({ class: 'mono', value: 'A', placeholder: '输入一个 ASCII 字符或数字' })
    const type = segmented([['str', '字符'], ['dec', '十进制'], ['hex', '十六进制'], ['oct', '八进制'], ['bin', '二进制']], 'str', update, '输入格式')
    const result = h('div', { class: 'result' })
    function update() {
      try {
        if (!source.value) return set(result)
        const code = type.get() === 'str' ? asciiFromChar(source.value) : asciiFromNumber(source.value, { dec: 10, hex: 16, oct: 8, bin: 2 }[type.get()])
        const data = asciiFormats(code)
        set(result, rows([
          ['字符', data.character],
          ['十进制', data.decimal],
          ['十六进制', data.hexadecimal],
          ['八进制', data.octal],
          ['二进制', data.binary]
        ]))
      } catch (error) {
        set(result, errorText(error.message, 'ascii'))
      }
    }
    source.addEventListener('input', update)
    update()
    return {
      node: h('div', {}, h('div', { class: 'bar' }, type.node), field('输入', source), result),
      focus: source
    }
  }
}
