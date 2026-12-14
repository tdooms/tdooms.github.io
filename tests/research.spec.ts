import { test, expect } from '@playwright/test'

test.describe('research pages', () => {
  test('paper cards and navigation follow publication order', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'Static link destinations are engine-independent')
    await page.goto('/')

    const links = await page
      .locator('#papers a.publication-card[href^="/"]')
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
    await page.goto('/bilinear')

    await expect(page.locator('h1')).toBeVisible()
    await expect(page.locator('h1 + p').first()).toBeVisible()
    await expect(page.locator('.prose')).toBeVisible()
  })

  test('paper art follows the theme and the footer returns to Papers', async ({ page }) => {
    await page.goto('/bilinear-autoencoders')
    const cover = page.locator('article header img')
    const back = page.getByRole('link', { name: 'Back to papers' })
    await expect(back).toHaveAttribute('href', '/#papers')
    for (const theme of ['light', 'dark']) {
      if (theme === 'dark') await page.locator('label[aria-label="Toggle dark mode"]').click()
      await expect(cover).toHaveAttribute('src', (await cover.getAttribute('data-' + theme))!)
      await expect
        .poll(() =>
          cover.evaluate(
            (el: HTMLImageElement) =>
              el.complete && el.naturalWidth > 0 && el.currentSrc === el.src,
          ),
        )
        .toBe(true)
      await cover.evaluate((el: HTMLImageElement) => el.decode())
      await expect(back.locator(theme === 'dark' ? '.moon' : '.sun')).toBeVisible()
    }
    await back.click()
    await expect(page.locator('#papers h2')).toBeInViewport()
  })

  test('externally hosted papers and companion resources link directly to the source', async ({
    page,
  }) => {
    await page.goto('/#papers')
    const card = page.locator('#papers').getByRole('link', { name: /Mechanistic shaping/i })
    await expect(card).toHaveAttribute('href', 'https://arxiv.org/abs/2611.07071')
    await expect(card).toHaveAttribute('target', '_blank')
    await expect(card).toHaveAttribute('rel', /noopener/)
    for (const [id, label, href] of [
      [
        'bilinear-autoencoders',
        'Workshop paper',
        'https://openreview.net/attachment?id=ybJXIh4vcF&name=pdf',
      ],
      ['bilinear-autoencoders', 'Code', 'https://github.com/tdooms/manifolds'],
      ['bilinear', 'Workshop paper', 'https://arxiv.org/abs/2406.03947'],
      [
        'pathogenicity',
        'Blog',
        'https://www.goodfire.com/research/evee-explaining-genetic-variants',
      ],
    ] as const) {
      await page.goto('/' + id)
      await expect(page.getByRole('link', { name: label, exact: true }).last()).toHaveAttribute(
        'href',
        href,
      )
    }
  })

  test('long citations can be expanded on a small screen without copying', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 740 })
    await page.goto('/pathogenicity')
    const citation = page.locator('.citation')
    const details = citation.locator('summary')
    await expect(citation.getByRole('button', { name: 'Copy citation' })).toBeVisible()
    await expect(citation.getByRole('button')).toHaveText('Copy')
    await expect(citation.locator('pre')).toBeHidden()
    await details.press('Enter')
    await expect(citation.locator('pre')).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
    await details.click()
    await expect(citation.locator('pre')).toBeHidden()
  })

  test('resources render with correct links', async ({ page }) => {
    await page.goto('/bilinear')

    const paper = page.getByRole('link', { name: 'Paper', exact: true })
    await expect(paper).toBeVisible()
    await expect(paper).toHaveAttribute('href', /arxiv\.org|openreview/)
    await expect(paper).toHaveAttribute('target', '_blank')
  })

  test('local research pages collect companion resources', async ({ page }) => {
    await page.goto('/tokenized')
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
    await page.goto('/pathogenicity')
    await expect(header.getByRole('link', { name: 'TIME' })).toHaveAttribute(
      'href',
      /^https:\/\/time\.com\//,
    )
    await page.goto('/similarity')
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
    await page.goto('/bilinear')

    const star = page.locator('.tooltip sup').first()
    await expect(star).toBeVisible()
    await star.hover()
    await expect(page.getByRole('tooltip', { name: 'Equal contribution' })).toBeVisible()
  })
})

test('the bilinear autoencoder paper and poster still lead to their destinations', async ({
  page,
}) => {
  for (const [oldPath, newPath] of [
    ['/demos/manifolds', '/bae/'],
    ['/research/bae', '/bilinear-autoencoders/'],
  ] as const) {
    await page.goto(oldPath)
    await page.waitForURL((u) => u.pathname === newPath)
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      'https://tdooms.github.io' + newPath,
    )
  }
})
