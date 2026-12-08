import { validDay } from '../utils/dates.js'

const key = 'polytech.notes'
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const string = (value) => typeof value === 'string'
const timestamp = (value) => string(value) && Number.isFinite(Date.parse(value))
function validRef(ref) {
  return (
    ref === null ||
    (ref &&
      Number.isInteger(ref.lessonNumber) &&
      ref.lessonNumber > 0 &&
      string(ref.subject) &&
      string(ref.type) &&
      typeof ref.session === 'boolean' &&
      (ref.signature === undefined || string(ref.signature)))
  )
}
function decode(raw) {
  let data
  try {
    data = JSON.parse(raw)
  } catch {
    throw new Error('Не удалось прочитать JSON заметок.')
  }
  if (data?.schemaVersion !== 1 || !Array.isArray(data.notes))
    throw new Error('Неподдерживаемый формат файла заметок.')
  if (
    !data.notes.every(
      (n) =>
        n &&
        uuidPattern.test(n.id) &&
        string(n.group) &&
        n.group.trim() &&
        validDay(n.date) &&
        validRef(n.lessonRef) &&
        string(n.title) &&
        n.title.trim() &&
        string(n.content) &&
        timestamp(n.createdAt) &&
        timestamp(n.updatedAt)
    )
  )
    throw new Error('Проверьте поля и даты в файле заметок.')
  return data.notes
}
export function readNotes() {
  let raw
  try {
    raw = localStorage.getItem(key)
  } catch {
    throw new Error('Браузер заблокировал доступ к заметкам.')
  }
  return raw === null ? [] : decode(raw)
}
const encode = (notes) => JSON.stringify({ schemaVersion: 1, notes }, null, 2)
function write(notes) {
  try {
    localStorage.setItem(key, encode(notes))
  } catch {
    throw new Error('Сохранить заметки не удалось. Проверьте свободное место и разрешения браузера.')
  }
}
export function noteId() {
  if (crypto.randomUUID) return crypto.randomUUID()
  const b = crypto.getRandomValues(new Uint8Array(16))
  b[6] = (b[6] & 15) | 64
  b[8] = (b[8] & 63) | 128
  const hex = Array.from(b, (n) => n.toString(16).padStart(2, '0')).join('')
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join('-')
}
// Web Locks serialize changes made by different tabs on supported browsers.
function change(update) {
  const persist = () => {
    const notes = readNotes()
    const result = update(notes)
    write(notes)
    return result
  }
  return navigator.locks ? navigator.locks.request(key, persist) : Promise.resolve().then(persist)
}
export function saveNote(draft, original) {
  return change((notes) => {
    const now = new Date().toISOString()
    if (original) {
      const index = notes.findIndex((n) => n.id === original.id)
      if (notes[index]?.updatedAt !== original.updatedAt)
        throw new Error('Заметка изменилась в другой вкладке. Откройте её заново.')
      notes[index] = { ...original, ...draft, updatedAt: now }
    } else notes.push({ ...draft, id: noteId(), createdAt: now, updatedAt: now })
  })
}
export function deleteNote(note) {
  return change((notes) => {
    const index = notes.findIndex((n) => n.id === note.id)
    if (index < 0) return
    if (notes[index].updatedAt !== note.updatedAt) throw new Error('Заметка изменилась в другой вкладке.')
    notes.splice(index, 1)
  })
}
export const exportNotes = () => encode(readNotes())
export function importNotes(raw) {
  const incoming = decode(raw)
  return change((notes) => {
    const ids = new Set(notes.map((note) => note.id.toLowerCase()))
    let added = 0
    for (const note of incoming) {
      const id = note.id.toLowerCase()
      if (ids.has(id)) continue
      notes.push(note)
      ids.add(id)
      added++
    }
    return added
  })
}
