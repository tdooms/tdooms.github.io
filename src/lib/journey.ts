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
const routes = Array.from(map.querySelectorAll<SVGPathElement>('.course'))
const lengths = routes.map((leg) => leg.getTotalLength())
const flock = map.querySelector<SVGGElement>('.flock')!
const spray = map.querySelector<SVGGElement>('.spray')!
const ripple = map.querySelector<SVGGElement>('.ripple')!
const kingfisher = map.querySelector<SVGGElement>('.kingfisher')!
const wing = kingfisher.querySelector<SVGGElement>('.wing')!
const rings = map.querySelector<SVGGElement>('.rings')!
const leaves = map.querySelector<SVGGElement>('.leaves')!
const pair = leaves.querySelectorAll<SVGGElement>('.leaf')
const spokes = map.querySelector<SVGGElement>('.spokes')!
const beacon = map.querySelector<SVGPathElement>('.beacon')!
const boat = map.querySelector<SVGGElement>('.boat')!
const sections = Array.from(page.querySelectorAll<HTMLElement>('.journal section'))
const expand = page.querySelector<HTMLButtonElement>('.expand')!
const overview = page.querySelector('dialog')!
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
let frame = 0
let current = -1
let starts: number[] = []
const archives = Array.from(page.querySelectorAll<HTMLElement>('.archive'))
// A scroll frame can run before hashchange when following a native link.
function inArchive() {
  return archives.some((section) => section.matches(':target'))
}

function activate(index: number) {
  sections[current]?.removeAttribute('data-current')
  current = index
  sections[index]?.setAttribute('data-current', '')
  islands.forEach((link, i) => {
    if (i === index) link.setAttribute('aria-current', 'step')
    else link.removeAttribute('aria-current')
  })
}

// Measure the actual text flow. Long entries and large fonts can take more
// than a viewport, so a fraction of document height would drift off course.
function measure() {
  if (overview.open) return
  cancelAnimationFrame(frame)
  frame = 0
  // Publication dates don't follow the route. Keep the last scene exactly
  // where it was, or the original harbour on a direct visit to an index.
  if (inArchive()) {
    cancelTrip()
    if (current !== -1) activate(-1)
    return
  }
  preview()
  const offset = parseFloat(getComputedStyle(sections[0]!).scrollMarginTop)
  starts = sections.map((section) =>
    Math.round(section.getBoundingClientRect().top + window.scrollY - offset),
  )
  draw(performance.now(), true)
}
// A map click steers the page and the boat on the same clock. Keep native
// scrolling in charge as soon as the reader takes over.
let trip:
  | {
      fromY: number
      fromStop: number
      index: number
      start: number
      duration: number
      lastY: number
    }
  | undefined

function cancelTrip() {
  trip = undefined
}

function destination(index: number) {
  return index < 0 ? 0 : starts[index]!
}

function sail(now: number) {
  if (!trip) return
  if (Math.abs(window.scrollY - trip.lastY) > 2) return cancelTrip()
  const { fromY, fromStop, index, start, duration } = trip
  const t = reduce.matches ? 1 : Math.min(1, Math.max(0, (now - start) / duration))
  // Ease through the first and last quarters with a steady cruise between.
  const progress =
    t < 0.25 ? (8 * t * t) / 3 : t > 0.75 ? 1 - (8 * (1 - t) ** 2) / 3 : (4 * t - 0.5) / 3
  const top = fromY + (destination(index) - fromY) * progress
  window.scrollTo({ top, behavior: 'instant' })
  trip.lastY = window.scrollY
  if (t === 1) cancelTrip()
  else schedule()
  return fromStop + (Math.max(0, index) - fromStop) * progress
}

