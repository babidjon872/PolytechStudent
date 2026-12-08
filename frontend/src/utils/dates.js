const dayFormat = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Moscow' })
export const today = () => dayFormat.format(new Date())
const utc = (day) => new Date(day + 'T12:00:00Z')
const iso = (date) => date.toISOString().slice(0, 10)
export function validDay(day) {
  return (
    typeof day === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(day) &&
    Number.isFinite(+utc(day)) &&
    iso(utc(day)) === day
  )
}
export function shift(day, count) {
  const date = utc(day)
  date.setUTCDate(date.getUTCDate() + count)
  return iso(date)
}
export function monthShift(day, count) {
  const date = utc(day)
  date.setUTCDate(1)
  date.setUTCMonth(date.getUTCMonth() + count)
  return iso(date)
}
export function week(day) {
  const monday = shift(day, -((utc(day).getUTCDay() + 6) % 7))
  return Array.from({ length: 7 }, (_, i) => shift(monday, i))
}
export function monthGrid(day) {
  const start = week(day.slice(0, 8) + '01')[0]
  const last = shift(monthShift(day, 1), -1)
  const end = week(last)[6]
  const days = []
  for (let d = start; d <= end; d = shift(d, 1)) days.push(d)
  return days
}
export function fmt(day, options) {
  return utc(day)
    .toLocaleDateString('ru-RU', { ...options, timeZone: 'UTC' })
    .replace(/\s*г\.$/, '')
}
export const cap = (value) => value.charAt(0).toUpperCase() + value.slice(1)
export const monthLabel = (day) => cap(fmt(day, { month: 'long', year: 'numeric' }))
export const dayLabel = (day) => fmt(day, { day: 'numeric', month: 'long' })
export const weekday = (day) => cap(fmt(day, { weekday: 'long' }))
export const shortDays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']
export const number = (day) => String(Number(day.slice(-2)))
export function weekLabel(day) {
  const dates = week(day)
  return (
    (dates[0].slice(0, 7) === dates[6].slice(0, 7) ? number(dates[0]) : dayLabel(dates[0])) +
    ' – ' +
    dayLabel(dates[6])
  )
}
