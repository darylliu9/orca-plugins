import { portRange, searchPorts } from '../tools/ports.js'
import { field, h, hint, input, set } from '../ui.js'

export default {
  id: 'ports',
  title: '端口查询',
  group: 'Inspect',
  icon: 'plug',
  color: '#7c3aed',
  description: '按端口号、范围或服务名搜索',
  keywords: ['ports', 'port', 'tcp', 'udp', 'service', 'listen', 'firewall', 'postgres', 'redis', 'mysql', 'ssh', 'localhost', 'lsof', 'netstat'],
  create() {
    const search = input({ placeholder: '端口、范围或名称，如 5432、8000-8999、redis', class: 'mono', 'aria-label': '搜索端口' })
    const list = h('div', { class: 'status-list' })
    function update() {
      const q = search.value.trim()
      const found = searchPorts(q)
      const number = /^\d+$/.test(q) ? Number(q) : null
      set(list,
        number !== null ? hint(portRange(number)) : null,
        found.length
          ? found.map(([port, proto, name, about]) => h('div', { class: 'status port' },
            h('span', { class: 'status-code' }, port),
            h('span', { class: 'tool-text' }, h('span', { class: 'status-name' }, name, h('span', { class: 'badge' }, proto)), h('span', { class: 'tool-desc wrap' }, about))))
          : hint(`未查到“${q}”对应的常用服务。`),
        q ? null : hint('查询端口占用可用 lsof -i :5432（macOS、Linux）或 netstat -ano | findstr :5432（Windows）。'))
    }
    search.addEventListener('input', update)
    update()
    return {
      node: h('div', {}, field('搜索', search), list),
      focus: search,
      fill(value) {
        search.value = value
        update()
      }
    }
  }
}
