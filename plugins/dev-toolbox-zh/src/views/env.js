import { ENV_TARGETS, looksSecret, readEnv, writeEnv } from '../tools/env.js'
import { errorText, field, h, hint, input, output, segmented, set, textarea } from '../ui.js'

export default {
  id: 'env',
  title: '环境变量',
  group: 'Convert',
  icon: 'sliders',
  color: '#eab308',
  description: '转换 .env、JSON、Kubernetes 配置与 Docker 参数',
  keywords: ['env variables', 'env', 'dotenv', '.env', 'environment', 'variables', 'kubernetes', 'k8s', 'secret', 'configmap', 'docker', 'export', 'config'],
  create() {
    const source = textarea({ rows: 7, placeholder: 'DATABASE_URL=postgres://localhost/app\nAPI_KEY="abc 123"\n# 将跳过注释' })
    const name = input({ value: 'app-env', 'aria-label': '资源名', class: 'mono' })
    const result = h('div', { class: 'result' })
    const out = output('输出')
    const target = segmented(ENV_TARGETS, 'json', () => update(), '输出格式')
    target.node.classList.add('chips-grid')
    const nameField = field('metadata.name', name)
    function update() {
      const kind = target.get()
      nameField.hidden = kind !== 'secret' && kind !== 'configmap'
      if (!source.value.trim()) return set(result, hint('粘贴 .env、JSON 对象、Kubernetes Secret、ConfigMap 或 docker -e 参数。'))
      try {
        const { pairs, from, name: readName } = readEnv(source.value)
        if (readName && name.value === 'app-env') name.value = readName
        out.node.querySelector('.block-head span').textContent = ENV_TARGETS.find(([k]) => k === kind)[1]
        out.set(writeEnv(pairs, kind, { name: name.value.trim() || 'app-env' }))
        const secrets = pairs.filter(([k]) => looksSecret(k)).map(([k]) => k)
        set(result,
          out.node,
          hint(`从 ${from} 读取 ${pairs.length} 个变量。`),
          kind === 'secret' ? hint('Secret 数据仅使用 Base64 编码。请勿将真实密钥提交到 Git。') : null,
          secrets.length && kind !== 'secret' ? hint(`可能含有密钥：${secrets.join(', ')}.`) : null)
      } catch (error) {
        set(result, errorText(error.message, 'env'))
      }
    }
    source.addEventListener('input', update)
    name.addEventListener('input', update)
    update()
    return {
      node: h('div', {}, field('输入', source), field('输出', target.node), nameField, result),
      focus: source,
      fill(value) {
        source.value = value
        target.set(/^\s*(apiVersion|kind|\{)/m.test(value) ? 'dotenv' : 'json')
      }
    }
  }
}
