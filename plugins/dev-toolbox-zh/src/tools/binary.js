// 参考 Ctool 的位宽和三种表示方式，使用 BigInt 独立计算，来源见 THIRD-PARTY-NOTICES.md。
export const BINARY_LENGTHS = [8, 16, 32, 64, 128, 256, 512, 1024, 2048, 4096]

export function binaryForms(input, length = 8) {
  const text = input.trim()
  if (!/^[+-]?[0-9]+$/.test(text)) throw new Error('请输入十进制整数。')
  if (!BINARY_LENGTHS.includes(length)) throw new Error('请选择支持的位宽。')
  const sign = 1n << BigInt(length - 1)
  const value = BigInt(text)
  if (value < -sign || value >= sign) throw new Error('在 ' + length + ' 位补码中，范围是 ' + (-sign) + ' 到 ' + (sign - 1n) + '。')
  const bits = (n) => n.toString(2).padStart(length, '0')
  const complement = bits(BigInt.asUintN(length, value))
  // 最小负数仅有补码表示。十进制 -0 与 0 等价。
  if (value === -sign) return { value, length, complement, trueForm: null, inverse: null }
  const trueForm = bits(value < 0n ? sign - value : value)
  const inverse = bits(value < 0n ? 2n * sign - 1n + value : value)
  return { value, length, trueForm, inverse, complement }
}
