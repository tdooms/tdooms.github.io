import { test, expect } from '@playwright/test'

test.describe('homepage', () => {
  test('profile card renders', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('h1', { hasText: 'Thomas Dooms' })).toBeVisible()
    await expect(page.locator('.biography')).toContainText(/interpretability/i)
    await expect(page.locator('#learning p')).toContainText('PhD')
  })

  test('social links have correct targets', async ({ page }) => {
    await page.goto('/')
    const github = page.locator('a[href="https://github.com/tdooms"]')
    await expect(github).toBeVisible()
    const scholar = page.getByRole('link', { name: 'Google Scholar' })
    for (const section of ['.contacts', '#papers']) {
      if (section === '#papers')
        await page.getByRole('link', { name: 'Papers', exact: true }).click()
      const link = page.locator(section).locator(scholar)
      await expect(link).toBeVisible()
      await expect(link).toHaveAttribute(
        'href',
        'https://scholar.google.com/citations?user=PPakd2AAAAAJ&hl=en',
      )
      await expect(link).toHaveAttribute('target', '_blank')
      await expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    }
  })

  test('news section renders entries', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('link', { name: 'News', exact: true }).click()
    // News.astro renders each entry's title in an <h3>. Scope to the News
    // section heading's parent so we don't pick up titles elsewhere.
    const newsSection = page.locator('section', { has: page.locator('h2', { hasText: 'News' }) })
    await expect(newsSection).toBeVisible()
    const entries = newsSection.locator('h3')
    expect(await entries.count()).toBeGreaterThan(0)
  })
})
