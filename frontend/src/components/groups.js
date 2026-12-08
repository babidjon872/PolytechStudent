import { groups, errorText } from '../api/schedule.js'
import { dialog, btn, el, icon } from './ui.js'

let catalog
export function chooseGroup(current, select) {
  const modal = dialog('Выбор учебной группы')
  const input = el('input')
  input.type = 'search'
  input.placeholder = 'Номер группы'
  input.autocomplete = 'off'
  input.setAttribute('role', 'combobox')
  input.setAttribute('aria-label', 'Поиск группы')
  input.setAttribute('aria-expanded', 'true')
  input.setAttribute('aria-controls', 'group-options')
  input.setAttribute('aria-autocomplete', 'list')
  const list = el('div', 'group-options')
  list.id = 'group-options'
  list.setAttribute('role', 'listbox')
  list.setAttribute('aria-label', 'Учебные группы')
  const status = el('p', 'muted small')
  status.setAttribute('role', 'status')
  const retry = btn('Повторить запрос', load, { glyph: 'retry', cls: 'button' })
  retry.hidden = true
  modal.body.append(el('label', 'search-field', icon('search'), input), status, list, retry)
  const controller = new AbortController()
  modal.node.addEventListener('close', () => controller.abort())
  let matches = [],
    active = -1
  function pick(group) {
    modal.close()
    select(group)
  }
  function highlight(i) {
    active = i
    Array.from(list.children).forEach((item, index) =>
      item.setAttribute('aria-selected', String(index === i))
    )
    input.setAttribute('aria-activedescendant', 'group-' + i)
    list.children[i]?.scrollIntoView({ block: 'nearest' })
  }
  function filter() {
    const q = input.value.toLocaleLowerCase('ru').trim()
    matches = (catalog || []).filter((g) => g.toLocaleLowerCase('ru').includes(q))
    status.textContent = matches.length
      ? 'Найдено групп · ' + matches.length
      : 'Группы с таким номером не найдены'
    active = -1
    input.removeAttribute('aria-activedescendant')
    list.replaceChildren(
      ...matches.map((g, i) => {
        const option = el('div', 'group-option', icon('group'), g, current === g ? icon('check') : null)
        option.id = 'group-' + i
        option.setAttribute('role', 'option')
        option.setAttribute('aria-selected', 'false')
        option.onclick = () => pick(g)
        return option
      })
    )
  }
  async function load() {
    retry.hidden = true
    input.disabled = true
    status.textContent = 'Загружаем список групп…'
    try {
      catalog ||= await groups(controller.signal)
      if (!modal.node.open) return
      input.disabled = false
      filter()
      input.focus()
    } catch (error) {
      if (controller.signal.aborted) return
      status.textContent = errorText(error)
      retry.hidden = false
      retry.focus()
    }
  }
  input.oninput = filter
  input.onkeydown = (event) => {
    if (!matches.length) return
    if (['ArrowDown', 'ArrowUp'].includes(event.key)) {
      event.preventDefault()
      highlight(
        event.key === 'ArrowDown' ? Math.min(matches.length - 1, active + 1) : Math.max(0, active - 1)
      )
    } else if (event.key === 'Enter' && (active >= 0 || matches.length === 1)) {
      event.preventDefault()
      pick(matches[Math.max(0, active)])
    }
  }
  modal.show()
  load()
}
