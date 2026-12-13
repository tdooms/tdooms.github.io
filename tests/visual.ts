import { test, expect } from '@playwright/test'
import { test as fixture } from './fixtures/atlas'

import { islands } from '../src/islands'

const stops = ['top', ...Object.keys(islands), 'blog', 'papers', 'news']
const screens = { desktop: { width: 1440, height: 810 }, phone: { width: 390, height: 844 } }
for (const [screen, viewport] of Object.entries(screens)) {
  for (const theme of ['light', 'dark']) {
    test.describe(screen + ' ' + theme, () => {
      test.use({ viewport, reducedMotion: 'reduce', deviceScaleFactor: 0.5 })
      const views: Record<string, string> = {
        ...Object.fromEntries(stops.map((stop) => [stop, '/#' + stop])),
        article: '/tensors/',
        paper: '/bilinear-autoencoders/',
        atlas: '/bae/',
        ...(screen === 'desktop' ? { detail: '/bae/?composite=1627' } : {}),
      }
      for (const [name, path] of Object.entries(views)) {
        // Only composite details need a fixture. The overview uses the checked-in model.
        const view = name === 'detail' ? fixture : test
        view(name, async ({ page }) => {
          await page.addInitScript((value) => localStorage.setItem('theme', value), theme)
          await page.goto(path)
          await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
          if (name === 'detail')
            await expect(page.getByRole('heading', { name: 'Alpha contexts' })).toBeVisible()
          if (name === 'atlas' && screen === 'desktop')
            await expect(
              page
                .getByRole('img', { name: /UMAP overview/ })
                .locator('canvas')
                .first(),
            ).toBeVisible()
          if (path.startsWith('/#') && name !== 'top')
            await expect(page.locator('#' + name)).toBeInViewport()
          await page.evaluate(async () => {
            await document.fonts.ready
            await Promise.all(
              Array.from(document.images)
                .filter((image) => {
                  const rect = image.getBoundingClientRect()
                  return rect.height && rect.bottom > 0 && rect.top < innerHeight
                })
                .map((image) => image.decode()),
            )
          })
          await expect(page).toHaveScreenshot([screen, theme, name + '.png'], {
            animations: 'disabled',
            scale: 'device',
          })
        })
      }
    })
  }
}
