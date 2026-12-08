import { el, btn, icon, iconBtn, dialog, field, notify } from '../components/ui.js'
import { readNotes, saveNote, deleteNote, exportNotes, importNotes } from '../storage/notes.js'
import { dayLabel, validDay } from '../utils/dates.js'

export const localMessage = 'Заметки хранятся в этом браузере и не синхронизируются между устройствами.'
export function noteEditor({ group, date, lessonRef = null }, original, changed) {
  const modal = dialog(original ? 'Редактировать заметку' : 'Новая заметка')
  const title = el('input')
  title.required = true
  title.value = original?.title || ''
  const content = el('textarea')
  content.rows = 5
  content.value = original?.content || ''
  const dateInput = el('input')
  dateInput.type = 'date'
  dateInput.value = date
  dateInput.required = true
  dateInput.disabled = Boolean(lessonRef)
  const message = el('p', 'form-error')
  message.setAttribute('role', 'alert')
  const submit = el('button', 'button primary', 'Сохранить')
  submit.type = 'submit'
  const form = el(
    'form',
    'form-stack',
    el('p', 'context', icon('group'), group, lessonRef && ' · Пара ' + lessonRef.lessonNumber),
    lessonRef && el('strong', '', lessonRef.subject),
    field('Дата', dateInput),
    field('Заголовок', title),
    field('Текст заметки', content),
    message,
    el('div', 'actions', btn('Отмена', modal.close, { cls: 'button' }), submit)
  )
  form.onsubmit = async (event) => {
    event.preventDefault()
    if (!title.value.trim() || !validDay(dateInput.value)) {
      message.textContent = 'Укажите дату и заголовок.'
      return
    }
    submit.disabled = true
    try {
      await saveNote(
        { group, date: dateInput.value, lessonRef, title: title.value.trim(), content: content.value.trim() },
        original
      )
      modal.close()
      changed()
      notify('Заметка сохранена')
    } catch (error) {
      message.textContent = error.message
      submit.disabled = false
    }
  }
  modal.body.append(form)
  modal.show()
  title.focus()
}
function confirmDelete(note, changed) {
  const modal = dialog('Удалить заметку?')
  const error = el('p', 'form-error')
  error.setAttribute('role', 'alert')
  modal.body.append(
    el('p', '', note.title),
    error,
    el(
      'div',
      'actions',
      btn('Отмена', modal.close, { cls: 'button' }),
      btn(
        'Удалить',
        async () => {
          try {
            await deleteNote(note)
            modal.close()
            changed()
            notify('Заметка удалена')
          } catch (e) {
            error.textContent = e.message
          }
        },
        { cls: 'button danger' }
      )
    )
  )
  modal.show()
}
export function noteItem(note, changed, compact = false) {
  const label = note.lessonRef
    ? 'Пара ' + note.lessonRef.lessonNumber + ' · ' + note.lessonRef.subject
    : 'На день'
  const box = el(
    'article',
    'note-item',
    el(
      'div',
      'note-context',
      icon('note', 14),
      compact ? label : note.group + ' · ' + dayLabel(note.date) + ' ' + note.date.slice(0, 4)
    ),
    el('h3', '', note.title),
    !compact && el('small', 'muted', label),
    note.content && el('p', 'note-content', note.content)
  )
  box.append(
    el(
      'div',
      'note-tools',
      iconBtn('Редактировать заметку', 'edit', () => noteEditor(note, note, changed)),
      iconBtn('Удалить заметку', 'trash', () => confirmDelete(note, changed))
    )
  )
  return box
}
export function notesPage(ctx) {
  const { state, actions } = ctx
  const filterGroup = el('select')
  for (const group of ['', ...new Set(state.notes.map((n) => n.group))]) {
    const option = el('option', '', group || 'Все группы')
    option.value = group
    filterGroup.append(option)
  }
  filterGroup.value = state.filters.group
  const filterDate = el('input')
  filterDate.type = 'date'
  filterDate.value = state.filters.date
  const results = el('div', 'notes-list')
  function filter() {
    state.filters = { group: filterGroup.value, date: filterDate.value }
    const notes = state.notes
      .filter(
        (n) =>
          (!filterGroup.value || n.group === filterGroup.value) &&
          (!filterDate.value || n.date === filterDate.value)
      )
      .sort((a, b) => b.date.localeCompare(a.date) || b.updatedAt.localeCompare(a.updatedAt))
    results.replaceChildren(...notes.map((n) => noteItem(n, actions.refreshNotes)))
    if (!notes.length)
      results.append(
        el(
          'div',
          'list-empty',
          icon('notes', 28),
          el('h3', '', state.notes.length ? 'Заметок по фильтру нет' : 'Пока нет заметок')
        )
      )
  }
  filterGroup.onchange = filterDate.onchange = filter
  filter()
  const file = el('input')
  file.type = 'file'
  file.accept = '.json,application/json'
  file.hidden = true
  file.onchange = async () => {
    try {
      if (file.files[0]) {
        const count = await importNotes(await file.files[0].text())
        actions.refreshNotes()
        notify('Добавлено заметок: ' + count)
      }
    } catch (error) {
      notify(error.message)
    } finally {
      file.value = ''
    }
  }
  function download() {
    try {
      const url = URL.createObjectURL(new Blob([exportNotes()], { type: 'application/json' }))
      const a = el('a')
      a.href = url
      a.download = 'polytech-notes.json'
      a.click()
      setTimeout(() => URL.revokeObjectURL(url), 3000)
    } catch (error) {
      notify(error.message)
    }
  }
  return el(
    'section',
    'surface notes-page',
    el(
      'div',
      'section-head',
      el('h2', '', 'Все заметки'),
      btn('Новая заметка', actions.addNote, { cls: 'button primary', glyph: 'plus' })
    ),
    el(
      'div',
      'filters',
      field('Группа', filterGroup),
      field('Дата', filterDate),
      btn(
        'Сбросить',
        () => {
          filterGroup.value = ''
          filterDate.value = ''
          filter()
        },
        { cls: 'text-btn' }
      )
    ),
    state.noteError ? el('p', 'form-error', state.noteError) : results,
    el(
      'div',
      'backup',
      el('p', 'muted small', localMessage),
      el(
        'div',
        'actions',
        btn('Экспорт JSON', download, { cls: 'button', glyph: 'download' }),
        btn('Импорт JSON', () => file.click(), { cls: 'button', glyph: 'upload' }),
        file
      )
    )
  )
}
export function loadLocal(state) {
  try {
    state.notes = readNotes()
    state.noteError = ''
  } catch (error) {
    state.notes = []
    state.noteError = error.message + ' Исходные данные сохранены.'
  }
}
