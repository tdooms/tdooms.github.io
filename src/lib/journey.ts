const page = document.querySelector<HTMLElement>('.voyage')!
const sea = page.querySelector<HTMLElement>('.sea')!
const map = sea.querySelector<HTMLElement>('.terrain')!
const atlas = map.querySelector<SVGSVGElement>('.atlas-art')!
const wire = atlas.querySelector<SVGPathElement>('.wire')!
const wireLength = wire.getTotalLength()
const grip = atlas.querySelector<SVGPathElement>('.grip')!
const gondola = atlas.querySelector<SVGGElement>('.gondola')!
const islands = Array.from(map.querySelectorAll<HTMLAnchorElement>('.island'))
const summit = islands.findIndex((a) => a.hash === '#weights')
const points = islands.map(({ dataset }) => ({ x: Number(dataset.x), y: Number(dataset.y) }))
const routes = Array.from(map.querySelectorAll<SVGPathElement>('.sailed path'))
const lengths = routes.map((leg) => leg.getTotalLength())
const boat = map.querySelector<SVGGElement>('.boat')!
const sections = Array.from(page.querySelectorAll<HTMLElement>('.journal section'))
const nav = page.querySelector('nav')!
const previous = nav.querySelector<HTMLAnchorElement>('.previous')!
const next = nav.querySelector<HTMLAnchorElement>('.next')!
const expand = page.querySelector<HTMLButtonElement>('.expand')!
const overview = page.querySelector('dialog')!
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
let current = -1
let starts: number[] = []
let height = 0
let frame = 0
let scale = 1

function activate(index: number) {
  sections[current]?.removeAttribute('data-current')
  current = index
  sections[index]!.setAttribute('data-current', '')
  islands.forEach((link, i) => {
    if (i === index) link.setAttribute('aria-current', 'step')
    else link.removeAttribute('aria-current')
  })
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
  height = sea.getBoundingClientRect().height
  scale = map.getBoundingClientRect().width / 1000
  const offset = parseFloat(getComputedStyle(sections[0]!).scrollMarginTop)
  starts = sections.map((section) =>
    Math.round(section.getBoundingClientRect().top + window.scrollY - offset),
  )
  draw()
}
function draw() {
  frame = 0
  if (overview.open || !scale || !height) return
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
  // Only move the paper north/south. At either end leave the chart still
  // as the boat moves so the first and last coastlines stay in view.
  const harbour = from.y + (to.y - from.y) * t
  const travel = Math.max(0, scale * 2200 - height * 0.86)
  const distanceNorth = Math.min(travel, Math.max(0, harbour * scale - height * 0.41))
  const top = height * 0.07 - distanceNorth
  map.style.transform = `translate(-50%, ${-distanceNorth}px)`
  const ascent = Math.max(0, Math.min(1, (leg + t - summit + 1) / 2))
  const distance = wireLength * (0.11 + ascent * 0.78)
  const cabin = wire.getPointAtLength(distance)
  // Only the wheel assembly follows the slope. Gravity keeps the cabin upright.
  const forward = wire.getPointAtLength(distance + 1)
  const angle = (Math.atan2(cabin.y - forward.y, cabin.x - forward.x) * 180) / Math.PI
  grip.setAttribute('transform', `rotate(${angle})`)
  gondola.setAttribute('transform', `translate(${cabin.x} ${cabin.y})`)
  const p = routes[leg]!.getPointAtLength(t * lengths[leg]!)
  boat.setAttribute('transform', `translate(${p.x} ${p.y})`)
  routes.forEach((route, i) =>
    route.setAttribute('stroke-dashoffset', String(Math.max(0, Math.min(1, i - leg + 1 - t)))),
  )
  islands.forEach((a, i) => {
    const pos = top + points[i]!.y * scale
    const edge = Math.max(16, height * 0.06)
    const clipped = pos < edge || pos > height - edge
    if (a.inert !== clipped) a.inert = clipped
  })
}

function schedule() {
  if (!frame) frame = requestAnimationFrame(draw)
}
expand.hidden = nav.hidden = false
expand.addEventListener('click', () => {
  overview.querySelector('.chart')!.append(map)
  islands.forEach((a) => {
    a.inert = false
  })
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
window.addEventListener('pageshow', (event) => {
  measure()
  // WebKit can restore the top of the page after a reload of a pushed
  // fragment. Respect a restored reading position whenever one exists.
  if (event.persisted || !location.hash) return
  const target = sections.find((section) => '#' + section.id === location.hash)
  if (!target) return
  // Its history restoration can run one paint after pageshow.
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      if (window.scrollY === 0 && location.hash === '#' + target.id) {
        target.scrollIntoView({ behavior: 'instant' })
        measure()
      }
    }),
  )
})
window.addEventListener('resize', measure)
reduce.addEventListener('change', schedule)
const observer = new ResizeObserver(measure)
observer.observe(sea)
observer.observe(map)
sections.forEach((s) => observer.observe(s))
measure()
