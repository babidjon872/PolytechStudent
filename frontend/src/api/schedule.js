const base = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '')
const cache = new Map()
const pending = new Map()
const ttl = 120_000

export class ApiError extends Error {
  constructor(status, detail) {
    super(detail)
    this.status = status
  }
}
async function request(path, signal) {
  let response
  try {
    response = await fetch(base + path, { signal, headers: { Accept: 'application/json' } })
  } catch (error) {
    if (signal?.aborted) throw error
    throw new ApiError(0, 'Ошибка сети')
  }
  if (!response.ok) {
    const data = await response.json().catch(() => ({}))
    throw new ApiError(response.status, data.detail || '')
  }
  const data = await response.json().catch(() => null)
  if (!Array.isArray(data)) throw new ApiError(502, 'Некорректный ответ API')
  return data
}
export function groups(signal) {
  return request('/api/v1/groups', signal)
}
export function schedule(group, date, session, signal) {
  const path =
    '/api/v1/groups/' + encodeURIComponent(group) + '/schedule?' + new URLSearchParams({ date, session })
  const hit = cache.get(path)
  if (hit && Date.now() - hit.time < ttl) return Promise.resolve(hit.data)
  const active = pending.get(path)
  if (active && !active.signal.aborted) return active.promise
  const promise = request(path, signal)
    .then((lessons) => {
      const data = lessons.sort((a, b) => a.lesson_number - b.lesson_number)
      cache.delete(path)
      cache.set(path, { data, time: Date.now() })
      if (cache.size > 64) cache.delete(cache.keys().next().value)
      return data
    })
    .finally(() => {
      if (pending.get(path)?.promise === promise) pending.delete(path)
    })
  pending.set(path, { promise, signal })
  return promise
}
export function errorText(error, session = false) {
  if (error.status === 404 && error.message === 'Group schedule is unavailable' && session)
    return 'Расписание сессии ещё не опубликовано'
  if (error.status === 404) return 'Расписание группы недоступно'
  if (error.status === 0) return 'Ошибка сети'
  if (error.status >= 500) return 'Сервис расписания временно недоступен'
  return 'Не удалось получить расписание'
}
