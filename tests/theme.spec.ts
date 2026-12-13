import { test, expect } from '@playwright/test'

// The toggle and page colors must follow the saved choice across document
// loads and browser history, including restoration from the document cache.

const colorScheme = (page: import('@playwright/test').Page) =>
  page.evaluate(() => getComputedStyle(document.documentElement).colorScheme)

test('dark theme persists across navigation and reload', async ({ page }) => {
  await page.goto('/')
  // The checkbox itself is visually hidden inside its label.
  await page.locator('label[aria-label="Toggle dark mode"]').click()
  // A view transition applies the palette in its next rendering callback.
  await expect.poll(() => colorScheme(page)).toBe('dark')

  await page.getByRole('link', { name: 'Papers', exact: true }).click()
  await page.locator('#papers a[href^="/research/"]').first().click()
  await page.waitForURL('**/research/**')
  const paperURL = page.url()
  expect(await colorScheme(page)).toBe('dark')
  // The sun/moon icon must match the restored theme, not the fresh checkbox.
  await expect(page.locator('input.theme-controller')).toBeChecked()

  await page.reload()
  expect(await colorScheme(page)).toBe('dark')

  // Toggling back to light must persist too (and clear the stored dark).
  await page.locator('label[aria-label="Toggle dark mode"]').click()
  await page.reload()
  expect(await colorScheme(page)).toBe('light')

  // Home was dark when we left it. Back must pick up the newer light choice.
  await page.goBack()
  await expect(page.getByRole('heading', { name: 'Thomas Dooms' })).toBeVisible()
  expect(await colorScheme(page)).toBe('light')
  await expect(page.locator('input.theme-controller')).not.toBeChecked()
  await page.locator('label[aria-label="Toggle dark mode"]').click()
  await page.goForward()
  await expect(page).toHaveURL(paperURL)
  expect(await colorScheme(page)).toBe('dark')
  await expect(page.locator('input.theme-controller')).toBeChecked()
})

test('reading pages have a still background that scrolls with the text', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  for (const mode of ['light', 'dark']) {
    if (mode === 'dark')
      await page.getByRole('checkbox', { name: 'Toggle dark mode' }).press('Space')
    await page.getByRole('link', { name: 'News', exact: true }).click()
    await page.locator('#news').scrollIntoViewIfNeeded()
    const fixed = await page.evaluate(() =>
      [...document.body.querySelectorAll('*')]
        .filter((el) => getComputedStyle(el).position === 'fixed')
        .map((el) => el.tagName),
    )
    expect(fixed).toEqual([])
    await expect(page.locator('body')).toHaveCSS('background-attachment', /^(scroll)(, scroll)*$/)
    expect(
      await page.evaluate(() =>
        document.getAnimations().some((a) => a.effect?.getTiming().iterations === Infinity),
      ),
    ).toBe(false)
  }
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.locator('.profile-photo')).toHaveCSS('rotate', '0deg')
  await page.goto('/bae/')
  await expect(page.locator('body')).toHaveCSS('background-image', 'none')
})

test('the map trades the sun for a crescent only on a deliberate theme change', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const toggle = page.getByRole('checkbox', { name: 'Toggle dark mode' })
  const sun = page.locator('.horizon .daylight')
  const moon = page.locator('.horizon .moon')
  const movingSky = () =>
    page.evaluate(() =>
      document
        .getAnimations()
        .some((a) => a instanceof CSSAnimation && a.animationName === 'set-disc'),
    )
  await expect(sun).toBeVisible()
  await expect(moon).toBeHidden()
  await toggle.press('Space')
  await expect(moon).toBeVisible()
  await expect(sun).toBeHidden()
  if (await page.evaluate(() => 'startViewTransition' in document)) {
    await expect.poll(movingSky).toBe(true)
    await page.mouse.wheel(0, 120)
    await expect.poll(movingSky, { timeout: 1500 }).toBe(false)
  }
  await page.reload()
  await expect(moon).toBeVisible()
  expect(await movingSky()).toBe(false)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await toggle.press('Space')
  await expect(sun).toBeVisible()
  await expect(moon).toBeHidden()
  expect(await movingSky()).toBe(false)
})
