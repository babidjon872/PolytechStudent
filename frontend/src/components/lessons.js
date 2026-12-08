import { el, icon, btn } from './ui.js'
import { typeKey, campusKey } from '../config/labels.js'
import { dayLabel, validDay } from '../utils/dates.js'

function httpUrl(href) {
  try {
    const url = new URL(href)
    return ['https:', 'http:'].includes(url.protocol) ? url.href : null
  } catch {
    return null
  }
}
function unpack(value) {
  const raw = typeof value === 'string' ? value.trim() : ''
  if (!raw.includes('<') && !raw.includes('&')) return { text: raw, links: [] }
  // Keep the parsed nodes inside an inert template. Only text and checked URLs leave it.
  const parsed = new DOMParser().parseFromString(
    '<template>' + raw.replace(/<\/template\b/gi, '&lt;/template') + '</template>',
    'text/html'
  )
  const fragment = parsed.querySelector('template').content
  fragment.querySelectorAll('script,style,iframe,object').forEach((node) => node.remove())
  const links = Array.from(fragment.querySelectorAll('a[href]'), (a) =>
    httpUrl(a.getAttribute('href'))
  ).filter(Boolean)
  return { text: fragment.textContent.trim(), links }
}
const clean = (value) => unpack(value).text
const distinct = (list) => [...new Set(list.filter(Boolean))]
export function lessonData(raw) {
  const rooms = (raw.auditories || []).map((room) => unpack(room.title))
  const teachers = distinct((raw.teachers || []).map((t) => clean(t.name)))
  const location = clean(raw.location)
  const roomNames = distinct([
    ...rooms.map((room) => room.text.replace(/^[📷🚀]\s*/u, '')),
    ...(raw.shortRooms || []).map(clean)
  ])
  const links = distinct([
    httpUrl(raw.e_link),
    ...unpack(raw.e_link).links,
    ...rooms.flatMap((room) => room.links)
  ])
  return {
    number: raw.lesson_number,
    subject: clean(raw.subject) || 'Занятие',
    type: clean(raw.type) || 'Другое',
    teachers: teachers.length ? teachers : distinct([clean(raw.teacher)]),
    rooms: roomNames,
    location,
    links,
    start: raw.starting_date,
    end: raw.ending_date,
    period: clean(raw.dts)
  }
}
export function reference(lesson, session) {
  return {
    lessonNumber: lesson.number,
    subject: lesson.subject,
    type: lesson.type,
    session,
    signature: JSON.stringify([lesson.teachers, lesson.rooms, lesson.location])
  }
}
export function sameLesson(a, b) {
  return (
    a &&
    b &&
    a.lessonNumber === b.lessonNumber &&
    a.subject === b.subject &&
    a.type === b.type &&
    a.session === b.session &&
    (!a.signature || !b.signature || a.signature === b.signature)
  )
}
function locationRow(lesson) {
  const campuses = lesson.location
    .split(',')
    .map((name) => name.trim())
    .filter(Boolean)
  if (campuses.length > 1) {
    const row = el('div', 'multi-location')
    if (lesson.rooms.length) row.append(el('span', 'meta', lesson.rooms.join(' · ')))
    for (const campus of campuses) {
      row.append(el('span', 'meta location campus-' + campusKey(campus), icon('pin', 14), campus))
    }
    return row
  }
  const text = distinct([...lesson.rooms, lesson.location]).join(' · ')
  if (!text) return null
  return el('span', 'meta location campus-' + campusKey(lesson.location), icon('pin', 14), text)
}
export function externalLink(url, i, count) {
  const link = el('a', 'external', 'Ссылка на занятие' + (count > 1 ? ' ' + (i + 1) : ''), icon('open', 13))
  link.href = url
  link.target = '_blank'
  link.rel = 'noopener noreferrer'
  return link
}
export function lessonCard(lesson, linked, open, compact = false) {
  const node = el('div', 'lesson type-' + typeKey(lesson.type) + (compact ? ' compact' : ''))
  const hit = btn(
    'Пара ' +
      lesson.number +
      '. Подробнее о занятии «' +
      lesson.subject +
      '»' +
      (linked ? ', есть заметка' : ''),
    open,
    {
      cls: 'card-hit',
      only: true
    }
  )
  const head = el(
    'div',
    'lesson-top',
    el('span', 'lesson-type', lesson.type),
    linked ? icon('note', 15) : null
  )
  node.append(hit, head, el('h3', '', lesson.subject))
  if (lesson.teachers.length) node.append(el('span', 'meta', icon('user', 14), lesson.teachers.join(', ')))
  const room = locationRow(lesson)
  if (room) node.append(room)
  node.append(...lesson.links.map((url, i) => externalLink(url, i, lesson.links.length)))
  return node
}
export function lessonDetails(lesson) {
  const box = el(
    'div',
    'detail type-' + typeKey(lesson.type),
    el('span', 'lesson-type', lesson.type),
    el('h3', '', lesson.subject),
    el('span', 'meta', icon('clock', 15), 'Пара ' + lesson.number)
  )
  if (lesson.teachers.length) box.append(el('span', 'meta', icon('user', 15), lesson.teachers.join(', ')))
  const room = locationRow(lesson)
  if (room) box.append(room)
  const formatted = (d) => dayLabel(d) + ' ' + d.slice(0, 4)
  const period =
    validDay(lesson.start) && validDay(lesson.end)
      ? formatted(lesson.start) + ' — ' + formatted(lesson.end)
      : lesson.period
  if (period) box.append(el('span', 'meta', icon('range', 15), period))
  box.append(...lesson.links.map((url, i) => externalLink(url, i, lesson.links.length)))
  return box
}
