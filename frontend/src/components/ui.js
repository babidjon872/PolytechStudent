import {
  createElement,
  CalendarDays,
  NotebookPen,
  Settings2,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronsUpDown,
  Search,
  UsersRound,
  Sun,
  Moon,
  Monitor,
  LayoutGrid,
  List,
  PanelRight,
  Plus,
  BookOpen,
  Clock3,
  MapPin,
  UserRound,
  X,
  Check,
  GraduationCap,
  Layers3,
  StickyNote,
  Pencil,
  Trash2,
  Download,
  Upload,
  AlertCircle,
  RefreshCw,
  LoaderCircle,
  CalendarRange,
  ArrowUpRight
} from 'lucide'

const icons = {
  calendar: CalendarDays,
  notes: NotebookPen,
  settings: Settings2,
  prev: ChevronLeft,
  next: ChevronRight,
  down: ChevronDown,
  select: ChevronsUpDown,
  search: Search,
  group: UsersRound,
  light: Sun,
  dark: Moon,
  system: Monitor,
  week: LayoutGrid,
  day: List,
  panel: PanelRight,
  plus: Plus,
  book: BookOpen,
  clock: Clock3,
  pin: MapPin,
  user: UserRound,
  close: X,
  check: Check,
  cap: GraduationCap,
  layers: Layers3,
  note: StickyNote,
  edit: Pencil,
  trash: Trash2,
  download: Download,
  upload: Upload,
  error: AlertCircle,
  retry: RefreshCw,
  loading: LoaderCircle,
  range: CalendarRange,
  open: ArrowUpRight
}
export function icon(name, size = 18) {
  const [tag, attrs, children] = icons[name]
  return createElement([
    tag,
    { ...attrs, width: size, height: size, 'stroke-width': 1.7, 'aria-hidden': 'true', class: 'icon' },
    children
  ])
}
export function el(tag, cls, ...children) {
  const node = document.createElement(tag)
  if (cls) node.className = cls
  node.append(...children.flat(Infinity).filter((x) => x !== null && x !== undefined && x !== false))
  return node
}
export function btn(label, onClick, { glyph, cls = '', only = false, active } = {}) {
  const node = el('button', cls, glyph && icon(glyph), only ? null : label)
  node.type = 'button'
  node.setAttribute('aria-label', label)
  if (only) node.title = label
  if (active !== undefined) node.setAttribute('aria-pressed', String(active))
  node.onclick = onClick
  return node
}
export const iconBtn = (label, glyph, action, cls = '') =>
  btn(label, action, { glyph, only: true, cls: 'icon-btn ' + cls })
export function segment(items, selected, action, label) {
  const box = el(
    'div',
    'segment',
    items.map(([id, title, glyph]) =>
      btn(title, () => action(id), { glyph, cls: id === selected ? 'active' : '', active: id === selected })
    )
  )
  box.setAttribute('role', 'group')
  box.setAttribute('aria-label', label)
  return box
}
let timer
export function notify(message) {
  const node = document.querySelector('#notice')
  node.textContent = message
  node.classList.add('visible')
  clearTimeout(timer)
  timer = setTimeout(() => node.classList.remove('visible'), 5000)
}
export function dialog(title) {
  const node = el('dialog', 'dialog')
  const heading = el('h2', '', title)
  const close = () => node.close()
  node.setAttribute('aria-label', title)
  node.append(el('div', 'dialog-head', heading, iconBtn('Закрыть', 'close', close)))
  const body = el('div', 'dialog-body')
  node.append(body)
  node.addEventListener('close', () => node.remove(), { once: true })
  node.addEventListener('click', (event) => {
    if (event.target === node) {
      const r = node.getBoundingClientRect()
      if (
        event.clientX < r.left ||
        event.clientX > r.right ||
        event.clientY < r.top ||
        event.clientY > r.bottom
      )
        close()
    }
  })
  document.body.append(node)
  return { node, body, show: () => node.showModal(), close }
}
export function field(title, control) {
  return el('label', 'field', el('span', '', title), control)
}
