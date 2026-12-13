import { test, expect } from '@playwright/test'

test('research map follows scrolling and keeps each topic directly reachable', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Map', exact: true }).click()
  await expect(page).toHaveURL(/\/map\/?$/)
  const topics = page.locator('.journal section')
  const marks = page.locator('.island[aria-current="step"]')
  const boat = page.locator('.boat')
  const start = await boat.getAttribute('transform')
  await expect(marks).toHaveText('Graphics')
  await expect(page.locator('.island span')).toHaveText([
    'Graphics',
    'Tinkering',
    'Learning',
    'Weights',
    'Geometry',
    'Life sciences',
    'Safety',
  ])
  await expect(topics.first().getByRole('link')).toHaveAttribute(
    'href',
    'https://github.com/tdooms/cg_engine#uitbreiding-ray-tracing',
  )
  await expect(page.locator('#cpp a')).toHaveAttribute(
    'href',
    'https://github.com/tdooms/ini-parser',
  )
  await page.getByRole('link', { name: 'Next topic' }).click()
  await expect(marks).toHaveText('Tinkering')
  await expect(boat).not.toHaveAttribute('transform', start!)
  await page.getByRole('button', { name: 'Full map' }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByRole('link')).toHaveCount(await topics.count())
  await dialog.getByRole('link', { name: 'Life sciences' }).click()
  await expect(dialog).not.toBeVisible()
  await expect(page).toHaveURL(/#life-sciences$/)
  await expect(marks).toHaveText('Life sciences')
  await expect(page.locator('#life-sciences a')).toHaveAttribute('href', '/research/evee')
  await page.reload()
  await expect(marks).toHaveText('Life sciences')
  await page.goBack()
  await expect(marks).toHaveText('Tinkering')
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
  await expect(marks).toHaveText('Safety')
  await expect(page.getByRole('link', { name: 'Back to homepage' })).toHaveAttribute('href', '/')
})

test('phone map, keyboard navigation and reduced motion', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/map/')
  const terrain = page.locator('.terrain')
  const current = page.locator('.island[aria-current]')
  await expect(current).toHaveText('Graphics')
  const initial = await terrain.evaluate((el) => el.style.transform)
  await page.evaluate(() => scrollBy(0, 60))
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0)
  expect(await terrain.evaluate((el) => el.style.transform)).toBe(initial)
  await page.getByRole('button', { name: 'Full map' }).click()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).not.toBeVisible()
  await page.getByRole('link', { name: 'Go to Geometry' }).press('Enter')
  await expect(current).toHaveText('Geometry')
  await expect(page.locator('#geometry')).toBeFocused()
  await page.getByLabel('Toggle dark mode').first().click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(current).toHaveText('Geometry')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360)
})
