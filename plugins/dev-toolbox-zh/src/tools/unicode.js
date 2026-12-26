// 改编自 baiy/Ctool v2.3.0 的 unicode/util.ts，来源和 MIT 许可见 THIRD-PARTY-NOTICES.md。
export const UNICODE_MODES = [
  ['utf16', '\\uXXXX'], ['brace', '\\u{X}'], ['point', 'U+XXXX'],
  ['decimal', 'HTML 十进制'], ['hex', 'HTML 十六进制'], ['css', 'CSS 转义']
]

const formats = {
  utf16: /\\u([0-9a-f]{4})/gi,
  brace: /\\u\{([0-9a-f]{1,6})\}/gi,
  point: /U\+([0-9a-f]{4,6})(?![0-9a-f])/gi,
  decimal: /&#(\d+);/g,
  hex: /&#x([0-9a-f]{1,6});/gi,
  css: /\\([0-9a-f]{1,6})(?:\r\n|[ \t\r\n\f])?/gi
}

export function encodeUnicode(text, mode = 'utf16', ignoreAscii = false) {
  if (!text.isWellFormed()) throw new Error('输入含有未配对的 UTF-16 代理项。')
  return Array.from(text, (char) => {
    const point = char.codePointAt(0)
    const hex = point.toString(16)
    if (ignoreAscii && point < 128 && !['point', 'css'].includes(mode)) return char
    switch (mode) {
      case 'utf16': return char.split('').map((unit) => '\\u' + unit.charCodeAt(0).toString(16).padStart(4, '0')).join('')
      case 'brace': return '\\u{' + hex + '}'
      case 'point': return 'U+' + hex.toUpperCase().padStart(4, '0')
      case 'decimal': return '&#' + point + ';'
      case 'hex': return '&#x' + hex + ';'
      case 'css': return '\\' + hex.padStart(6, '0')
      default: throw new Error('未知的编码格式。')
    }
  }).join('')
}

export function decodeUnicode(text, mode = 'utf16') {
  const pattern = formats[mode]
  if (!pattern) throw new Error('未知的编码格式。')
  const prefixes = { utf16: /\\u/i, brace: /\\u/i, point: /U\+/i, decimal: /&#/, hex: /&#/, css: /\\/ }
  if (prefixes[mode].test(text.replace(pattern, ''))) throw new Error('转义序列不完整，请核对编码格式和位数。')
  const result = text.replace(pattern, (_, digits) => {
    const value = Number.parseInt(digits, mode === 'decimal' ? 10 : 16)
    if (value > 0x10ffff || (mode !== 'utf16' && value >= 0xd800 && value <= 0xdfff)) {
      throw new Error('Unicode 码点超出有效范围。')
    }
    return String.fromCodePoint(value)
  })
  if (!result.isWellFormed()) throw new Error('UTF-16 代理项必须成对出现。')
  return result
}
