// HTTP status codes from RFC 9110 and the other registered RFCs, with when each is used.

export const STATUS = [
  [100, 'Continue', '已收到请求头，请继续发送正文', 'The server got the request headers; send the body.'],
  [101, 'Switching Protocols', '正在切换协议，例如升级到 WebSocket', 'Upgrading the connection, as to WebSocket.'],
  [102, 'Processing', 'WebDAV 正在处理请求', 'WebDAV: the request is still being worked on.'],
  [103, 'Early Hints', '最终响应前发送资源预加载提示', 'Preload hints sent before the final response.'],
  [200, 'OK', '请求成功', 'The request succeeded.'],
  [201, 'Created', '资源已创建，Location 指向新资源', 'A new resource was created; Location points to it.'],
  [202, 'Accepted', '已接受请求，等待处理', 'Queued for processing, not finished yet.'],
  [203, 'Non-Authoritative Information', '代理修改了原始响应', 'A proxy changed the origin’s response.'],
  [204, 'No Content', '操作成功，无响应正文', 'Succeeded with no body, as for a DELETE or a save.'],
  [205, 'Reset Content', '请求成功，客户端应重置表单', 'Succeeded; the client should reset its form.'],
  [206, 'Partial Content', '返回 Range 指定的部分内容', 'The byte range asked for with Range.'],
  [207, 'Multi-Status', 'WebDAV 多项操作的 XML 结果', 'WebDAV: several results in one XML body.'],
  [208, 'Already Reported', 'WebDAV 已报告该资源', 'WebDAV: members already listed earlier.'],
  [226, 'IM Used', '已应用增量编码', 'Delta encoding applied to the response.'],
  [300, 'Multiple Choices', '资源存在多个可选地址', 'Several representations; the client picks one.'],
  [301, 'Moved Permanently', '永久重定向到新地址', 'The resource moved for good; clients may switch POST to GET.'],
  [302, 'Found', '临时重定向', 'Temporarily elsewhere; clients may switch POST to GET.'],
  [303, 'See Other', '通过 GET 获取另一地址的结果', 'Fetch the result with GET at Location, as after a form POST.'],
  [304, 'Not Modified', '资源未修改，可沿用缓存', 'The cached copy is still fresh (ETag or Last-Modified matched).'],
  [307, 'Temporary Redirect', '临时重定向，保留方法和正文', 'Temporarily elsewhere; repeat the same method and body.'],
  [308, 'Permanent Redirect', '永久重定向，保留方法和正文', 'Moved for good; repeat the same method and body.'],
  [400, 'Bad Request', '请求格式有误', 'Malformed syntax or invalid input.'],
  [401, 'Unauthorized', '需要身份认证', 'Missing or invalid credentials: authenticate and retry.'],
  [402, 'Payment Required', '需要付款，保留状态码', 'Reserved; some APIs use it for billing limits.'],
  [403, 'Forbidden', '拒绝访问', 'Authenticated but not allowed; retrying will not help.'],
  [404, 'Not Found', '找不到所请求的资源', 'No resource at this URL, or it is hidden from you.'],
  [405, 'Method Not Allowed', '不允许使用该请求方法', 'The URL exists but not for this method; see Allow.'],
  [406, 'Not Acceptable', '没有符合客户端要求的表示形式', 'No representation matches the Accept headers.'],
  [407, 'Proxy Authentication Required', '需要代理认证', 'Authenticate with the proxy first.'],
  [408, 'Request Timeout', '等待客户端请求超时', 'The client took too long to send the request.'],
  [409, 'Conflict', '请求与资源当前状态冲突', 'Clashes with the current state, as an edit conflict or a duplicate.'],
  [410, 'Gone', '资源已永久移除', 'Removed for good, with no forwarding address.'],
  [411, 'Length Required', '必须提供 Content-Length', 'Send a Content-Length header.'],
  [412, 'Precondition Failed', '请求前置条件未满足', 'If-Match or If-Unmodified-Since did not hold.'],
  [413, 'Content Too Large', '请求内容过大', 'The body is larger than the server accepts.'],
  [414, 'URI Too Long', '请求地址过长', 'The URL is longer than the server accepts.'],
  [415, 'Unsupported Media Type', '不支持该媒体类型', 'The Content-Type is not accepted here.'],
  [416, 'Range Not Satisfiable', '无法满足请求的范围', 'The Range lies outside the resource.'],
  [417, 'Expectation Failed', '无法满足 Expect 请求头', 'The Expect header cannot be met.'],
  [418, 'I’m a teapot', '我是茶壶，保留的趣味状态码', 'An April Fools’ joke (RFC 2324) that stuck.'],
  [421, 'Misdirected Request', '请求发往错误的服务器', 'This server cannot answer for that host.'],
  [422, 'Unprocessable Content', '内容格式正确但语义无法处理', 'Well-formed but semantically invalid, as failed validation.'],
  [423, 'Locked', 'WebDAV 资源已锁定', 'WebDAV: the resource is locked.'],
  [424, 'Failed Dependency', '依赖的操作失败', 'WebDAV: an earlier request it depends on failed.'],
  [425, 'Too Early', '过早请求，服务器拒绝重放风险', 'Refused to process data that might be replayed.'],
  [426, 'Upgrade Required', '需要升级协议', 'Switch to the protocol named in Upgrade.'],
  [428, 'Precondition Required', '必须提供前置条件', 'Send a conditional request, such as If-Match.'],
  [429, 'Too Many Requests', '请求过于频繁，请稍后重试', 'Rate limited; Retry-After says when to try again.'],
  [431, 'Request Header Fields Too Large', '请求头字段过大', 'Headers, often cookies, are too big.'],
  [451, 'Unavailable For Legal Reasons', '因法律原因不可用', 'Blocked for legal reasons, as a court order.'],
  [500, 'Internal Server Error', '服务器内部错误', 'An unexpected failure on the server.'],
  [501, 'Not Implemented', '服务器未实现该功能', 'The server does not support this method.'],
  [502, 'Bad Gateway', '网关收到无效的上游响应', 'A proxy got an invalid response from upstream.'],
  [503, 'Service Unavailable', '服务暂时不可用', 'Overloaded or down for maintenance; Retry-After may say when.'],
  [504, 'Gateway Timeout', '网关等待上游响应超时', 'A proxy timed out waiting for upstream.'],
  [505, 'HTTP Version Not Supported', '服务器不支持该 HTTP 版本', 'The HTTP version is not supported.'],
  [506, 'Variant Also Negotiates', '内容协商出现循环', 'A content-negotiation loop on the server.'],
  [507, 'Insufficient Storage', '可用存储空间不足', 'WebDAV: no room to store the result.'],
  [508, 'Loop Detected', '检测到循环引用', 'WebDAV: an infinite loop while processing.'],
  [511, 'Network Authentication Required', '需要网络访问认证', 'Sign in to the network first, as on hotel Wi-Fi.']
]

export const CLASSES = { 1: '信息响应', 2: '成功', 3: '重定向', 4: '客户端错误', 5: '服务器错误' }

/** Codes whose number, name or description contains every word of the query. */
export function searchStatus(query) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  if (!words.length) return STATUS
  // "4xx" or "40" match by number prefix.
  if (words.length === 1 && /^[1-5](\d|x){0,2}$/.test(words[0])) {
    const prefix = words[0].replace(/x+$/, '')
    return STATUS.filter(([code]) => String(code).startsWith(prefix))
  }
  return STATUS.filter(([code, name, about, keywords]) => {
    const haystack = `${code} ${name} ${about} ${keywords}`.toLowerCase()
    return words.every((word) => haystack.includes(word))
  })
}