let position = 0
let lastTime = 0
function draw(now: number, snap = false) {
  frame = 0
  if (overview.open || inArchive()) return
  const sailing = sail(now)
  const y = Math.max(0, window.scrollY)
  const chapter = Math.max(
    0,
    Math.min(
      routes.length - 1,
      starts.findLastIndex((start) => start <= y),
    ),
  )
  const fraction = Math.max(
    0,
    Math.min(1, (y - starts[chapter]!) / (starts[chapter + 1]! - starts[chapter]!)),
  )
  const target = chapter + fraction
  const index = Math.round(target)
  if (index !== current) activate(index)

  const remaining = target - position
  if (sailing !== undefined) {
    position = sailing
  } else if (snap || reduce.matches || Math.abs(remaining) < 0.001) {
    position = target
  } else {
    const dt = Math.max(0, Math.min(48, now - lastTime))
    const delta = remaining * (1 - Math.exp(-dt / 310))
    position += Math.sign(delta) * Math.min(Math.abs(delta), dt / 620)
    schedule()
  }
  lastTime = now
  const leg = Math.min(routes.length - 1, Math.floor(position))
  const t = position - leg
  const ascent = Math.max(0, Math.min(1, (leg + t - summit + 1) / 2))
  const distance = wireLength * (0.11 + ascent * 0.78)
  const cabin = wire.getPointAtLength(distance)
  // Only the wheel assembly follows the slope. Gravity keeps the cabin upright.
  const forward = wire.getPointAtLength(distance + 1)
  const angle = (Math.atan2(cabin.y - forward.y, cabin.x - forward.x) * 180) / Math.PI
  grip.setAttribute('transform', `rotate(${angle})`)
  gondola.setAttribute('transform', `translate(${cabin.x} ${cabin.y})`)
  const p = routes[leg]!.getPointAtLength(t * lengths[leg]!)
  scenery(reduce.matches ? 0 : position, p)
  boat.setAttribute('transform', `translate(${p.x} ${p.y})`)
}
// Avoid repainting distant islands while only one scene changes.
function setAttributeIfChanged(el: SVGElement, name: string, value: string) {
  if (el.getAttribute(name) !== value) el.setAttribute(name, value)
}
// Each detail only moves while the boat is nearby. Use the same eased position
// for all of them, so they stay in sync when scrolling backwards or jumping.
function scenery(at: number, boatPoint: DOMPoint) {
  const near = (island: number) => Math.max(0, Math.min(1, at - island + 0.5))
  const flight = Math.min(at / 1.25, 1)
  setAttributeIfChanged(
    flock,
    'transform',
    `translate(${flight * 236} ${-32 * Math.sin(Math.PI * flight) + flight * 45})`,
  )
  setAttributeIfChanged(spokes, 'transform', `rotate(${Math.min(at, 2) * 88})`)

  const flow = near(2)
  setAttributeIfChanged(spray, 'stroke-dashoffset', String(-132 * flow))
  setAttributeIfChanged(ripple, 'transform', `translate(0 ${flow * 15})`)
  setAttributeIfChanged(ripple, 'opacity', String(0.75 * Math.sin(Math.PI * flow)))

  // A shallow dive through the opening. The ripple stays at the point of contact.
  const dive = Math.max(0, Math.min(1, (at - 3.35) / 1.3))
  const angle = Math.PI * dive
  const x = 455 - 292 * dive
  const y = 171 + 59 * Math.sin(angle) ** 2
  const pitch = -32 * Math.sin(2 * angle)
  const size = 0.64 + 0.36 * Math.sin(angle)
  setAttributeIfChanged(
    kingfisher,
    'transform',
    `translate(${x} ${y}) rotate(${pitch}) scale(${size})`,
  )
  setAttributeIfChanged(wing, 'transform', `scale(1 ${0.32 - 0.68 * Math.cos(6 * angle)})`)
  const spread = Math.max(0, Math.min(1, (dive - 0.43) * 3))
  setAttributeIfChanged(
    rings,
    'opacity',
    spread === 1 ? '0' : String(0.84 * Math.sin(Math.PI * spread)),
  )
  setAttributeIfChanged(rings, 'transform', `scale(${0.28 + spread})`)

  // Two leaves trace opposite sides of a helix beside the twisted trunk.
  const fall = Math.max(0, Math.min(1, (at - 4.25) / 1.5))
  setAttributeIfChanged(leaves, 'opacity', String(Math.min(1, fall * 7, (1 - fall) * 7)))
  if (fall > 0 && fall < 1)
    pair.forEach((leaf, i) => {
      const phase = Math.PI * (fall * 3 + i)
      const x = 117 - 82 * fall + Math.cos(phase) * 32
      const y = 131 + 139 * fall + Math.sin(phase) * 9
      setAttributeIfChanged(
        leaf,
        'transform',
        `translate(${x} ${y}) rotate(${Math.cos(phase) * 45}) scale(${0.82 + 0.18 * Math.sin(phase)})`,
      )
    })
  const bearing =
    at >= routes.length - 1
      ? (Math.atan2(boatPoint.y - 1303, boatPoint.x - 385) * 180) / Math.PI
      : 9.37
  setAttributeIfChanged(beacon, 'transform', `rotate(${bearing})`)
}
function schedule() {
  if (!frame) frame = requestAnimationFrame(draw)
}
expand.hidden = false
expand.addEventListener('click', () => {
  cancelAnimationFrame(frame)
  draw(performance.now(), true)
  overview.querySelector('.chart')!.append(map)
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
  if (!a || inArchive()) return
  const i = sections.findIndex((s) => '#' + s.id === a.hash)
  if (i < 0 && a.hash !== '#top') return
  event.preventDefault()
  if (location.hash !== a.hash) history.pushState(null, '', a.hash)
  const focus = sections[i] ?? page.querySelector<HTMLElement>('.signature')!
  focus.focus({ preventScroll: true })
  const pixels = Math.abs(destination(i) - window.scrollY)
  const stops = Math.abs(Math.max(0, i) - position)
  // Roughly a second for a neighbouring island, up to four for the entire map.
  const duration = Math.min(4000, 460 + Math.max(stops * 580, pixels * 0.72))
  trip = {
    fromY: window.scrollY,
    lastY: window.scrollY,
    fromStop: position,
    index: i,
    start: performance.now(),
    duration,
  }
  schedule()
})
for (const event of ['wheel', 'touchstart', 'pointerdown', 'popstate', 'hashchange', 'pagehide']) {
  window.addEventListener(event, cancelTrip, { passive: true })
}
window.addEventListener('keydown', (event) => {
  if (
    ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' ', 'Escape', 'Tab'].includes(
      event.key,
    )
  )
    cancelTrip()
})
// Preview only the name. A stationary pointer should not select successive
// islands as the reader scrolls through a list.
let highlighted: HTMLAnchorElement | undefined
function preview(target?: EventTarget | null) {
  const id =
    target instanceof Element ? target.closest<HTMLElement>('[data-stop]')?.dataset.stop : undefined
  const island = id ? islands.find((link) => link.hash === '#' + id) : undefined
  if (highlighted === island) return
  highlighted?.removeAttribute('data-preview')
  island?.setAttribute('data-preview', '')
  highlighted = island
}
for (const archive of archives) {
  archive.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'mouse') preview(event.target)
  })
  archive.addEventListener('pointerleave', () => preview())
  archive.addEventListener('focusin', (event) => preview(event.target))
  archive.addEventListener('focusout', () => preview())
}
window.addEventListener(
  'scroll',
  () => {
    if (inArchive()) {
      if (highlighted && !document.activeElement?.matches('.archive :focus-visible')) preview()
    } else schedule()
  },
  { passive: true },
)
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
      if (!trip && window.scrollY === 0 && location.hash === '#' + target.id) {
        target.scrollIntoView({ behavior: 'instant' })
        measure()
      }
    }),
  )
})
window.addEventListener('hashchange', measure)
window.addEventListener('resize', measure)
reduce.addEventListener('change', schedule)
const observer = new ResizeObserver(measure)
observer.observe(page.querySelector('.reading')!)
observer.observe(sea)
observer.observe(map)
sections.forEach((s) => observer.observe(s))
measure()
