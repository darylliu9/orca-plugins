import { parseUserAgent } from '../tools/useragent.js'
import { errorText, field, h, hint, rows, set, textarea } from '../ui.js'

const joined = (...parts) => parts.filter(Boolean).join(' ')

export default {
  id: 'useragent',
  title: 'User-Agent 解析',
  group: 'Inspect',
  icon: 'monitor',
  color: '#2563eb',
  description: '识别浏览器、操作系统、设备与爬虫',
  keywords: ['user-agent', 'user agent', 'useragent', 'ua', 'browser', 'device', 'os', 'bot', 'crawler', 'mobile', 'header', 'parser', 'zalo', 'cốc cốc'],
  create() {
    const source = textarea({ rows: 4, placeholder: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 …' })
    const result = h('div', { class: 'result' })
    const mine = h('button', { type: 'button', class: 'secondary', onclick: () => { source.value = navigator.userAgent; update() } }, '使用当前面板的 UA')
    function update() {
      if (!source.value.trim()) return set(result, hint('从日志或开发者工具中粘贴 User-Agent 请求头。'))
      try {
        const r = parseUserAgent(source.value)
        const who = r.bot ?? r.client ?? r.browser
        set(result,
          rows([
            ['类型', { bot: '机器人或爬虫', client: 'HTTP 客户端或库', browser: '浏览器', unknown: '未知' }[r.kind], r.kind === 'bot' ? { text: '机器人', kind: 'bad' } : null],
            who ? [r.kind === 'browser' ? '浏览器' : '名称', joined(who.name, who.version)] : null,
            r.engine ? ['引擎', joined(r.engine.name, r.engine.version)] : null,
            r.os ? ['操作系统', joined(r.os.name, r.os.version)] : null,
            r.device ? ['设备', joined({ Desktop: '桌面设备', Tablet: '平板', Mobile: '手机', TV: '电视', Console: '游戏机' }[r.device.type] ?? r.device.type, '·', r.device.vendor, r.device.model).replace(/ · $/, '')] : null
          ].filter(Boolean)),
          r.engine?.note ? hint(r.engine.note) : null,
          r.notes.map((note) => hint(note)))
      } catch (error) {
        set(result, errorText(error.message, 'useragent'))
      }
    }
    source.addEventListener('input', update)
    update()
    return {
      node: h('div', {}, field('User-Agent', source), h('div', { class: 'bar' }, mine), result),
      focus: source,
      fill(value) {
        source.value = value
        update()
      }
    }
  }
}
