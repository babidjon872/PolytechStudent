// Architectural line drawing for the week header. All coordinates describe static artwork.
const ns = 'http://www.w3.org/2000/svg'
function shape(tag, attrs, parent) {
  const node = document.createElementNS(ns, tag)
  for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value)
  parent?.append(node)
  return node
}
function drawing(viewBox, cls) {
  return shape('svg', { viewBox, class: cls, 'aria-hidden': 'true', focusable: 'false' })
}
export function campusDrawing() {
  const svg = drawing('0 0 480 190', 'campus-drawing')
  const grid = shape('g', { class: 'drawing-grid' }, svg)
  const path = (d, parent, cls = '') => shape('path', { d, class: cls }, parent)
  for (let x = -20; x < 520; x += 24) path('M' + x + ' 0v190', grid)
  for (let y = 12; y < 190; y += 24) path('M0 ' + y + 'h480', grid)
  const ground = shape('g', { class: 'drawing-lines' }, svg)
  path('M2 181 173 121 454 174M28 188 183 134 440 183M104 186 343 96 483 124', ground)
  function block(x, y, width, depth, height, cols, floors) {
    const point = (u, v, h) => [x + u + v, y + u * 0.22 - v * 0.36 - h].join(' ')
    const poly = (...points) => 'M' + points.join(' L') + 'Z'
    const left = point(0, 0, 0),
      right = point(width, 0, 0)
    path(poly(left, right, point(width, 0, height), point(0, 0, height)), ground, 'building')
    path(
      poly(right, point(width, depth, 0), point(width, depth, height), point(width, 0, height)),
      ground,
      'building side-face'
    )
    path(
      poly(
        point(0, 0, height),
        point(width, 0, height),
        point(width, depth, height),
        point(0, depth, height)
      ),
      ground,
      'building roof'
    )
    for (let f = 0; f < floors; f++) {
      const bottom = ((f + 0.23) * height) / floors,
        top = ((f + 0.78) * height) / floors
      for (let c = 0; c < cols; c++) {
        const a = ((c + 0.18) * width) / cols,
          b = ((c + 0.77) * width) / cols
        path(
          poly(point(a, 0, bottom), point(b, 0, bottom), point(b, 0, top), point(a, 0, top)),
          ground,
          'window'
        )
      }
      for (let v = 5; v < depth - 5; v += 12)
        path(
          poly(
            point(width, v, bottom),
            point(width, v + 6, bottom),
            point(width, v + 6, top),
            point(width, v, top)
          ),
          ground,
          'window'
        )
    }
    path(
      'M' +
        point(0, 0, height - 3) +
        'L' +
        point(width, 0, height - 3) +
        'L' +
        point(width, depth, height - 3),
      ground
    )
  }
  block(236, 120, 115, 65, 67, 9, 4)
  block(134, 128, 84, 86, 89, 7, 5)
  block(214, 151, 110, 63, 53, 9, 3)
  block(63, 137, 95, 55, 39, 8, 2)
  block(156, 164, 64, 81, 32, 5, 2)
  return svg
}
export function plannerDrawing() {
  const svg = drawing('0 0 160 110', 'planner-drawing')
  const g = shape('g', { transform: 'rotate(-8 76 60)' }, svg)
  shape(
    'rect',
    { x: 41, y: 25, width: 83, height: 66, rx: 5, class: 'sheet-back', transform: 'rotate(15 80 55)' },
    g
  )
  shape('rect', { x: 31, y: 24, width: 85, height: 67, rx: 5, class: 'sheet' }, g)
  shape('path', { d: 'M31 42h85M45 18v12m15-12v12m15-12v12m15-12v12m15-12v12', class: 'binding' }, g)
  for (let r = 0; r < 2; r++)
    for (let c = 0; c < 5; c++)
      shape(
        'rect',
        {
          x: 41 + c * 14,
          y: 50 + r * 15,
          width: 9,
          height: 8,
          rx: 1.4,
          class: r === 0 && c === 2 ? 'square filled' : 'square'
        },
        g
      )
  shape('circle', { cx: 115, cy: 80, r: 14, class: 'planner-seal' }, svg)
  shape('path', { d: 'm109 80 4 4 8-9', class: 'seal-tick' }, svg)
  return svg
}
