import type { Island } from '../islands'

const page = document.querySelector<HTMLElement>('.voyage')!
const sea = page.querySelector<HTMLElement>('.sea')!
const map = sea.querySelector<HTMLElement>('.terrain')!
const atlas = map.querySelector<SVGSVGElement>('.atlas-art')!
const wire = atlas.querySelector<SVGPathElement>('.wire')!
const wireLength = wire.getTotalLength()
const grip = atlas.querySelector<SVGPathElement>('.grip')!
const gondola = atlas.querySelector<SVGGElement>('.gondola')!
const islands = Array.from(map.querySelectorAll<HTMLAnchorElement>('.island'))
function stop(id: Island) {
  const index = islands.findIndex((a) => a.hash === '#' + id)
  if (index < 0) throw new Error('Missing island: ' + id)
  return index
}
const spawn = stop('gaming')
const foundry = stop('cpp')
const pass = stop('learning')
const summit = stop('weights')
const arch = stop('geometry')
const grove = stop('life-sciences')
const cape = stop('safety')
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
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
let frame = 0
let current = -1
let starts: number[] = []
const archives = Array.from(page.querySelectorAll<HTMLElement>('.archive'))
const skip = document.querySelector<HTMLAnchorElement>('a[href="#main-content"]')!
const title = document.title
const tabs = page.querySelectorAll<HTMLAnchorElement>('.collections a:not(.signature)')

function activeArchive() {
  return archives.find((section) => section.matches(':target'))
}

