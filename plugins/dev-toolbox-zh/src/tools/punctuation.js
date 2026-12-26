// 改编自 baiy/Ctool 的 text/util.ts 中的标点映射。按成对引号处理，保留小数和英文缩写。
const pairs = [['。', '.'], ['，', ','], ['；', ';'], ['：', ':'], ['？', '?'], ['！', '!'],
  ['～', '~'], ['（', '('], ['）', ')'], ['《', '<'], ['》', '>'], ['……', '…'], ['—', '-']]
const english = new Map([...pairs, ['“', '"'], ['”', '"'], ['‘', "'"], ['’', "'"]])
const chinese = new Map(pairs.map(([zh, en]) => [en, zh]))

export function convertPunctuation(text, direction) {
  if (direction === 'en') return text.replace(/……|[。，；：？！～（）《》—“”‘’]/gu, (mark) => english.get(mark))
  const quotes = { '"': ['“', '”'], "'": ['‘', '’'] }
  return text.replace(/[.,;:?!~()<>…"'-]/gu, (mark, index) => {
    const before = text[index - 1] ?? ''
    const after = text[index + 1] ?? ''
    if (mark === '.' && /[0-9]/.test(before) && /[0-9]/.test(after)) return mark
    if (mark === "'" && /[a-z]/i.test(before) && /[a-z]/i.test(after)) return mark
    if (quotes[mark]) {
      quotes[mark].reverse()
      return quotes[mark][1]
    }
    return chinese.get(mark)
  })
}
