// Small DOM helpers shared by the tools.

/** h('div', { class: 'x', onclick }, child, 'text', [more]) */
export function h(tag, attrs = {}, ...children) {
  const node = document.createElement(tag)
  for (const [key, value] of Object.entries(attrs)) {
    if (value === undefined || value === null || value === false) continue
    if (key.startsWith('on')) node.addEventListener(key.slice(2), value)
    else if (key === 'class') node.className = value
    else if (value === true) node.setAttribute(key, '')
    else node.setAttribute(key, String(value))
  }
  append(node, children)
  return node
}

function append(node, children) {
  for (const child of children.flat(Infinity)) {
    if (child === null || child === undefined || child === false) continue
    node.append(child instanceof Node ? child : document.createTextNode(String(child)))
  }
}

export function set(node, ...children) {
  node.replaceChildren()
  append(node, children)
  return node
}

// Why both: the frame may lack clipboard-write permission, where writeText rejects; a selected
// textarea and execCommand still copy on a click.
export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const area = h('textarea', { class: 'offscreen', readonly: true, 'aria-hidden': 'true' })
    area.value = text
    document.body.append(area)
    area.select()
    let copied = false
    try {
      copied = document.execCommand('copy')
    } catch {
      copied = false
    }
    area.remove()
    return copied
  }
}

/** A Copy button for whatever `get()` returns at click time. */
export function copyButton(get, label = '复制', text = '复制') {
  const button = h('button', { type: 'button', class: 'copy', 'aria-live': 'polite', title: label, 'aria-label': label }, text)
  button.addEventListener('click', async () => {
    const value = get()
    if (!value) return
    const ok = await copyText(value)
    button.textContent = ok ? '已复制' : '请选中后手动复制'
    button.classList.toggle('done', ok)
    setTimeout(() => {
      button.textContent = text
      button.classList.remove('done')
    }, 1200)
  })
  return button
}

export function field(label, control, extra = null) {
  return h('label', { class: 'field' }, h('span', { class: 'field-label' }, label, extra), control)
}

export function textarea(attrs = {}) {
  return h('textarea', { spellcheck: 'false', autocomplete: 'off', autocapitalize: 'off', rows: 4, ...attrs })
}

export function input(attrs = {}) {
  return h('input', { type: 'text', spellcheck: 'false', autocomplete: 'off', autocapitalize: 'off', ...attrs })
}

/** Segmented buttons; calls onChange(value) and returns { node, get, set }. */
export function segmented(options, initial, onChange, label) {
  let current = initial
  const buttons = options.map(([value, text]) =>
    h('button', { type: 'button', 'data-value': value, 'aria-pressed': String(value === initial), onclick: () => choose(value) }, text)
  )
  function choose(value) {
    current = value
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.value === value))
    onChange(value)
  }
  return { node: h('div', { class: 'segmented', role: 'group', 'aria-label': label }, buttons), get: () => current, set: choose }
}

export function checkbox(label, onChange, checked = false) {
  const box = h('input', { type: 'checkbox', checked, onchange: () => onChange(box.checked) })
  return { node: h('label', { class: 'check' }, box, label), get: () => box.checked }
}

/** An output block: a title, a Copy button and monospace text. */
export function output(title) {
  const body = h('pre', { class: 'out' })
  const node = h('div', { class: 'block' }, h('div', { class: 'block-head' }, h('span', {}, title), copyButton(() => body.textContent)), body)
  return { node, set: (text) => (body.textContent = text), body }
}

/** Rows of label / value, each value copyable. */
export function rows(entries) {
  return h('div', { class: 'rows' }, entries.map(([label, value, note]) =>
    h('div', { class: 'row' },
      h('span', { class: 'row-label' }, label),
      h('span', { class: 'row-value' }, value, note ? h('span', { class: `badge ${note.kind ?? ''}` }, note.text) : null),
      copyButton(() => value, `复制${label}`))
  ))
}

// 解析器与浏览器可能返回英文错误或原始输入片段。面板保留位置并给出对应格式的修正方法。
const inputErrors = {
  mock: '生成失败，请检查字段、行数和输出格式。',
  base64: 'Base64 格式错误，请检查字符、长度和末尾填充。',
  bcrypt: '请检查 bcrypt 哈希格式和计算成本。',
  cert: '无法读取证书，请检查 PEM 边界、证书链和 DER 数据。',
  chmod: '权限格式错误，请输入 755、0644 或 rwxr-xr-x。',
  cidr: '请检查 IP 地址、前缀长度和连续子网掩码。',
  color: '颜色格式错误，请输入 HEX、RGB、HSL 或 OKLCH。',
  cron: '请按“分 时 日 月 星期”输入五段 Cron，检查数值范围和步长。',
  cssunits: '请使用有效的 CSS 长度，例如 24px、1.5rem 或 50vw。',
  csv: '请检查 CSV 字段引号是否闭合，或输入对象数组形式的 JSON。',
  curl: '请检查 curl 命令、目标网址、引号和参数。',
  docker: '请检查 docker run 命令或 Compose 的 services 配置。',
  env: '请检查变量名和赋值格式，例如 NAME=value。',
  escape: '字符串转义无效，请检查反斜杠及后续字符。',
  json: 'JSON 格式错误，请检查双引号、逗号及括号。',
  jsondiff: 'JSON 格式错误，请检查两侧文档的双引号、逗号及括号。',
  jsonpath: 'JSONPath 语法错误，请检查路径、括号和筛选条件。',
  jwt: '令牌格式错误，请检查 JWT 分段、Base64URL 编码和 JSON 内容。',
  number: '数字与输入进制不符，请检查数字、符号及前缀。',
  regex: '正则表达式或修饰符无效，请检查分组、字符集和转义。',
  semver: '请输入有效的语义版本或版本范围，例如 1.2.3 或 ^1.2.0。',
  sshkey: '请粘贴完整的 OpenSSH 公钥行，仅支持公钥。',
  time: '日期或时间戳无效，请检查格式和范围。',
  toml: '转换失败，请检查输入语法及 TOML 对空值、顶层数组的限制。',
  totp: '请输入有效的 Base32 密钥或 otpauth://totp/ 地址，检查算法和周期。',
  transform: '请检查输入格式，JSON 列表应为数组。',
  types: '请提供可解析的 JSON 示例。',
  units: '请检查单位和数值，例如 1.5 GB 或 1h30m。',
  url: 'URL 编码错误，请检查百分号后的十六进制数字及 UTF-8 字节。',
  useragent: '请粘贴完整的 User-Agent 字符串。',
  xml: 'XML 格式错误，请检查标签闭合、嵌套和特殊字符转义。',
  yaml: '转换失败，请检查 YAML 缩进、键名和 JSON 格式。'
}

export function errorText(message, tool) {
  if (tool && Object.hasOwn(inputErrors, tool)) {
    const location = /line (\d+)(?:,? column (\d+))?/i.exec(message)
    const position = /position (\d+)/i.exec(message)
    let where = ''
    if (location) where = '第 ' + location[1] + ' 行' + (location[2] ? '，第 ' + location[2] + ' 列' : '') + '。'
    else if (position) where = '位置 ' + position[1] + '。'
    message = where + inputErrors[tool]
  }
  return h('p', { class: 'error', role: 'alert' }, message)
}

export function hint(...text) {
  return h('p', { class: 'hint' }, ...text)
}
