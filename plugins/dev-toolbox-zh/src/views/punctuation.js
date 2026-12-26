import { convertPunctuation } from '../tools/punctuation.js'
import { field, h, hint, output, segmented, set, textarea } from '../ui.js'

export default {
  id: 'punctuation',
  title: '中英文标点',
  group: 'Text',
  icon: 'type',
  color: '#8b5cf6',
  description: '批量转换标点、引号与书名号',
  keywords: ['punctuation', '全角', '半角', '中文标点', '英文标点', '引号'],
  create() {
    const source = textarea({ rows: 6, placeholder: '你好, "世界"!' })
    const direction = segmented([['zh', '转中文'], ['en', '转英文']], 'zh', update, '转换方向')
    const result = h('div', { class: 'result' })
    const out = output('结果')
    function update() {
      if (!source.value) return set(result)
      out.set(convertPunctuation(source.value, direction.get()))
      set(result, out.node)
    }
    source.addEventListener('input', update)
    return {
      node: h('div', {}, direction.node, field('原文', source), hint('适用于自然语言文本，网址和代码中的标点也会转换。'), result),
      focus: source
    }
  }
}
