import { test, expect } from '@playwright/test'

test('the paper keeps the same still feathers as the timeline and archive', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/#geometry')
  const overlay = (selector: string) =>
    page.locator(selector).evaluate((el) => getComputedStyle(el, '::after').backgroundImage)
  const loose = await overlay('.journal .plumage')
  expect(loose).toContain('feathers')
  expect(await overlay('#papers .plumage')).toBe(loose)
  await page.clock.install()
  for (const viewport of [
    { width: 390, height: 844 },
    { width: 1920, height: 1440 },
  ]) {
    await page.setViewportSize(viewport)
    await page.goto('/compositional/')
    await page.evaluate(() => scrollTo(0, 40))
    await page.clock.fastForward(3500)
    expect(await overlay('.intro .plumage')).toBe(loose)
    await expect(page.locator('.intro .plumage svg')).toHaveCount(0)
    expect(
      await page
        .locator('.intro .plumage')
        .evaluate((el) => el.getAnimations({ subtree: true }).length),
    ).toBe(0)
  }
})

test('one ripple follows contact, fades and stays gone at the arch', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.clock.install({ time: new Date('2026-01-01T12:00Z') })
  await page.clock.pauseAt(new Date('2026-01-01T12:01Z'))
  await page.goto('/#geometry')
  const ring = page.locator('.inlet .rings')
  await expect(ring.locator('ellipse')).toHaveCount(1)
  await page.clock.runFor(880)
  await expect(ring).toHaveAttribute('opacity', '0')
  await page.clock.runFor(720)
  expect(Number(await ring.getAttribute('opacity'))).toBeGreaterThan(0.6)
  await page.clock.runFor(1000)
  await expect(ring).toHaveAttribute('opacity', '0')
  const end = await page.locator('.kingfisher').getAttribute('transform')
  await page.evaluate(() => scrollBy(0, 20))
  await page.clock.runFor(1600)
  await expect(page.locator('.kingfisher')).toHaveAttribute('transform', end!)
  await expect(ring).toHaveAttribute('opacity', '0')
})
