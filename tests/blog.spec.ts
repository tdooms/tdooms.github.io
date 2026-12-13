import { test, expect } from '@playwright/test'

test.describe('blog', () => {
  test('blog cards render with titles and dates', async ({ page }) => {
    await page.goto('/#blog')
    // Each Blog card is an anchor wrapping an <h3> title and a <time> date —
    // match on that structure, not on a styling class (which the card markup
    // may change).
    const cards = page.locator('#blog a:has(h3):has(time)')
    expect(await cards.count()).toBeGreaterThan(0)
    await expect(cards.first().locator('h3')).toBeVisible()
    await expect(cards.first().locator('time')).toBeVisible()
  })

  test('the same posts switch covers and restore the saved art on article pages', async ({
    page,
  }) => {
    await page.goto('/#blog')
    const covers = page.locator('#blog img[data-light][data-dark]')
    const count = await page.locator('#blog a:has(h3)').count()
    await expect(covers).toHaveCount(count)
    for (const mode of ['light', 'dark']) {
      if (mode === 'dark') await page.locator('label[aria-label="Toggle dark mode"]').click()
      for (const cover of await covers.all()) {
        await cover.scrollIntoViewIfNeeded()
        const src = await cover.getAttribute('data-' + mode)
        await expect(cover).toHaveAttribute('src', src!)
        await cover.evaluate((image: HTMLImageElement) => image.decode())
      }
    }
    const local = page.locator('#blog a.publication-card[href^="/"]').first()
    const night = await local.locator('img').getAttribute('data-dark')
    const day = await local.locator('img').getAttribute('data-light')
    expect(night).not.toBe(day)
    await local.click()
    const art = page.locator('header img[data-dark]')
    await expect(art).toHaveAttribute('src', night!)
    await page.reload()
    await expect(art).toHaveAttribute('src', night!)
    await page.locator('label[aria-label="Toggle dark mode"]').click()
    await expect(art).toHaveAttribute('src', day!)
  })

  test('external blog posts open in new tab with a visible indicator', async ({ page }) => {
    await page.goto('/#blog')

    const externalLinks = page.locator('#blog a[target="_blank"]')
    const count = await externalLinks.count()
    expect(count).toBeGreaterThan(0)

    const first = externalLinks.first()
    await expect(first.locator('svg').first()).toBeVisible()
    await expect(first).toHaveAttribute('rel', /noopener/)
  })

  test('article navigation stays aligned with the writing and available while reading', async ({
    page,
  }) => {
    for (const width of [320, 1440]) {
      await page.setViewportSize({ width, height: 800 })
      await page.goto('/medicine')
      await page.evaluate(() => document.fonts.ready.then(() => true))
      const nav = page.getByRole('navigation', { name: 'Site' })
      await expect(nav.locator('[aria-current]')).toHaveText('Blog')
      for (const [name, hash] of Object.entries({
        Timeline: 'top',
        Blog: 'blog',
        Papers: 'papers',
        News: 'news',
      })) {
        await expect(nav.getByRole('link', { name, exact: true })).toHaveAttribute(
          'href',
          '/#' + hash,
        )
      }
      const menu = (await nav.boundingBox())!
      const toggle = (await page.locator('label[aria-label="Toggle dark mode"]').boundingBox())!
      const text = (await page.locator('article header').boundingBox())!
      expect(Math.abs(menu.x - text.x)).toBeLessThan(1)
      expect(Math.abs(toggle.x + toggle.width - text.x - text.width)).toBeLessThan(1)
      expect(menu.x + menu.width).toBeLessThan(toggle.x)
      const footer = page.getByRole('navigation', { name: 'More writing' })
      await footer.scrollIntoViewIfNeeded()
      await expect(footer.getByRole('link', { name: /Newer/ })).toHaveAttribute('href', '/tensors')
      await expect(footer.getByRole('link', { name: /Older/ })).toHaveAttribute(
        'href',
        '/questions',
      )
      await expect(nav).toBeInViewport({ ratio: 1 })
      await nav.getByRole('link', { name: 'Papers' }).click()
      await expect(page.locator('#papers h2')).toBeInViewport()
    }
  })

  test('post home icons return to the homepage blog section', async ({ page }) => {
    for (const width of [375, 1280]) {
      await page.setViewportSize({ width, height: 812 })
      for (const selector of ['.masthead', 'nav[aria-label="More writing"]']) {
        await page.goto('/#blog')
        const post = page
          .locator('#blog a.publication-card[href^="/"]:not([target="_blank"])')
          .first()
        const href = await post.getAttribute('href')
        await post.click()
        await page.waitForURL(`**${href}`)

        const home = page.locator(selector).getByRole('link', { name: 'Back to Blog', exact: true })
        await expect(home).toHaveAttribute('href', '/#blog')
        await expect(home).toHaveText('')
        await expect(home.locator('svg')).toBeVisible()
        await home.click()
        await expect(page).toHaveURL(/\/#blog$/)
        await expect(page.locator('#blog h2')).toBeInViewport()
      }
    }
  })
})
