import './styles/theme.css'
import './styles/layout.css'
import './styles/components.css'
import { el, icon, btn, iconBtn, dialog, segment, notify } from './components/ui.js'
import { brand, sidebar, groupButton, themes, navigation, pages } from './components/sidebar.js'
import { chooseGroup } from './components/groups.js'
import { lessonData, lessonDetails, reference } from './components/lessons.js'
import { schedule } from './api/schedule.js'
import { today, week } from './utils/dates.js'
import { preferences, savePreferences } from './storage/preferences.js'
import { loadLocal, noteEditor, notesPage, localMessage } from './views/notes.js'
import { schedulePage, sessionToggle, overview } from './views/schedule.js'

const currentPage = () => pages.find(([id]) => '#' + id === location.hash)?.[0] || 'schedule'
const state = {
  prefs: preferences(),
  page: currentPage(),
  date: today(),
  session: false,
  selected: null,
  days: {},
  notes: [],
  filters: { group: '', date: '' },
  noteError: '',
  error: null,
  loading: false,
  legendOpen: true
}
const systemTheme = matchMedia('(prefers-color-scheme: dark)')
const narrow = matchMedia('(max-width: 900px)')
const full = matchMedia('(min-width: 1180px)')
let request,
  lastKey = ''
function persist() {
  if (!savePreferences(state.prefs)) notify('Браузер не смог сохранить настройки.')
}
function applyTheme() {
  const mode = state.prefs.theme
  document.documentElement.dataset.theme = mode === 'system' ? (systemTheme.matches ? 'dark' : 'light') : mode
}
function pickGroup(after) {
  chooseGroup(state.prefs.group, (group) => {
    state.prefs.group = group
    state.selected = null
    persist()
    update()
    after?.()
  })
}
function addNote(ref = null) {
  const open = () =>
    noteEditor({ group: state.prefs.group, date: state.date, lessonRef: ref }, null, actions.refreshNotes)
  if (state.prefs.group) open()
  else pickGroup(open)
}
function selectLesson(day, lesson) {
  state.date = day
  state.selected = lesson
  if (full.matches) {
    state.prefs.panel = true
    persist()
    render()
    return
  }
  render()
  const modal = dialog('О занятии')
  modal.body.append(
    lessonDetails(lesson),
    btn(
      'Добавить заметку',
      () => {
        modal.close()
        addNote(reference(lesson, state.session))
      },
      { cls: 'button primary', glyph: 'plus' }
    )
  )
  modal.show()
}
const actions = {
  group: () => pickGroup(),
  page(id) {
    if (location.hash !== '#' + id) location.hash = id
  },
  date(date) {
    state.date = date
    state.selected = null
    if (state.page !== 'schedule') actions.page('schedule')
    else update()
  },
  view(view) {
    state.prefs.view = view
    state.selected = null
    persist()
    update()
  },
  session(session) {
    state.session = session
    state.selected = null
    update()
  },
  theme(theme) {
    state.prefs.theme = theme
    persist()
    applyTheme()
    render()
  },
  togglePanel() {
    state.prefs.panel = !state.prefs.panel
    persist()
    render()
  },
  lesson: selectLesson,
  clearLesson() {
    state.selected = null
    render()
  },
  addNote: () => addNote(),
  addLessonNote: () => addNote(reference(state.selected, state.session)),
  refreshNotes() {
    loadLocal(state)
    render()
  },
  reload() {
    lastKey = ''
    update()
  }
}
const ctx = { state, actions }
function settings() {
  return el(
    'section',
    'surface settings-page',
    el('div', 'section-head', el('h2', '', 'Настройки планировщика')),
    el(
      'div',
      'setting',
      el(
        'div',
        '',
        el('h3', '', 'Учебная группа'),
        el('p', 'muted small', 'Её расписание откроется при следующем входе.')
      ),
      groupButton(ctx)
    ),
    el(
      'div',
      'setting',
      el(
        'div',
        '',
        el('h3', '', 'Тема оформления'),
        el('p', 'muted small', 'Системная тема следует настройкам устройства.')
      ),
      themes(ctx)
    ),
    el(
      'div',
      'setting',
      el('div', '', el('h3', '', 'Локальные заметки'), el('p', 'muted small', localMessage)),
      btn('Открыть заметки', () => actions.page('notes'), { cls: 'button', glyph: 'notes' })
    )
  )
}
function render() {
  const old = document.activeElement
  const label = old?.getAttribute('aria-label')
  const inSidebar = old?.closest('.sidebar')
  const inApp = old?.closest('#app')
  const title = pages.find(([id]) => id === state.page)[1]
  document.title = title + ' · PolytechStudent'
  const isSchedule = state.page === 'schedule'
  const showPanel = state.prefs.panel && full.matches && isSchedule
  const top = el(
    'header',
    'topbar',
    el('div', 'crumb', icon('cap', 18), 'Планировщик', icon('next', 13), el('strong', '', title)),
    el('div', 'mobile-brand', brand()),
    el('div', 'moscow', icon('clock', 15), 'Москва', el('i'), 'МСК')
  )
  const intro = el(
    'div',
    'page-intro',
    el(
      'div',
      '',
      el('h1', '', isSchedule ? 'Моё расписание' : title),
      el(
        'p',
        'subtitle',
        isSchedule
          ? state.prefs.group
            ? 'Учебная группа · ' + state.prefs.group
            : 'Расписание занятий Московского Политеха'
          : state.page === 'notes'
            ? 'Записи к учебным дням и занятиям'
            : 'Персональные настройки приложения'
      )
    )
  )
  if (isSchedule)
    intro.append(
      el(
        'div',
        'view-controls',
        segment(
          [
            ['day', 'День', 'day'],
            ['week', 'Неделя', 'week']
          ],
          state.prefs.view,
          actions.view,
          'Вид расписания'
        ),
        !showPanel && full.matches
          ? iconBtn('Открыть обзор дня', 'panel', actions.togglePanel, 'outline')
          : null
      )
    )
  const main = el('main', 'main', intro)
  main.id = 'main'
  main.tabIndex = -1
  if (isSchedule)
    main.append(
      el('div', 'mobile-controls', groupButton(ctx), sessionToggle(ctx)),
      el(
        'div',
        'workspace' + (showPanel ? ' with-panel' : ''),
        schedulePage(ctx),
        showPanel ? overview(ctx) : null
      ),
      el('div', 'mobile-day-note', btn('Заметка на день', actions.addNote, { cls: 'button', glyph: 'plus' }))
    )
  else main.append(state.page === 'notes' ? notesPage(ctx) : settings())
  const shell = el('div', 'shell', sidebar(ctx), el('div', 'page', top, main), navigation(ctx, true))
  const app = document.querySelector('#app')
  const scroll = app.querySelector('.sidebar-scroll')?.scrollTop || 0
  const grid = app.querySelector('.table-scroll')
  const gridPosition = grid && { top: grid.scrollTop, left: grid.scrollLeft }
  app.replaceChildren(shell)
  app.querySelector('.sidebar-scroll').scrollTop = scroll
  if (gridPosition) app.querySelector('.table-scroll')?.scrollTo(gridPosition)
  if (label && inApp) {
    const scope = inSidebar ? app.querySelector('.sidebar') : main
    const next = Array.from(scope.querySelectorAll('[aria-label]')).find(
      (n) => n.getAttribute('aria-label') === label && n.getClientRects().length
    )
    next?.focus({ preventScroll: true })
  }
}
async function update() {
  const dates = state.prefs.view === 'week' ? week(state.date) : [state.date]
  const group = state.prefs.group,
    session = state.session
  const key = group && state.page === 'schedule' ? JSON.stringify([group, session, ...dates]) : ''
  if (key === lastKey) {
    render()
    return
  }
  request?.abort()
  lastKey = key
  state.error = null
  state.days = {}
  state.loading = Boolean(key)
  render()
  if (!key) return
  const controller = new AbortController()
  request = controller
  try {
    const rows = await Promise.all(
      dates.map(async (day) => [
        day,
        (await schedule(group, day, session, controller.signal)).map(lessonData)
      ])
    )
    if (controller.signal.aborted) return
    state.days = Object.fromEntries(rows)
  } catch (error) {
    if (controller.signal.aborted) return
    state.error = error
    controller.abort()
  }
  state.loading = false
  render()
}
window.addEventListener('hashchange', () => {
  state.page = currentPage()
  update()
  window.scrollTo(0, 0)
  document.querySelector('#main')?.focus({ preventScroll: true })
})
window.addEventListener('storage', (event) => {
  if (!event.key || event.key === 'polytech.notes') actions.refreshNotes()
})
systemTheme.addEventListener('change', applyTheme)
for (const query of [narrow, full]) query.addEventListener('change', render)
loadLocal(state)
applyTheme()
update()
