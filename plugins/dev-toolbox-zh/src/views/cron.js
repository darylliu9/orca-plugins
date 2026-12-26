import { describeCron, nextRuns } from '../tools/cron.js'
import { localString, relative } from '../tools/time.js'
import { errorText, field, h, input, rows, set } from '../ui.js'

const PRESETS = [
  ['*/5 * * * *', '每 5 分钟'], ['0 * * * *', '每小时'], ['0 9 * * 1-5', '工作日 9:00'],
  ['0 0 * * 0', '每周'], ['0 0 1 * *', '每月']
]

export default {
  id: 'cron',
  title: 'Cron 定时任务',
  group: 'Inspect',
  icon: 'repeat',
  color: '#8b5cf6',
  description: '解析五段式表达式，列出下次执行时间',
  keywords: ['cron', 'crontab', 'schedule', 'job', 'github actions', 'every'],
  create() {
    const source = input({ class: 'mono', placeholder: '分 时 日 月 星期', value: '0 9 * * 1-5' })
    const result = h('div', { class: 'result' })
    function update() {
      if (!source.value.trim()) return set(result)
      try {
        set(result,
          h('p', { class: 'sentence' }, describeCron(source.value)),
          h('div', { class: 'subhead' }, '下次执行（本地时间）'),
          rows(nextRuns(source.value, new Date(), 5).map((date) => [relative(date), localString(date)])))
      } catch (error) {
        set(result, errorText(error.message, 'cron'))
      }
    }
    function fill(value) {
      source.value = value
      update()
    }
    source.addEventListener('input', update)
    update()
    return {
      node: h('div', {},
        field('表达式', source),
        h('div', { class: 'chips' }, PRESETS.map(([value, label]) => h('button', { type: 'button', class: 'chip', onclick: () => fill(value) }, label))),
        result),
      focus: source,
      fill
    }
  }
}
