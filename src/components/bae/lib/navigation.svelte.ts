import { padId } from './data'

// Query changes stay inside the Atlas island. Back and Forward restore both fields.
let search = $state(location.search)
const params = $derived(new URLSearchParams(search))
const sync = () => {
  search = location.search
}
window.addEventListener('popstate', sync)
window.addEventListener('pageshow', sync)

export const route = {
  get id() {
    return params.get('composite')
  },
  get query() {
    return params.get('q') ?? ''
  },
}

export function href(id?: number) {
  const query = encodeURIComponent(route.query)
  if (id === undefined) return query ? `/bae/?q=${query}` : '/bae/'
  return `/bae/?composite=${padId(id)}${query ? `&q=${query}` : ''}`
}

export function goto(target: string | URL) {
  const url = new URL(target, location.href)
  if (url.href !== location.href) history.pushState(history.state, '', url)
  sync()
}

export function filter(query: string) {
  const url = new URL(location.href)
  if (query) url.searchParams.set('q', query)
  else url.searchParams.delete('q')
  if (url.href !== location.href) history.replaceState(history.state, '', url)
  sync()
}

// Keep native links for copying, modifier clicks and new tabs.
export function follow(event: MouseEvent) {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  )
    return
  const link = event.target instanceof Element ? event.target.closest('a') : null
  if (
    !link?.getAttribute('href') ||
    link.hasAttribute('download') ||
    (link.target && link.target !== '_self')
  )
    return
  if (link.origin !== location.origin || link.hash || !/^\/bae\/?$/.test(link.pathname)) return
  event.preventDefault()
  goto(link.href)
}
