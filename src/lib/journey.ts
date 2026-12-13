const page = document.querySelector<HTMLElement>('.voyage')!
const sea = page.querySelector<HTMLElement>('.sea')!
const map = sea.querySelector<HTMLElement>('.terrain')!
const islands = Array.from(map.querySelectorAll<HTMLAnchorElement>('.island'))
const points = islands.map(({ dataset }) => ({ x: Number(dataset.x), y: Number(dataset.y) }))
const routes = Array.from(map.querySelectorAll<SVGPathElement>('.sailed path'))
const lengths = routes.map((leg) => leg.getTotalLength())
const boat = map.querySelector<SVGGElement>('.boat')!
const sections = Array.from(page.querySelectorAll<HTMLElement>('.journal section'))
const nav = page.querySelector('nav')!
const progress = Array.from(nav.querySelectorAll<HTMLAnchorElement>('.progress a'))
const previous = nav.querySelector<HTMLAnchorElement>('.previous')!
const next = nav.querySelector<HTMLAnchorElement>('.next')!
const expand = page.querySelector<HTMLButtonElement>('.expand')!
const overview = page.querySelector('dialog')!
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
let current = -1
let starts: number[] = []
let width = 0,
  height = 0,
  scale = 0
let frame = 0
let halfWidths: number[] = []

function activate(index: number) {
  sections[current]?.removeAttribute('data-current')
  current = index
  sections[index]!.setAttribute('data-current', '')
  for (const entries of [islands, progress]) {
    entries.forEach((link, i) => {
      if (i === index) link.setAttribute('aria-current', 'step')
      else link.removeAttribute('aria-current')
    })
  }
  previous.setAttribute('aria-disabled', String(index === 0))
  if (index > 0) previous.href = islands[index - 1]!.hash
  else previous.removeAttribute('href')
  next.href = islands[index + 1]?.hash ?? '/'
  next.setAttribute('aria-label', index === islands.length - 1 ? 'Back to homepage' : 'Next topic')
  next.style.transform = index === islands.length - 1 ? 'rotate(90deg)' : ''
}

// Measure the actual text flow. Long entries and large fonts can take more
// than a viewport, so a fraction of document height would drift off course.
function measure() {
  if (overview.open) return
  width = sea.clientWidth
  height = sea.clientHeight
  scale = map.getBoundingClientRect().width / 887
  halfWidths = islands.map((el) => el.offsetWidth / 2 + 4)
  const offset = parseFloat(getComputedStyle(sections[0]!).scrollMarginTop)
  starts = sections.map((section) =>
    Math.round(section.getBoundingClientRect().top + window.scrollY - offset),
  )
  draw()
}
function draw() {
  frame = 0
  if (overview.open) return
  const y = Math.max(0, window.scrollY)
  const leg = Math.max(
    0,
    Math.min(
      routes.length - 1,
      starts.findLastIndex((start) => start <= y),
    ),
  )
  const fraction = Math.max(0, Math.min(1, (y - starts[leg]!) / (starts[leg + 1]! - starts[leg]!)))
  const t = reduce.matches ? Math.round(fraction) : fraction
  const index = leg + Math.round(t)
  if (index !== current) activate(index)

  const from = points[leg]!,
    to = points[leg + 1]!
  const xPos = from.x + (to.x - from.x) * t
  const yPos = from.y + (to.y - from.y) * t
  // Keep the islands in view. The artwork is a single chart, including the
  // shorelines and labels. Only the little boat follows the bends in the route.
  const left = -(887 * scale - width) * Math.min(1, Math.max(0, (xPos - 170) / 560))
  const first = points[0]!.y
  const last = points.at(-1)!.y
  const north = Math.max(0, first * scale - height * 0.43)
  const south = Math.max(0, (1774 - last) * scale - height * 0.47)
  const top = -north - ((1774 * scale - height - north - south) * (yPos - first)) / (last - first)
  map.style.transform = `translate3d(${left}px,${top}px,0)`
  const p = routes[leg]!.getPointAtLength(t * lengths[leg]!)
  boat.setAttribute('transform', `translate(${p.x} ${p.y})`)
  routes.forEach((route, i) =>
    route.setAttribute('stroke-dashoffset', String(Math.max(0, Math.min(1, i - leg + 1 - t)))),
  )
  islands.forEach((a, i) => {
    const pos = top + points[i]!.y * scale
    const x = left + points[i]!.x * scale
    // A shore label should disappear at the frame rather than get cropped.
    const margin = halfWidths[i]!
    const clipped =
      pos < Math.max(22, height * 0.105) ||
      pos > height - Math.max(28, height * 0.09) ||
      x < margin ||
      x > width - margin
    if (a.inert !== clipped) a.inert = clipped
  })
}

function schedule() {
  if (!frame) frame = requestAnimationFrame(draw)
}
expand.hidden = nav.hidden = false
expand.addEventListener('click', () => {
  overview.querySelector('.chart')!.append(map)
  islands.forEach((a) => (a.inert = false))
  overview.showModal()
})
overview.addEventListener('close', () => {
  sea.prepend(map)
  measure()
})
overview.addEventListener('click', (e) => {
  if (
    e.target === overview ||
    (e.target instanceof Element && (e.target.closest('.island') || e.target.matches('.chart')))
  )
    overview.close()
})
page.addEventListener('click', (event) => {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.altKey ||
    event.shiftKey ||
    !(event.target instanceof Element)
  )
    return
  const a = event.target.closest<HTMLAnchorElement>('a[href^="#"]')
  if (!a) return
  const i = sections.findIndex((s) => '#' + s.id === a.hash)
  if (i < 0) return
  event.preventDefault()
  if (location.hash !== a.hash) history.pushState(null, '', a.hash)
  sections[i]!.focus({ preventScroll: true })
  sections[i]!.scrollIntoView({
    behavior: !reduce.matches && Math.abs(i - current) === 1 ? 'smooth' : 'instant',
  })
})
window.addEventListener('scroll', schedule, { passive: true })
window.addEventListener('pageshow', measure)
window.addEventListener('resize', measure)
reduce.addEventListener('change', schedule)
const observer = new ResizeObserver(measure)
observer.observe(sea)
sections.forEach((s) => observer.observe(s))
measure()