function syncNavigation() {
  // On direct entry the URL is available before the browser sets :target.
  const archive = archives.find((section) => '#' + section.id === location.hash)
  skip.href = '#' + (archive?.id ?? 'main-content')
  for (const tab of tabs) {
    if (tab.hash === '#' + (archive?.id ?? 'top')) {
      tab.setAttribute('aria-current', 'location')
      document.title = archive ? tab.textContent.trim() + ' — ' + title : title
    } else tab.removeAttribute('aria-current')
  }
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
  cancelAnimationFrame(frame)
  frame = 0
  // Publication dates don't follow the route. Keep the last scene exactly
  // where it was, or the original harbour on a direct visit to an index.
  if (activeArchive()) {
    cancelTrip()
    if (current !== -1) activate(-1)
    return
  }
  preview()
  const offset = parseFloat(getComputedStyle(sections[0]!).scrollMarginTop)
  // On tall screens the last island is reached before its heading can scroll to the top.
  const bottom = document.documentElement.scrollHeight - document.documentElement.clientHeight
  starts = sections.map((section) =>
    Math.min(bottom, Math.round(section.getBoundingClientRect().top + window.scrollY - offset)),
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

function progress(y: number) {
  // scrollY can be fractional while the document height is rounded to CSS pixels.
  const end = starts[starts.length - 1]!
  const index = y >= end - 1 ? starts.length - 1 : starts.findLastIndex((start) => start <= y)
  if (index < 0) return 0
  if (index === starts.length - 1) {
    // On tall screens several islands can share the bottom scroll position.
    // Respect a direct link to any of them, otherwise finish at the Cape.
    const linked = sections.findIndex((section) => '#' + section.id === location.hash)
    if (starts[linked] === starts[index]) return linked
    return starts[index] === 0 ? 0 : index
  }
  return index + (y - starts[index]!) / (starts[index + 1]! - starts[index]!)
}

let position = 0
let lastTime = 0
function draw(now: number, snap = false) {
  frame = 0
  if (activeArchive()) return
  const sailing = sail(now)
  const target = progress(Math.max(0, window.scrollY))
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
  scenery(reduce.matches ? 0 : position, p, now)
  boat.setAttribute('transform', `translate(${p.x} ${p.y})`)
}
// Avoid repainting distant islands while only one scene changes.
function setAttributeIfChanged(el: SVGElement, name: string, value: string) {
  if (el.getAttribute(name) !== value) el.setAttribute(name, value)
}
// Run one glide on arrival. The reader can stop scrolling without suspending
// a bird mid-dive or pulling a ripple backwards into the water.
let arrival: number | undefined
function skim(distance: number, now: number) {
  if (distance > 0.65) arrival = undefined
  if (distance < 0.25) arrival ??= now
  const t = arrival === undefined ? 0 : Math.min(1, Math.max(0, (now - arrival) / 2400))
  if (arrival !== undefined && t < 1) schedule()

  const depth = Math.sin(Math.PI * t)
  const x = 464 - 308 * t
  const y = 154 + 74 * depth ** 2
  const pitch = -40 * Math.sin(2 * Math.PI * t) - 14 * depth ** 2
  const size = 0.68 + 0.32 * depth
  setAttributeIfChanged(
    kingfisher,
    'transform',
    `translate(${x} ${y}) rotate(${pitch}) scale(${size})`,
  )
  // Fold at the shoulder on descent and lift out of the water.
  const lift = 18 * Math.sin(2 * Math.PI * t) + 9 * Math.cos(4 * Math.PI * t)
  setAttributeIfChanged(wing, 'transform', `rotate(${lift} -4 -4)`)

  // The tip of the bill (-31, -3) reaches (304, 237.5) at 43% of the glide.
  const spread = Math.max(0, Math.min(1, (t - 0.43) / 0.52))
  setAttributeIfChanged(
    rings,
    'opacity',
    spread === 1 ? '0' : String(0.9 * Math.sin(Math.PI * spread)),
  )
  setAttributeIfChanged(rings, 'transform', `scale(${0.12 + spread})`)
}

function scenery(at: number, boatPoint: DOMPoint, now: number) {
  const near = (island: number, span = 1) =>
    Math.max(0, Math.min(1, (at - island + span / 2) / span))
  const flight = Math.max(0, Math.min((at - spawn) / 1.25, 1))
  setAttributeIfChanged(
    flock,
    'transform',
    `translate(${flight * 236} ${-32 * Math.sin(Math.PI * flight) + flight * 45})`,
  )
  setAttributeIfChanged(spokes, 'transform', `rotate(${near(foundry, 2) * 2 * 88})`)

  const flow = near(pass)
  setAttributeIfChanged(spray, 'stroke-dashoffset', String(-132 * flow))
  setAttributeIfChanged(ripple, 'transform', `translate(0 ${flow * 15})`)
  setAttributeIfChanged(ripple, 'opacity', String(0.75 * Math.sin(Math.PI * flow)))

  skim(Math.abs(at - arch), now)

  // Two leaves trace opposite sides of a helix beside the twisted trunk.
  const fall = near(grove, 1.5)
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
    at >= cape - 1 ? (Math.atan2(boatPoint.y - 1303, boatPoint.x - 385) * 180) / Math.PI : 9.37
  setAttributeIfChanged(beacon, 'transform', `rotate(${bearing})`)
}
function schedule() {
  if (!frame) frame = requestAnimationFrame(draw)
}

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
  if (!a || activeArchive()) return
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
    if (activeArchive()) {
      if (highlighted && !document.activeElement?.matches('.archive :focus-visible')) preview()
    } else schedule()
  },
  { passive: true },
)
window.addEventListener('pageshow', (event) => {
  if (event.persisted) syncNavigation()
  measure()
  // WebKit can restore the top of the page after a reload of a pushed
  // fragment. Respect a restored reading position whenever one exists.
  if (event.persisted || !location.hash) return
  const target = sections.find((section) => '#' + section.id === location.hash)
  if (!target) return
  // Fonts can shift a fragment after Firefox's initial scroll. Realign a fresh
  // visit once layout settles, but leave restored history positions alone.
  const [visit] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[]
  const y = window.scrollY
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      if (trip || location.hash !== '#' + target.id) return
      if (window.scrollY === 0 || (visit?.type === 'navigate' && window.scrollY === y)) {
        target.scrollIntoView({ behavior: 'instant' })
        measure()
      }
    }),
  )
})
// Some browsers jump to the fragment again on Back between archive views.
// Remember each visit separately, without changing history.state or handling page loads.
const positions = new Map<string, number>()
window.navigation?.addEventListener('navigate', (event) => {
  const entry = navigation.currentEntry
  if (entry && event.destination.sameDocument) positions.set(entry.key, window.scrollY)
})
window.addEventListener('hashchange', () => {
  syncNavigation()
  const entry = window.navigation?.currentEntry
  const y = entry && positions.get(entry.key)
  if (y && window.scrollY === 0) window.scrollTo(0, y)
  measure()
})
window.addEventListener('resize', measure)
reduce.addEventListener('change', schedule)
const observer = new ResizeObserver(measure)
observer.observe(page.querySelector('.reading')!)
observer.observe(sea)
observer.observe(map)
sections.forEach((s) => observer.observe(s))
syncNavigation()
measure()
