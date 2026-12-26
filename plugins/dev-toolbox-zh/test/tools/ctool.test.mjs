import assert from 'node:assert/strict'
import test from 'node:test'
import { binaryForms, BINARY_LENGTHS } from '../../src/tools/binary.js'
import { asciiFormats, asciiFromChar, asciiFromNumber } from '../../src/tools/ascii.js'
import { convertPunctuation } from '../../src/tools/punctuation.js'
import { decodeUnicode, encodeUnicode, UNICODE_MODES } from '../../src/tools/unicode.js'

test('定宽整数的负数、零与上下界', () => {
  const { trueForm, inverse, complement } = binaryForms('-5')
  assert.deepEqual([trueForm, inverse, complement], ['10000101', '11111010', '11111011'])
  for (const width of BINARY_LENGTHS) {
    const sign = 1n << BigInt(width - 1)
    const min = binaryForms(String(-sign), width)
    assert.equal(min.trueForm, null)
    assert.equal(min.inverse, null)
    assert.equal(min.complement, '1' + '0'.repeat(width - 1))
    assert.equal(binaryForms('-0', width).complement, '0'.repeat(width))
    assert.equal(binaryForms(String(sign - 1n), width).complement, '0' + '1'.repeat(width - 1))
    assert.throws(() => binaryForms(String(sign), width), /范围/)
  }
  assert.throws(() => binaryForms('1.2'), /整数/)
})

test('ASCII 字符和四种进制互转', () => {
  for (let code = 0; code <= 127; code++) {
    assert.equal(asciiFromChar(String.fromCharCode(code)), code)
    for (const base of [2, 8, 10, 16]) assert.equal(asciiFromNumber(code.toString(base), base), code)
  }
  assert.equal(asciiFormats(65).character, 'A')
  assert.equal(asciiFormats(32).character, '空格')
  assert.equal(asciiFormats(127).character, '[DEL]')
  assert.throws(() => asciiFromChar('中'), /ASCII/)
  assert.throws(() => asciiFromNumber('80', 16), /范围/)
  assert.throws(() => asciiFromNumber('12', 2), /有效/)
})

test('中文、组合字符及表情符号的 Unicode 往返与非法输入', () => {
  const value = 'a中🙂👋🏽éé 123'
  for (const [mode] of UNICODE_MODES) {
    for (const keep of [true, false]) assert.equal(decodeUnicode(encodeUnicode(value, mode, keep), mode), value)
  }
  assert.equal(encodeUnicode('中🙂'), String.raw`\u4e2d\ud83d\ude42`)
  assert.equal(decodeUnicode('&#20013;', 'decimal'), '中')
  assert.throws(() => decodeUnicode('U+110000', 'point'), /范围/)
  assert.throws(() => decodeUnicode(String.raw`\ud800`), /代理项/)
  assert.throws(() => decodeUnicode(String.raw`\u12`), /不完整/)
})

test('中文标点转换保留数字和缩写', () => {
  const text = '你好, "世界"! 3.14 isn’t 3.15.'
  const converted = convertPunctuation(text, 'zh')
  assert.equal(converted, '你好， “世界”！ 3.14 isn’t 3.15。')
  assert.equal(convertPunctuation('《测试》：“你好！”', 'en'), '<测试>:"你好!"')
})
