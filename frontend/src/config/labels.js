export const lessonTypes = [
  ['lecture', 'Лекция', /лекц/i],
  ['practice', 'Практика', /практ/i],
  ['lab', 'Лабораторная', /лаб/i],
  ['seminar', 'Семинар', /семин/i],
  ['consult', 'Консультация', /консульт/i],
  ['credit', 'Зачёт', /зач[её]т/i],
  ['exam', 'Экзамен', /экзам/i],
  ['other', 'Другое', /.*/]
]
export const typeKey = (type) => lessonTypes.find(([, , pattern]) => pattern.test(type))[0]
const campuses = [
  [/корчагин/, 'orange'],
  [/семеновск/, 'blue'],
  [/автозавод/, 'green'],
  [/пряниш|пряник/, 'red']
]
const others = ['violet', 'teal', 'ochre', 'pink', 'slate']
export function campusKey(value) {
  const name = value.trim().toLowerCase().replaceAll('ё', 'е').replace(/\s+/g, ' ')
  if (!name || /webinar|вебинар|сдо|online|он[ -]?лайн|lms|дистанц|неизвест|не указан|^пд$|^[-—]$/.test(name))
    return 'neutral'
  const match = campuses.find(([pattern]) => pattern.test(name))
  if (match) return match[1]
  let hash = 0
  for (const char of name) hash = (Math.imul(31, hash) + char.charCodeAt(0)) >>> 0
  return others[hash % others.length]
}
