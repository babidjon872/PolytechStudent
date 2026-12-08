import { el, icon, btn, segment } from './ui.js'
import { calendar } from './calendar.js'
import { lessonTypes } from '../config/labels.js'
export const pages = [
  ['schedule', 'Расписание', 'calendar'],
  ['notes', 'Заметки', 'notes'],
  ['settings', 'Настройки', 'settings']
]
export const themeNames = { light: 'Светлая', dark: 'Тёмная', system: 'Системная' }
export function brand() {
  const logo = el('img')
  logo.src = import.meta.env.BASE_URL + 'mark.svg'
  logo.alt = ''
  logo.width = 33
  logo.height = 33
  return el(
    'div',
    'brand',
    logo,
    el('strong', '', 'Polytech', el('span', '', 'Student')),
    el('small', 'alpha', 'Alpha')
  )
}
export function navigation(ctx, mobile = false) {
  const n = el('nav', mobile ? 'bottom-nav' : 'side-nav')
  n.setAttribute('aria-label', mobile ? 'Мобильная навигация' : 'Основная навигация')
  for (const [id, title, glyph] of pages) {
    const item = btn(title, () => ctx.actions.page(id), {
      glyph,
      cls: ctx.state.page === id ? 'current' : ''
    })
    if (id === ctx.state.page) item.setAttribute('aria-current', 'page')
    n.append(item)
  }
  return n
}
export function groupButton(ctx) {
  const b = btn(ctx.state.prefs.group || 'Выбрать группу', () => ctx.actions.group(), {
    cls: 'group-button',
    glyph: 'group'
  })
  b.append(icon('select', 14))
  return b
}
export function themes(ctx) {
  return segment(
    Object.entries(themeNames).map(([id, name]) => [id, name, id]),
    ctx.state.prefs.theme,
    ctx.actions.theme,
    'Тема оформления'
  )
}
export function sidebar(ctx) {
  const types = el('details', 'legend')
  types.open = ctx.state.legendOpen
  types.ontoggle = () => {
    if (types.isConnected) ctx.state.legendOpen = types.open
  }
  types.append(
    el('summary', '', 'Типы занятий', icon('down', 14)),
    el(
      'div',
      'legend-items',
      lessonTypes.map(([key, title]) => el('span', 'legend-item type-' + key, el('i'), title))
    )
  )
  return el(
    'aside',
    'sidebar',
    brand(),
    el(
      'div',
      'sidebar-scroll',
      el('div', 'side-label', 'Навигация'),
      navigation(ctx),
      el('div', 'side-section', el('div', 'side-label', 'Учебная группа'), groupButton(ctx)),
      el('div', 'side-section', calendar(ctx.state.date, ctx.state.date, ctx.actions.date)),
      el('div', 'side-section', types)
    ),
    el('div', 'side-footer', el('div', 'side-label', 'Оформление'), themes(ctx))
  )
}
