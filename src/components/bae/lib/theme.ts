// Convert CSS colours (oklch, color-mix, …) into a
// `#rrggbb` hex by rasterising one pixel and reading the bytes back. Forces
// the browser through its sRGB pixel pipeline, which guarantees a numeric
// RGB result no matter how Chromium chooses to serialise computed styles.
import { readable } from 'svelte/store'
import type { Theme } from './types'

let _ctx: CanvasRenderingContext2D | null = null
const hex = (n: number) => Math.round(n).toString(16).padStart(2, '0')

const toHex = (css: string): string => {
  if (!_ctx) {
    _ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  }
  if (!_ctx) throw new Error('A 2D canvas context is required to resolve Atlas colours')
  _ctx.fillStyle = '#fff' // fallback if css is invalid
  _ctx.fillRect(0, 0, 1, 1)
  _ctx.fillStyle = css
  _ctx.fillRect(0, 0, 1, 1)
  const pixel = _ctx.getImageData(0, 0, 1, 1).data
  // A one-pixel ImageData has four RGBA entries.
  return `#${hex(pixel[0]!)}${hex(pixel[1]!)}${hex(pixel[2]!)}`
}

const cssVar = (name: string): string =>
  toHex(getComputedStyle(document.documentElement).getPropertyValue(`--color-${name}`).trim())

// Linear-sRGB mix of two CSS colours → "#rrggbb" (``t`` = fraction of ``a``).
// The manifold shader and TopActivations both interpolate toward the neutral in
// linear RGB; charts call this to colour marks on that exact same ramp.
export const mixLinear = (a: string, b: string, t: number): string =>
  toHex(`color-mix(in srgb-linear, ${a} ${Math.round(t * 100)}%, ${b})`)

const readTheme = (): Theme => {
  const baseContent = cssVar('base-content')
  const primary = cssVar('primary')
  const secondary = cssVar('secondary')
  const base100 = cssVar('base-100')
  const base300 = cssVar('base-300')
  return {
    primary,
    secondary,
    base100,
    base200: cssVar('base-200'),
    base300,
    baseContent,
    // Half-rank steps from deep water through pine, sunlit grass and clay.
    rankColors:
      document.documentElement.dataset.theme === 'dark'
        ? [
            '#9c9adf',
            '#79b8ed',
            '#52cecf',
            '#87dfa4',
            '#f3d677',
            '#ffaa63',
            '#f88572',
            '#ec789a',
            '#cb83c2',
          ]
        : [
            '#574d87',
            '#4278a1',
            '#248a90',
            '#60a86e',
            '#d1ac3d',
            '#e88740',
            '#cf5e44',
            '#ad4763',
            '#743f71',
          ],
    muted: toHex(`color-mix(in oklch, ${baseContent} 75%, ${base100})`),
    faint: toHex(`color-mix(in oklch, ${baseContent} 68%, ${base100})`),
  }
}

// Layout owns the persisted choice on <html>. Canvas renderers need resolved
// colours again when that choice changes; CSS alone cannot recolour pixels.
// The first subscriber reads synchronously, and the last one disconnects the
// shared observer so navigating away leaves no theme listener behind.
export const theme = readable<Theme>(undefined, (set) => {
  const update = () => set(readTheme())
  const observer = new MutationObserver(update)
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  })
  update()
  return () => observer.disconnect()
})
