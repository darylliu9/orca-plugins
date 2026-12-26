import { BINARY_LENGTHS, binaryForms } from '../tools/binary.js'
import { errorText, field, h, hint, input, rows, set } from '../ui.js'

export default {
  id: 'binary',
  title: '二进制位',
  group: 'Convert',
  icon: 'binary',
  color: '#0ea5e9',
  description: '查看有符号整数的原码、反码和补码',
  keywords: ['binary', '二进制', '原码', '反码', '补码', 'bit', '位宽'],
  create() {
    const source = input({ class: 'mono', value: '-5', placeholder: '输入十进制整数' })
    const length = h('select', { 'aria-label': '位宽', onchange: update }, BINARY_LENGTHS.map((value) => h('option', { value }, value + ' 位')))
    const result = h('div', { class: 'result' })
    function update() {
      try {
        if (!source.value.trim()) return set(result, hint('输入十进制整数后即时显示结果。'))
        const data = binaryForms(source.value, Number(length.value))
        set(result, rows([
          ['十进制', data.value.toString()],
          ['原码', data.trueForm ?? '超出表示范围'],
          ['反码', data.inverse ?? '超出表示范围'],
          ['补码', data.complement]
        ]), hint('负数按 ' + data.length + ' 位有符号整数计算。'))
      } catch (error) {
        set(result, errorText(error.message, 'binary'))
      }
    }
    source.addEventListener('input', update)
    update()
    return {
      node: h('div', {}, h('div', { class: 'bar' }, field('十进制整数', source), field('位宽', length)), result),
      focus: source
    }
  }
}
