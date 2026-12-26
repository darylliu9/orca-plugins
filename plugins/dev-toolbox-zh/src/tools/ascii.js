// 改编自 baiy/Ctool v2.3.0 的 ASCII 转换逻辑。
// 来源： https://github.com/baiy/Ctool/tree/34995cb561dcbbb95b757949b58c17469b5a22e2/packages/ctool-core/src/tools/ascii/util.ts
// Copyright 2017 baiy, MIT License. See THIRD-PARTY-NOTICES.md.

const ASCII_NAMES = ['NUL', 'SOH', 'STX', 'ETX', 'EOT', 'ENQ', 'ACK', 'BEL', 'BS', 'HT', 'LF', 'VT', 'FF', 'CR', 'SO', 'SI', 'DLE', 'DC1', 'DC2', 'DC3', 'DC4', 'NAK', 'SYN', 'ETB', 'CAN', 'EM', 'SUB', 'ESC', 'FS', 'GS', 'RS', 'US', 'SPACE', ...Array.from({ length: 94 }, (_, index) => String.fromCharCode(index + 33)), 'DEL']

export function asciiFromNumber(value, base) {
  const normalized = value.trim().toLowerCase()
  const digits = { 2: /^[01]+$/, 8: /^[0-7]+$/, 10: /^[0-9]+$/, 16: /^[0-9a-f]+$/ }
  if (!digits[base]?.test(normalized)) throw new Error('请输入有效的 ASCII 字符或数字。')
  const number = Number.parseInt(normalized, base)
  if (!Number.isInteger(number) || number < 0 || number > 127) throw new Error('ASCII 范围是 0 到 127。')
  return number
}

export function asciiFromChar(char) {
  if ([...char].length !== 1 || char.codePointAt(0) > 127) throw new Error('请输入一个 ASCII 字符。')
  return char.charCodeAt(0)
}

export function asciiFormats(value) {
  const code = typeof value === 'number' ? value : asciiFromChar(value)
  const name = ASCII_NAMES[code]
  const display = { SPACE: '空格', HT: '\\t', LF: '\\n', CR: '\\r' }[name] ?? (code < 32 || code === 127 ? '[' + name + ']' : name)
  return {
    code,
    character: display,
    decimal: String(code),
    hexadecimal: code.toString(16).toUpperCase().padStart(2, '0'),
    octal: code.toString(8).padStart(3, '0'),
    binary: code.toString(2).padStart(8, '0')
  }
}
