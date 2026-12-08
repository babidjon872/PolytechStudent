import { el, btn, iconBtn, icon, segment, dialog, field } from '../components/ui.js'
import { calendar } from '../components/calendar.js'
import { campusDrawing, plannerDrawing } from '../components/illustrations.js'
import { lessonCard, lessonDetails, reference, sameLesson } from '../components/lessons.js'
import { noteItem } from './notes.js'
import {
  today,
  shift,
  week,
  weekLabel,
  shortDays,
  number,
  weekday,
  validDay,
  dayLabel,
  monthLabel
} from '../utils/dates.js'
import { errorText } from '../api/schedule.js'

function calendarPopup(ctx) {
  const modal = dialog('Выбор даты')
  const choose = (day) => {
    modal.close()
    ctx.actions.date(day)
  }
  const input = el('input')
  input.type = 'date'
  input.required = true
  input.value = ctx.state.date
  const submit = el('button', 'button', 'Перейти')
  submit.type = 'submit'
  const form = el('form', 'date-jump', field('Перейти к дате', input), submit)
  form.onsubmit = (event) => {
    event.preventDefault()
    if (validDay(input.value)) choose(input.value)
  }
  modal.body.append(calendar(ctx.state.date, ctx.state.date, choose), form)
  modal.show()
}
function ribbon(ctx) {
  const { state: s, actions: a } = ctx
  const advance = (delta) => a.date(shift(s.date, s.prefs.view === 'day' ? delta : delta * 7))
  const pickDate = () => calendarPopup(ctx)
  const heading = el(
    'div',
    'ribbon-heading',
    el('span', 'eyebrow', icon('range', 15), 'Учебная неделя'),
    el('h2', '', weekLabel(s.date)),
    btn(monthLabel(s.date), pickDate, { cls: 'month-link', glyph: 'calendar' })
  )
  const controls = el(
    'div',
    'period-controls',
    iconBtn('Предыдущий период', 'prev', () => advance(-1)),
    btn('Сегодня', () => a.date(today()), { cls: 'today-btn' }),
    iconBtn('Следующий период', 'next', () => advance(1))
  )
  const strip = el('div', 'week-strip')
  week(s.date).forEach((date, index) => {
    const active = s.date === date,
      isToday = date === today()
    const day = btn(weekday(date) + ', ' + dayLabel(date), () => a.date(date), {
      cls: 'strip-day' + (active ? ' active' : '') + (isToday ? ' today' : ''),
      only: true,
      active
    })
    day.append(
      el('span', 'strip-weekday', shortDays[index]),
      el('strong', '', number(date)),
      el('i', 'day-dot')
    )
    if (isToday) day.setAttribute('aria-current', 'date')
    strip.append(day)
  })
  return el('section', 'week-ribbon', el('div', 'ribbon-banner', campusDrawing(), heading, controls), strip)
}
function empty(kind, title, description, action) {
  return el(
    'div',
    'empty-state',
    kind === 'group' ? plannerDrawing() : el('div', 'state-icon ' + kind, icon(kind, 28)),
    el('h3', '', title),
    description && el('p', '', description),
    action
  )
}
function stateMessage(ctx) {
  const { state: s, actions: a } = ctx
  if (!s.prefs.group)
    return empty(
      'group',
      'Выберите учебную группу',
      'Здесь появятся ваши занятия на выбранный день или неделю.',
      btn('Выбрать группу', () => a.group(), { cls: 'button primary', glyph: 'group' })
    )
  if (s.loading) return empty('loading', 'Загружаем расписание…')
  if (s.error)
    return empty(
      'error',
      errorText(s.error, s.session),
      s.error.status === 0 ? 'Проверьте подключение к сети и повторите запрос.' : null,
      btn('Повторить запрос', a.reload, { cls: 'button', glyph: 'retry' })
    )
  return null
}
function makeCard(ctx, day, lesson, compact) {
  const { state: s, actions: a } = ctx
  const ref = reference(lesson, s.session)
  const linked = s.notes.some(
    (n) => n.group === s.prefs.group && n.date === day && sameLesson(n.lessonRef, ref)
  )
  const card = lessonCard(lesson, linked, () => a.lesson(day, lesson), compact)
  card.classList.toggle('chosen', s.selected === lesson && s.date === day)
  return card
}
function dayList(ctx, day) {
  const lessons = ctx.state.days[day] || []
  if (!lessons.length) return empty('calendar', 'Занятий нет', 'На этот день в расписании нет пар.')
  const list = el('div', 'day-list')
  for (const n of new Set(lessons.map((l) => l.number))) {
    list.append(
      el(
        'div',
        'slot',
        el('div', 'slot-number', el('strong', '', String(n).padStart(2, '0')), el('span', '', 'пара')),
        el(
          'div',
          'slot-cards',
          lessons.filter((l) => l.number === n).map((l) => makeCard(ctx, day, l, false))
        )
      )
    )
  }
  return list
}
function weekGrid(ctx) {
  const { state: s, actions: a } = ctx
  const days = week(s.date)
  const numbers = days.flatMap((day) => (s.days[day] || []).map((l) => l.number))
  if (!numbers.length) return empty('calendar', 'На этой неделе занятий нет')
  if (matchMedia('(max-width: 900px)').matches) {
    return el(
      'div',
      'week-agenda',
      days.map((day) =>
        el(
          'section',
          '',
          el('h3', 'agenda-day', weekday(day) + ', ' + dayLabel(day)),
          s.days[day]?.length ? dayList(ctx, day) : el('p', 'agenda-free', 'Занятий нет')
        )
      )
    )
  }
  const table = el('table', 'week-grid')
  const head = el('tr', '', el('th', '', 'Пара'))
  days.forEach((day, i) =>
    head.append(
      el(
        'th',
        day === today() ? 'current' : '',
        btn(shortDays[i] + ' ' + number(day), () => a.date(day), {
          cls: day === s.date ? 'selected-date' : ''
        })
      )
    )
  )
  const body = el('tbody')
  for (let n = 1; n <= Math.max(...numbers); n++) {
    body.append(
      el(
        'tr',
        '',
        el('th', '', String(n).padStart(2, '0')),
        days.map((day) =>
          el(
            'td',
            day === today() ? 'current' : '',
            (s.days[day] || []).filter((l) => l.number === n).map((l) => makeCard(ctx, day, l, true))
          )
        )
      )
    )
  }
  table.append(el('thead', '', head), body)
  const wrap = el('div', 'table-scroll', table)
  wrap.tabIndex = 0
  wrap.setAttribute('role', 'region')
  wrap.setAttribute('aria-label', 'Недельная сетка расписания')
  return wrap
}
export function sessionToggle(ctx) {
  return segment(
    [
      ['regular', 'Семестр'],
      ['session', 'Сессия']
    ],
    ctx.state.session ? 'session' : 'regular',
    (id) => ctx.actions.session(id === 'session'),
    'Период обучения'
  )
}
export function schedulePage(ctx) {
  const { state: s } = ctx
  const head = el(
    'div',
    'section-head',
    el(
      'div',
      'section-title',
      icon('layers', 19),
      el('h2', '', s.prefs.view === 'day' ? 'Занятия на день' : 'Занятия на неделю')
    ),
    el('div', 'desktop-session', sessionToggle(ctx))
  )
  const body = stateMessage(ctx) || (s.prefs.view === 'day' ? dayList(ctx, s.date) : weekGrid(ctx))
  return el('div', 'schedule-column', ribbon(ctx), el('section', 'surface schedule-surface', head, body))
}
export function overview(ctx) {
  const { state: s, actions: a } = ctx
  const notes = s.notes.filter((n) => n.group === s.prefs.group && n.date === s.date)
  const lessons = s.days[s.date]
  const hasData = Boolean(s.prefs.group && !s.loading && !s.error && lessons)
  const summary = el(
    'section',
    'surface overview-card',
    el('div', 'section-head', el('h2', '', 'Обзор дня'), iconBtn('Свернуть панель', 'panel', a.togglePanel)),
    el(
      'div',
      'overview-body',
      el(
        'div',
        'overview-date',
        el('div', 'date-tile', icon('calendar', 22)),
        el('div', '', el('h3', '', dayLabel(s.date)), el('span', 'muted small', weekday(s.date)))
      ),
      el(
        'div',
        'summary-row',
        el('span', '', icon('book', 15), 'Занятия'),
        el('strong', '', hasData ? String(lessons.length) : '—')
      ),
      el(
        'div',
        'summary-row',
        el('span', '', icon('notes', 15), 'Заметки'),
        el('strong', '', s.noteError ? '—' : String(notes.length))
      )
    )
  )
  const notesBox = el(
    'section',
    'surface overview-card',
    el('div', 'section-head', el('div', 'section-title', icon('notes', 17), el('h2', '', 'Заметки на день'))),
    el(
      'div',
      'overview-body',
      s.noteError
        ? el('p', 'form-error', s.noteError)
        : notes.length
          ? notes.map((n) => noteItem(n, a.refreshNotes, true))
          : el('p', 'muted empty-note', 'На этот день заметок пока нет.'),
      btn('Добавить заметку', a.addNote, { cls: 'add-note', glyph: 'plus' })
    )
  )
  const detail =
    s.selected &&
    el(
      'section',
      'surface overview-card',
      el(
        'div',
        'section-head',
        el('h2', '', 'О занятии'),
        iconBtn('Закрыть сведения', 'close', a.clearLesson)
      ),
      el(
        'div',
        'overview-body',
        lessonDetails(s.selected),
        btn('Заметка к занятию', a.addLessonNote, { cls: 'add-note', glyph: 'plus' })
      )
    )
  return el('aside', 'overview', detail, summary, notesBox)
}
