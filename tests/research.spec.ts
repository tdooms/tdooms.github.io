import { test, expect } from '@playwright/test'

test.describe('research pages', () => {
  test('paper cards and navigation follow publication order', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'Static link destinations are engine-independent')
    await page.goto('/')

    const links = await page
      .locator('#papers a.publication-card[href^="/research/"]')
      .evaluateAll((cards) => cards.map((card) => card.getAttribute('href')!))
    expect(links.length).toBeGreaterThan(1)

    for (const [i, href] of links.entries()) {
      const response = await page.goto(href)
      expect(response!.ok(), href).toBeTruthy()
      const previous = page.getByRole('link', { name: /^Previous/ })
      const next = page.getByRole('link', { name: /^Next/ })
      if (i > 0) await expect(previous).toHaveAttribute('href', links[i - 1]!)
      else await expect(previous).toHaveCount(0)
      if (i < links.length - 1) await expect(next).toHaveAttribute('href', links[i + 1]!)
      else await expect(next).toHaveCount(0)
    }
  })

  test('paper pages have title, authors, and content', async ({ page }) => {
    await page.goto('/research/bilinear')

    await expect(page.locator('h1')).toBeVisible()
    await expect(page.locator('h1 + p').first()).toBeVisible()
    await expect(page.locator('.prose')).toBeVisible()
  })

  test('resources render with correct links', async ({ page }) => {
    await page.goto('/research/bilinear')

    const paper = page.getByRole('link', { name: 'Paper', exact: true })
    await expect(paper).toBeVisible()
    await expect(paper).toHaveAttribute('href', /arxiv\.org|openreview/)
    await expect(paper).toHaveAttribute('target', '_blank')
  })

  test('local research pages collect companion resources', async ({ page }) => {
    await page.goto('/research/tokenized')
    const header = page.locator('main header')
    await expect(page.locator('nav[aria-label=Site] [aria-current]')).toHaveText('Papers')
    for (const [name, domain] of [
      ['Paper', 'openreview.net'],
      ['Blog', 'www.lesswrong.com'],
      ['Code', 'github.com'],
    ] as const) {
      const link = header.getByRole('link', { name, exact: true })
      await expect(link).toHaveAttribute('target', '_blank')
      expect(new URL((await link.getAttribute('href'))!).hostname).toBe(domain)
    }
    await page.goto('/research/evee')
    await expect(header.getByRole('link', { name: 'TIME' })).toHaveAttribute(
      'href',
      /^https:\/\/time\.com\//,
    )
    await page.goto('/research/similarity')
    await expect(header).toContainText('Workshop on Tractable Probabilistic Modeling')
    await expect(header).toContainText('Ward Gauderis')
    await expect(header.getByRole('link', { name: 'Paper' })).toHaveAttribute(
      'href',
      /w72bKopyg3\.pdf$/,
    )
    await expect(header.getByRole('link', { name: 'arXiv' })).toHaveAttribute(
      'href',
      'https://arxiv.org/abs/2605.15183',
    )
  })

  test('author equal-contribution tooltip shows on hover', async ({ page }) => {
    await page.goto('/research/bilinear')

    const star = page.locator('.tooltip sup').first()
    await expect(star).toBeVisible()
    await star.hover()
    await expect(page.getByRole('tooltip', { name: 'Equal contribution' })).toBeVisible()
  })
})
