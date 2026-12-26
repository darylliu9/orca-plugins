import { countTokens, tokenCost, tokenRange, WINDOWS } from '../tools/tokens.js'
import { field, h, hint, input, rows, set, textarea } from '../ui.js'

const format = (n) => n.toLocaleString('en-US')

export default {
  id: 'tokens',
  title: 'Token 估算',
  group: 'Text',
  icon: 'coins',
  color: '#d97706',
  description: '估算大模型上下文占用与输入费用',
  keywords: ['token counter', 'token', 'tokens', 'llm', 'gpt', 'claude', 'openai', 'anthropic', 'prompt', 'context', 'window', 'cost', 'price', 'ai', 'agent', 'tiktoken'],
  create() {
    const source = textarea({ rows: 8, placeholder: '粘贴提示词、文件内容或差异' })
    const price = input({ placeholder: '3', class: 'mono', inputmode: 'decimal', 'aria-label': '每百万输入 Token 单价（美元）' })
    const result = h('div', { class: 'result' })
    function meter(label, size, tokens) {
      const share = tokens / size
      const tone = share > 1 ? 'over' : share > 0.8 ? 'near' : ''
      return h('div', { class: `meter ${tone}` },
        h('span', { class: 'meter-label' }, label),
        h('span', { class: 'meter-track' }, h('span', { class: 'meter-fill', style: `width:${Math.min(100, share * 100).toFixed(1)}%` })),
        h('span', { class: 'meter-value' }, share > 1 ? `${share.toFixed(1)}×` : `${(share * 100).toFixed(share < 0.01 ? 2 : 1)}%`))
    }
    function update() {
      if (!source.value) return set(result, hint('估算误差约为 15%，取决于模型分词方式。英文约每 4 个字符占 1 个 Token，中文等文本可能占用更多。'))
      const c = countTokens(source.value)
      const { low, high } = tokenRange(c.tokens)
      const cost = price.value.trim() ? tokenCost(c.tokens, price.value) : null
      set(result,
        rows([
          ['Token 数', `≈ ${format(c.tokens)}`, { text: `${format(low)}–${format(high)}` }],
          ['字符数', format(c.characters)],
          ['词数', format(c.words)],
          ['行数', format(c.lines)],
          ['字节', format(c.bytes)],
          cost !== null ? ['输入费用', `$${cost < 0.01 ? cost.toFixed(5) : cost.toFixed(4)}`] : null
        ].filter(Boolean)),
        h('div', { class: 'meters', role: 'group', 'aria-label': '上下文窗口占用' }, WINDOWS.map(([label, size]) => meter(label, size, c.tokens))),
        hint('分别显示 32K、128K、200K 和 1M 上下文窗口的占用比例，请为回复预留空间。'))
    }
    source.addEventListener('input', update)
    price.addEventListener('input', update)
    update()
    return {
      node: h('div', {}, field('文本', source), field('每百万输入 Token 单价（美元，可选）', price), result),
      focus: source,
      fill(value) {
        source.value = value
        update()
      }
    }
  }
}
