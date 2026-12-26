// 仅通过 Orca 自有存储保存工具标识。宿主不可用时仍可在当前面板内操作。
export async function load(key) {
  try {
    return await globalThis.orca?.storage?.get(key) ?? null
  } catch {
    return null
  }
}

export async function save(key, value) {
  try {
    await globalThis.orca?.storage?.set(key, value)
  } catch {
    console.warn('无法保存工具偏好，本次设置仅在当前面板生效。')
  }
}
