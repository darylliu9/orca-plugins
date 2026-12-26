import { clean, inspect } from '../tools/chars.js'
import { copyButton, field, h, hint, rows, set, textarea } from '../ui.js'

const labels = {
  Latin: '拉丁', Cyrillic: '西里尔', Greek: '希腊', Armenian: '亚美尼亚', Hebrew: '希伯来', Arabic: '阿拉伯',
  Han: '汉字', Hiragana: '平假名', Katakana: '片假名', Hangul: '谚文', Thai: '泰文', Other: '其他',
  letter: '字母', number: '数字', mark: '附加标记', space: '空格', punctuation: '标点', symbol: '符号',
  control: '控制字符', format: '格式字符', other: '其他', hidden: '隐藏', 'look-alike': '相似'
}
const SHOWN = 400
const VISIBLE = { 0x20: '␠', 0x09: '⇥', 0x0a: '↵', 0x0d: '␍' }

export default {
  id: 'chars',
  title: '字符检查',
  group: 'Inspect',
  icon: 'search',
  color: '#8b5cf6',
  description: '查看码点、UTF-8 字节、隐藏字符与相似字母',
  keywords: ['character inspector', 'unicode', 'invisible', 'zero width', 'zwsp', 'bom', 'nbsp', 'homoglyph', 'confusable', 'code point', 'normalize', 'nfc', 'nfd', 'utf-8', 'bytes', 'hidden'],
  create() {
    const source = textarea({ rows: 4, placeholder: '粘贴外观相同但比较结果不同的文本' })
    const result = h('div', { class: 'result' })
    function update() {
      const text = source.value
      if (!text) return set(result, hint('逐字查看码点和 UTF-8 字节，标出零宽字符、特殊空格、BOM、相似字母和分解形式的音标。'))
      const report = inspect(text)
      const summary = [
        ['隐藏字符', String(report.hidden), report.hidden ? { text: '请检查', kind: 'bad' } : { text: '无', kind: 'ok' }],
        ['相似字母', String(report.lookalikes), report.lookalikes ? { text: '请检查', kind: 'bad' } : { text: '无', kind: 'ok' }],
        ['音标规范化', report.normalization === 'plain' ? '无音标' : report.normalization === 'mixed' ? '混合' : report.normalization,
          report.normalization === 'NFD' || report.normalization === 'mixed' ? { text: '分解形式', kind: 'bad' } : null],
        ['非 ASCII', String(report.nonAscii)],
        ['文字系统', report.scripts.map(([name, n]) => `${labels[name]} ${n}`).join(', ') || '—']
      ]
      const cleaned = clean(text)
      const list = h('div', { class: 'chars' }, report.chars.slice(0, SHOWN).map((c) =>
        h('div', { class: `char ${c.flag ?? ''}` },
          h('span', { class: 'glyph' }, VISIBLE[c.cp] ?? (c.flag === 'hidden' || c.category === 'control' || c.category === 'format' ? '·' : c.char)),
          h('span', { class: 'code' }, c.code),
          h('span', { class: 'what' }, c.name ?? [labels[c.script], labels[c.category]].filter(Boolean).join(' '), c.flag && c.flag !== 'non-ascii' ? h('span', { class: `badge ${c.flag === 'hidden' || c.flag === 'look-alike' ? 'bad' : ''}` }, labels[c.flag]) : null),
          h('span', { class: 'bytes' }, c.utf8))))
      set(result,
        rows(summary),
        cleaned !== text
          ? h('div', { class: 'bar' }, copyButton(() => cleaned, '复制清理结果', '复制清理结果'), h('span', { class: 'hint' }, '已移除隐藏字符，统一空格并将音标合成为 NFC。'))
          : null,
        list,
        report.chars.length > SHOWN ? hint(`共 ${report.chars.length} 个字符，显示前 ${SHOWN} 个。`) : null)
    }
    source.addEventListener('input', update)
    update()
    return {
      node: h('div', {}, field('文本', source), result),
      focus: source,
      fill(value) {
        source.value = value
        update()
      }
    }
  }
}
