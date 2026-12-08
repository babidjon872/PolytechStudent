import { el, btn, iconBtn } from './ui.js'
import {
  today,
  shortDays,
  monthGrid,
  monthLabel,
  monthShift,
  number,
  dayLabel,
  weekday
} from '../utils/dates.js'

export function calendar(selected, start, choose) {
  const box = el('div', 'calendar')
  let month = start
  function move(delta) {
    month = monthShift(month, delta)
    draw()
    box.querySelector(delta < 0 ? '.prev' : '.next').focus()
  }
  function draw() {
    const header = el(
      'div',
      'calendar-head',
      el('strong', '', monthLabel(month)),
      iconBtn('Предыдущий месяц', 'prev', () => move(-1), 'prev'),
      iconBtn('Следующий месяц', 'next', () => move(1), 'next')
    )
    const grid = el(
      'div',
      'month-grid',
      shortDays.map((day) => el('span', 'dow', day))
    )
    for (const day of monthGrid(month)) {
      const cls = [
        day.slice(0, 7) !== month.slice(0, 7) && 'outside',
        day === today() && 'today',
        day === selected && 'selected'
      ]
        .filter(Boolean)
        .join(' ')
      const button = btn(number(day), () => choose(day), { cls, active: day === selected })
      button.setAttribute('aria-label', weekday(day) + ', ' + dayLabel(day) + ' ' + day.slice(0, 4))
      if (day === today()) button.setAttribute('aria-current', 'date')
      grid.append(button)
    }
    box.replaceChildren(header, grid)
  }
  draw()
  return box
}
