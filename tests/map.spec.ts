import { readdirSync, readFileSync } from 'node:fs'
import { parseFrontmatter } from '@astrojs/markdown-remark'
import { islands } from '../src/islands'
import { test, expect } from '@playwright/test'

test('research map follows scrolling and keeps each topic directly reachable', async ({ page }) => {
  await page.goto('/')
  const blog = page.locator('#blog')
  const primer = blog.locator('a[href="https://www.goodfire.com/research/primer-steering"]')
  await expect(primer).toHaveAttribute(
    'title',
    'Designing therapeutic peptides with multi-property control',
  )
  await expect(primer.locator('h3')).toHaveText('Steering peptide generation')
  await expect(page.locator('.terrain')).toBeInViewport()
  await expect(page.locator('.profile h1')).toBeInViewport()
  const topics = page.locator('.journal section')
  const marks = page.locator('.island[aria-current="step"]')
  const boat = page.locator('.boat')
  const start = await boat.getAttribute('transform')
  await expect(marks).toHaveText('Spawn Point')
  await expect(page.locator('.island span')).toHaveText([
    'Spawn Point',
    'Foundry Bay',
    'Gradient Pass',
    'Bilinear Peaks',
    'Manifold Arch',
    'Helix Grove',
    'Cape Sentinel',
  ])
  await expect(topics.locator('h2')).toHaveText(
    await page.locator('.island span').allTextContents(),
  )
  await expect(topics.locator('h2 a, .place-name')).toHaveCount(0)
  await expect(page.locator('.journal .record svg')).toHaveCount(0)
  await expect(page.locator('main')).not.toContainText('Welcome to my new website')
  const snapshots = topics.first().getByRole('tooltip')
  await expect(snapshots).toBeHidden()
  const computer = topics.first().locator('[aria-describedby="tip-snapshots"]')
  await computer.focus()
  await expect(snapshots).toContainText('Gradually more locked in')
  await expect(snapshots.getByRole('img')).toHaveCount(2)
  await expect(snapshots).toBeInViewport({ ratio: 0.99 })
  await computer.blur()
  await expect(snapshots).toBeHidden()
  await expect(page.locator('#cpp .record[href^="https://github.com/tdooms/"]')).toHaveCount(2)
  await expect(page.locator('#cpp').getByRole('link', { name: /C compiler/ })).toHaveAttribute(
    'href',
    'https://github.com/tdooms/o4-compiler',
  )
  await expect(page.locator('#cpp').getByRole('link', { name: /INI parser/ })).toHaveAttribute(
    'href',
    'https://github.com/tdooms/ini-parser',
  )
  await page.getByRole('link', { name: 'Foundry Bay — Tinkering' }).click()
  await expect(marks).toHaveText('Foundry Bay')
  await expect(boat).not.toHaveAttribute('transform', start!)
  await expect(page.getByRole('button', { name: 'Full map' })).toHaveCount(0)
  const map = page.locator('.sea')
  await expect(map.getByRole('link')).toHaveCount(await topics.count())
  await map.getByRole('link', { name: 'Helix Grove — Life sciences', exact: true }).click()
  await expect(page).toHaveURL(/#life-sciences$/)
  await expect(marks).toHaveText('Helix Grove')
  await expect(
    page.locator('#life-sciences').getByRole('link', { name: /Pathogenicity prediction/ }),
  ).toHaveAttribute('href', '/pathogenicity')
  await expect(
    page.locator('#life-sciences').getByRole('link', { name: /Steering peptide generation/ }),
  ).toHaveAttribute('href', 'https://www.goodfire.com/research/primer-steering')
  await page.reload()
  await expect(marks).toHaveText('Helix Grove')
  await page.goBack()
  await expect(marks).toHaveText('Foundry Bay')
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
  await expect(marks).toHaveText('Cape Sentinel')
  await expect(page.getByRole('link', { name: 'Back to top' })).toHaveCount(0)
  const ending = page.locator('.journal footer')
  await expect(ending.getByRole('heading', { name: 'The future' })).toBeInViewport()
  await expect(ending.locator('p')).toHaveText('Solve alignment.')
})

test('the final islands remain reachable when the whole ending fits on screen', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.setViewportSize({ width: 3840, height: 2160 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#safety')
  const active = page.locator('.island[aria-current]')
  await expect(active).toHaveText('Cape Sentinel')
  await page.evaluate(() => window.scrollBy(0, -1))
  await expect(active).toHaveText('Cape Sentinel')
  for (const [id, title] of [
    ['life-sciences', 'Helix Grove'],
    ['safety', 'Cape Sentinel'],
  ] as const) {
    await page.locator('.island[href="#' + id + '"]').click()
    await expect(active).toHaveText(title)
    await expect(page.locator('#' + id + ' h2')).toBeInViewport()
  }
  expect(errors).toEqual([])
})

test('skip to content bypasses navigation without closing an archive', async ({
  page,
  browserName,
}) => {
  const tab = browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab'
  for (const id of ['main-content', 'blog', 'papers', 'news']) {
    await page.goto(id === 'main-content' ? '/' : '/#' + id)
    const skip = page.getByRole('link', { name: 'Skip to content' })
    await expect(skip).toHaveAttribute('href', '#' + id)
    await skip.focus()
    await page.keyboard.press('Enter')
    const content = page.locator('#' + id)
    await expect(content).toBeFocused()
    await page.keyboard.press(tab)
    await expect(content.locator('a').first()).toBeFocused()
  }
})

test('the sticky map leaves the profile and its links visible after a keyboard skip', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 667 })
  await page.goto('/')
  await page.getByRole('link', { name: 'Skip to content' }).press('Enter')
  await expect(page.locator('.reading')).toBeFocused()
  const map = await page.locator('.sidecar').boundingBox()
  const bottom = map!.y + map!.height
  expect((await page.locator('.profile').boundingBox())!.y).toBeGreaterThanOrEqual(bottom)
  const goodfire = page.locator('.biography a')
  await goodfire.evaluate((link) => link.scrollIntoView({ block: 'start' }))
  expect((await goodfire.boundingBox())!.y).toBeGreaterThanOrEqual(bottom)
})

test('the future stays close to the last post on tall screens', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#safety')
  await expect(page.locator('.island[aria-current]')).toHaveText('Cape Sentinel')
  const ending = page.locator('.journal footer')
  await expect(ending.locator('p')).toBeInViewport()
  const last = await page.locator('#safety li:last-child').boundingBox()
  const star = await ending.boundingBox()
  expect(star!.y - last!.y - last!.height).toBeLessThanOrEqual(24)
})

test('clicks ease the page and boat together, and manual input takes over', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/#cpp')
  const ship = page.locator('.boat')
  // Scroll offsets can round by a pixel when following a fragment.
  const distanceFrom = (x: number, y: number) =>
    ship.evaluate(
      (el, [x, y]: [number, number]) => {
        const { e, f } = (el as SVGGElement).transform.baseVal.getItem(0).matrix
        return Math.hypot(e - x, f - y)
      },
      [x, y] as [number, number],
    )
  await expect.poll(() => distanceFrom(735, 502)).toBeLessThan(2)
  const initial = await page.evaluate(() => scrollY)
  await page.locator('.island[href="#safety"]').click()
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(initial + 40)
  expect(await distanceFrom(735, 502)).toBeGreaterThan(3)
  expect(await distanceFrom(654, 1532)).toBeGreaterThan(100)
  const during = await page.evaluate(() => scrollY)
  expect(during).toBeGreaterThan(initial)
  expect(during).toBeLessThan(
    await page.locator('#geometry').evaluate((el) => el.getBoundingClientRect().top + scrollY),
  )
  await page.keyboard.press('Escape')
  const stopped = await page.evaluate(() => scrollY)
  await page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
  )
  expect(await page.evaluate(() => scrollY)).toBe(stopped)
  await page.locator('.island[href="#learning"]').click()
  await expect.poll(() => distanceFrom(471, 766)).toBeLessThan(2)
  const distance = await page
    .locator('#learning')
    .evaluate(
      (el) => el.getBoundingClientRect().top - parseFloat(getComputedStyle(el).scrollMarginTop),
    )
  expect(Math.abs(distance)).toBeLessThan(2)
})

test('the sky and near bank reach the window edges as the desktop map narrows', async ({
  page,
}) => {
  await page.goto('/')
  for (const width of [1600, 1400, 1200]) {
    await page.setViewportSize({ width, height: 900 })
    const edges = await page.locator('.terrain').evaluate((chart) => {
      const sky = getComputedStyle(chart, '::before')
      const bank = chart.querySelector('.foreground > g')!
      return {
        top: chart.getBoundingClientRect().top + parseFloat(sky.top),
        bottom: innerHeight - bank.getBoundingClientRect().bottom,
      }
    })
    expect(Math.abs(edges.top)).toBeLessThan(1)
    expect(Math.abs(edges.bottom)).toBeLessThan(1)
    await expect(page.locator('.island').first()).toBeInViewport({ ratio: 0.99 })
    await expect(page.locator('.island').last()).toBeInViewport({ ratio: 0.99 })
  }
})

test('phone map, keyboard navigation and reduced motion', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/map/')
  const terrain = page.locator('.terrain')
  const current = page.locator('.island[aria-current]')
  const colorFilter = (id: string) =>
    page
      .locator('.island[href="#' + id + '"]')
      .evaluate((el) => getComputedStyle(el, '::before').filter)
  await expect(current).toHaveText('Spawn Point')
  expect(await colorFilter('gaming')).toBe('none')
  expect(await colorFilter('cpp')).toContain('saturate')
  const initial = (await terrain.boundingBox())!
  const initialTransform = await terrain.evaluate((el) => el.style.transform)
  await page.evaluate(() => scrollBy(0, 60))
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0)
  expect(await terrain.evaluate((el) => el.style.transform)).toBe(initialTransform)
  const after = (await terrain.boundingBox())!
  for (const key of ['x', 'y', 'width', 'height'] as const)
    expect(after[key]).toBeCloseTo(initial[key], 3)
  await page.getByRole('link', { name: 'Manifold Arch — Geometry' }).press('Enter')
  await expect(current).toHaveText('Manifold Arch')
  await expect(page.locator('#geometry')).toBeFocused()
  expect(await colorFilter('cpp')).toBe('none')
  expect(await colorFilter('geometry')).toBe('none')
  expect(await colorFilter('safety')).toContain('saturate')
  await page.getByLabel('Toggle dark mode').first().click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(current).toHaveText('Manifold Arch')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360)
})

test('the timeline stays chronological and the map follows the writing', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 780 })
  await page.goto('/map/')
  // Primer was published after the safety posts, as a follow-up to the
  // earlier life-sciences work. Keep it in its original research chapter.
  const primer = page.locator('#life-sciences .record[href*="primer-steering"]')
  await expect(primer).toHaveText(/Steering peptide generation/)
  await expect(primer.locator('time')).toHaveAttribute('datetime', '2026-12-10')
  await expect(primer).toHaveAttribute('href', 'https://www.goodfire.com/research/primer-steering')
  await expect(page.locator('#life-sciences p')).toContainText(
    'I joined Goodfire and started applying interpretability to the life sciences.',
  )
  await expect(page.locator('#life-sciences p a[href*="primer"]')).toHaveCount(0)
  await expect(page.locator('.journal .updates')).toHaveCount(0)
  await expect(page.locator('.journal section > p')).toHaveCount(7)
  await expect(page.locator('.journal')).not.toContainText(/\bwe\b/i)
  await expect(page.locator('#geometry .record[href="/bilinear-autoencoders"] .detail')).toHaveText(
    "NeurIPS'25 workshop",
  )
  // Research topics overlap, so verify both topic order and the dates in each list.
  const records = page.locator('.journal li:first-child .record')
  for (const list of await page.locator('.journal ul').all()) {
    const dates = await list
      .locator('time')
      .evaluateAll((times) => times.map((time) => time.getAttribute('datetime')))
    expect(dates).toEqual([...dates].sort())
  }
  const dates = await records
    .locator('time')
    .evaluateAll((times) => times.map((t) => t.getAttribute('datetime')))
  expect(dates).toEqual([...dates].sort())
  const map = page.locator('.sea')
  const start = await map.boundingBox()
  const questions = page.locator('#learning').getByRole('link', { name: /Deep learning questions/ })
  await questions.evaluate((el) => el.scrollIntoView({ block: 'center' }))
  await expect(page.locator('.island[aria-current]')).toHaveText('Gradient Pass')
  await expect(questions).toBeInViewport()
  expect((await map.boundingBox())!.y).toBeCloseTo(start!.y, 0)
  await expect(questions).toHaveAttribute('href', '/questions')
  await expect(page.locator('#weights .record[href="/bilinear"]')).toHaveCount(1)
  const paired = page.locator('#learning li').filter({ hasText: 'Tokenized autoencoders' })
  await expect(paired.locator('.record-title')).toHaveCount(1)
  await expect(paired.locator('img')).toHaveCount(1)
  await expect(paired.getByRole('link')).toHaveCount(1)
  await expect(paired.getByRole('link')).toHaveAttribute('href', '/tokenized')
  // The image, date and title are all part of the same clickable row.
  for (const selector of ['time', '.record-title', 'img']) {
    const node = paired.locator(selector)
    await node.evaluate((el) => el.scrollIntoView({ block: 'center' }))
    await expect
      .poll(() =>
        node.evaluate((el) => {
          const r = el.getBoundingClientRect()
          return document
            .elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)
            ?.closest('a')
            ?.getAttribute('href')
        }),
      )
      .toBe('/tokenized')
  }
  await expect(page.locator('#blog a[href="/tokenized"]')).toHaveCount(1)
  await expect(page.locator('#weights a[href="/similarity"] .detail')).toHaveText("UAI'26 workshop")
  for (const section of ['#life-sciences', '#papers']) {
    const row = page.locator(section + ' a[href="/pathogenicity"]')
    await expect(row).toContainText('In TIME')
    await expect(row.locator('a')).toHaveCount(0)
  }
  await expect(page.locator('#geometry a[href="/bae"]')).toHaveCount(1)
  await expect(page.locator('#safety a[href*="kimi"]')).toHaveAttribute('target', '_blank')
})

test('every publication appears once on its island and in the right archives', async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== 'chromium', 'Static content is the same in every engine')
  await page.goto('/')
  let count = 0
  for (const folder of ['blogs', 'papers']) {
    const dir = 'src/content/' + folder
    for (const file of readdirSync(dir).filter(
      (name) => !name.startsWith('_') && name.endsWith('.mdx'),
    )) {
      const { frontmatter: data } = parseFrontmatter(readFileSync(dir + '/' + file, 'utf8'))
      const href = data.external ?? '/' + (data.path ?? file.slice(0, -4))
      const link = 'a.record[href=' + JSON.stringify(href) + ']'
      const row = page.locator('.journal #' + data.island + ' ' + link)
      await expect(row.locator('.record-title'), file).toHaveText(data.title)
      await expect(row.locator('img')).toHaveCount(data.featured ? 1 : 0)
      if (data.featured) await expect(row.locator('.record-subtitle')).toHaveText(data.subtitle)
      for (const archive of ['blog', 'papers']) {
        const card = page.locator('#' + archive + ' ' + link)
        const included =
          archive === 'blog' ? folder === 'blogs' || !!data.posted : folder === 'papers'
        await expect(card, file).toHaveCount(Number(included))
        if (included) await expect(card.locator('.record-subtitle')).toHaveText(data.subtitle)
      }
      count++
    }
  }
  const projects = Object.values(islands).reduce(
    (total, section) => total + ('projects' in section ? section.projects.length : 0),
    0,
  )
  await expect(page.locator('.journal .record')).toHaveCount(count + projects)
})

test('timeline has two sizes and only headline works use covers', async ({ page }) => {
  await page.goto('/')
  const journal = page.locator('.journal')
  await expect(journal.locator('a[href="/pathogenicity"] img[data-light][data-dark]')).toHaveCount(
    1,
  )
  const headlines = journal.locator('.headline')
  await expect(headlines.locator('.record-subtitle')).toHaveCount(await headlines.count())
  await expect(journal.locator('li:not(.headline) .record-subtitle')).toHaveCount(0)
  const dash = journal.locator('a[href="/bazinga"]')
  await expect(dash.locator('.record-title')).toHaveText('Bazinga emdash')
  await expect(dash.locator('img,svg')).toHaveCount(0)
  await expect(journal.locator('li:not(.headline) img')).toHaveCount(0)
  await expect(page.locator('#blog a[href="/bazinga"] img')).toHaveCount(1)
  for (const width of [320, 390, 800, 1536, 1920]) {
    await page.setViewportSize({ width, height: 850 })
    const sizes = await journal.locator('.record').evaluateAll(async (rows) => {
      await document.fonts.ready
      return rows.map((row) => {
        const featured = row.parentElement!.classList.contains('headline')
        const art = row.querySelectorAll('img')
        const title = row.querySelector('.record-title')!
        const subtitle = row.querySelector('.record-subtitle')
        if (featured && subtitle) {
          const lines =
            subtitle.getBoundingClientRect().height /
            parseFloat(getComputedStyle(subtitle).lineHeight)
          if (Math.round(lines) < 1 || Math.round(lines) > 2)
            throw Error('Expected one or two subtitle lines for ' + title.textContent)
        }
        if (art.length !== Number(featured))
          throw Error('Unexpected cover count for ' + title.textContent)
        return [
          Math.round(art[0]?.getBoundingClientRect().width ?? 0),
          getComputedStyle(title).fontSize,
          Math.round(row.getBoundingClientRect().height),
        ]
      })
    })
    for (const i of [0, 1, 2])
      expect(
        new Set(sizes.map((r) => r[i])).size,
        `Timeline at ${width}px: ${JSON.stringify(sizes)}`,
      ).toBe(2)
  }
})

test('island details follow nearby sections and stay still with reduced motion', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const sea = page.locator('.terrain')
  const birds = sea.locator('.flock')
  const falls = sea.locator('.spray')
  const kingfisher = sea.locator('.kingfisher')
  const rings = sea.locator('.rings')
  const startFlight = await kingfisher.getAttribute('transform')
  const leaves = sea.locator('.leaves')
  const start = await birds.getAttribute('transform')
  const visit = async (name: string) => {
    await page
      .locator('.journal #' + name)
      .evaluate((section) => section.scrollIntoView({ behavior: 'instant' }))
  }
  await visit('learning')
  await expect(birds).not.toHaveAttribute('transform', start!)
  await expect
    .poll(async () => Number(await falls.getAttribute('stroke-dashoffset')))
    .toBeLessThan(-60)
  await visit('geometry')
  await expect(kingfisher).not.toHaveAttribute('transform', startFlight!)
  // Sample every frame so a slow runner can't skip the entire ripple between polls.
  await page.waitForFunction(
    () => Number(document.querySelector('.rings')?.getAttribute('opacity')) > 0.4,
    undefined,
    { timeout: 5000 },
  )
  await visit('life-sciences')
  await expect(leaves).toHaveAttribute('opacity', '1')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(leaves).toHaveAttribute('opacity', '0')
  await expect(birds).toHaveAttribute('transform', start!)
  await expect(falls).toHaveAttribute('stroke-dashoffset', '0')
  await expect(kingfisher).toHaveAttribute('transform', startFlight!)
  await visit('geometry')
  await expect(sea.locator('[aria-current]')).toHaveText('Manifold Arch')
  await expect(kingfisher).toHaveAttribute('transform', startFlight!)
  await expect(rings).toHaveAttribute('opacity', '0')
})

test('the full map stays still on the left as the boat and lift move', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 860 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/map/')
  const frame = () =>
    page.locator('.terrain').evaluate((el) => {
      const { width, height, left, top } = el.getBoundingClientRect()
      // WebKit computes transformed heights by subtracting two floats.
      // Sticky elements can lose a fraction of a pixel at the document boundary.
      return [width.toFixed(3), height.toFixed(3), left.toFixed(3), Math.round(top) + 0]
    })
  const initial = await frame()
  const spokes = page.locator('.spokes')
  const beacon = page.locator('.beacon')
  const wheelStart = await spokes.getAttribute('transform')
  const lightStart = await beacon.getAttribute('transform')
  const cabin = page.locator('.gondola')
  const start = await cabin.getAttribute('transform')
  const stations = await page
    .locator('.cable use')
    .evaluateAll((nodes) => nodes.map((el) => el.getBoundingClientRect().width))
  expect(stations).toHaveLength(2)
  const car = (await cabin.boundingBox())!
  expect(car.width).toBeGreaterThan(0)
  expect(car.width).toBeLessThan(Math.min(...stations))
  await page.evaluate(() => window.scrollBy(0, document.querySelector('#gaming')!.clientHeight / 2))
  await expect.poll(frame).toEqual(initial)
  await expect(page.locator('.voyage header')).toHaveCSS('width', '1440px')
  expect((await page.locator('.voyage header').boundingBox())!.y).toBe(0)
  await page.getByRole('link', { name: 'Bilinear Peaks — Weights' }).click()
  await expect(spokes).not.toHaveAttribute('transform', wheelStart!)
  await expect(cabin).not.toHaveAttribute('transform', start!)
  await expect.poll(frame).toEqual(initial)
  const sea = page.locator('.terrain')
  const bounds = (await sea.boundingBox())!
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(
    (await page.locator('.journal').boundingBox())!.x,
  )
  expect(bounds.y + bounds.height).toBeLessThanOrEqual(860)
  const ship = page.locator('.boat')
  const offshore = await ship.getAttribute('transform')
  await page.evaluate(() =>
    window.scrollBy(0, document.querySelector('#weights')!.clientHeight / 2),
  )
  await expect(ship).not.toHaveAttribute('transform', offshore!)
  expect(await frame()).toEqual(initial)
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await expect(page.locator('.island[aria-current]')).toHaveText('Cape Sentinel')
  await expect(beacon).not.toHaveAttribute('transform', lightStart!)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.locator('.mill')).toBeVisible()
  await expect(spokes).toHaveAttribute('transform', 'rotate(0)')
  await expect(beacon).toHaveAttribute('transform', lightStart!)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(spokes).not.toHaveAttribute('transform', 'rotate(0)')
  await expect(beacon).not.toHaveAttribute('transform', lightStart!)
  expect(await frame()).toEqual(initial)
  for (const width of [320, 390, 405, 568, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: width === 568 ? 320 : 825 })
    await page.locator('#safety').evaluate((section) => section.scrollIntoView())
    const wake = page.locator('.boat .wake')
    await expect(wake).toBeInViewport()
    await expect
      .poll(async () => {
        const map = (await sea.boundingBox())!
        const boat = (await ship.boundingBox())!
        return boat.y + boat.height <= map.y + map.height + 0.5
      })
      .toBe(true)
    const wraps = await page
      .locator('.record-title, .journal h2')
      .evaluateAll((items) =>
        items
          .filter(
            (el) =>
              el.clientHeight -
                parseFloat(getComputedStyle(el).paddingTop) -
                parseFloat(getComputedStyle(el).paddingBottom) >
              parseFloat(getComputedStyle(el).lineHeight) * 1.6,
          )
          .map((el) => el.textContent),
      )
    expect(wraps, `Title wrapping at ${width}px`).toEqual([])
  }
})

test('news keeps the first release separate from acceptance and groups summer mentoring', async ({
  page,
}) => {
  await page.goto('/#news')
  const news = page.locator('#news')
  const summer = news.locator('li').filter({ hasText: 'Pivotal' })
  await expect(summer).toHaveCount(1)
  await expect(summer).toContainText('MARS')
  await expect(summer.locator('time')).toHaveAttribute('datetime', /^2026-07/)
  await expect(news.locator('li').filter({ hasText: 'MARS' })).toHaveCount(2)
  const challenge = news.getByRole('link', { name: /Cyber Security Challenge/ })
  await expect(challenge).toHaveCount(1)
  await expect(page.locator('#cpp')).not.toContainText('Cyber Security Challenge')
  const acceptance = news.locator('a[href="/trifecta"]')
  await expect(acceptance).toContainText('TMLR')
  await expect(acceptance.locator('time')).toHaveAttribute('datetime', /^2024-10/)
  await expect(page.locator('#learning a[href="/trifecta"] time')).toHaveAttribute(
    'datetime',
    /^2023-11/,
  )
})

test('every publication and update has an island and a newest-first index', async ({ page }) => {
  await page.goto('/')
  for (const collection of ['blog', 'papers', 'news']) {
    await page.locator('.collections [href="#' + collection + '"]').click()
    const list = page.locator('#' + collection)
    await expect(list.locator('h2')).toBeInViewport()
    await expect(page.locator('.journal')).toBeHidden()
    await expect(page.locator('.terrain')).toBeInViewport()
    const rows = list.locator('[data-stop]')
    expect(await rows.count()).toBe(await list.locator('h3').count())
    expect(await rows.count()).toBeGreaterThan(0)
    for (const row of await rows.all()) {
      const stop = page.locator('.journal #' + (await row.getAttribute('data-stop')))
      if (collection === 'news') {
        const href = await row.locator('a').getAttribute('href')
        const archiveOnly = await row.evaluate((el) => el.hasAttribute('data-archive-only'))
        await expect(stop).toHaveCount(1)
        await expect(stop.locator('a[href="' + href + '"]').first()).toHaveCount(
          archiveOnly ? 0 : 1,
        )
      } else
        await expect(
          stop.locator('li a[href="' + (await row.locator('a').getAttribute('href')) + '"]'),
        ).toHaveCount(1)
    }
    if (collection !== 'news') {
      await expect(rows.locator('img[data-light][data-dark]')).toHaveCount(await rows.count())
      await expect(rows.locator('.record-subtitle')).toHaveCount(await rows.count())
    }
    for (const row of await rows.all()) {
      await expect(row.locator('.record')).toHaveCSS('border-top-width', '0px')
    }
    const dates = await rows
      .locator('time')
      .evaluateAll((times) => times.map((t) => t.getAttribute('datetime')))
    expect(dates).toEqual([...dates].sort().reverse())
  }
  await page.locator('.island[href="#weights"]').click()
  await expect(page.locator('#weights h2')).toBeInViewport()
  await expect(page.locator('.island[aria-current]')).toHaveText('Bilinear Peaks')
  await page.goBack()
  await expect(page.locator('#news h2')).toBeInViewport()
  await page.getByRole('link', { name: 'Timeline', exact: true }).click()
  await expect(page.locator('.profile')).toBeInViewport()
  await page.goto('/map/#life-sciences')
  await expect(page.locator('#life-sciences h2')).toBeInViewport()
  await expect(page.locator('.island[aria-current]')).toHaveText('Helix Grove')
})

test('indexes leave the boat and scenery at rest until the timeline resumes', async ({
  page,
  browserName,
}) => {
  const tab = browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab'
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  // Keep the short News archive scrollable so the hover test triggers a scroll event.
  await page.setViewportSize({ width: 1280, height: 540 })
  await page.goto('/#weights')
  const boat = page.locator('.boat')
  const active = page.locator('.island[aria-current]')
  const preview = page.locator('.island[data-preview]')
  const scene = () =>
    page
      .locator('.boat, .gondola, .beacon, .spokes, .kingfisher')
      .evaluateAll((parts) => parts.map((part) => part.getAttribute('transform')))
  await expect(active).toHaveText('Bilinear Peaks')
  await expect(boat).toHaveAttribute('transform', /^translate\(72[78]/)
  const still = await scene()
  for (const id of ['blog', 'papers', 'news']) {
    await page.locator('.collections [href="#' + id + '"]').click()
    const archive = page.locator('#' + id)
    await expect(archive).toBeVisible()
    await expect(active).toHaveCount(0)
    await expect(page.locator('.wake')).toHaveCSS('opacity', '0')
    const row = archive.locator('[data-stop]').first()
    const stop = await row.getAttribute('data-stop')
    await row.hover()
    await expect(preview).toHaveAttribute('href', '#' + stop)
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight))
    await expect(archive.locator('[data-stop]').last()).toBeInViewport()
    await expect(preview).toHaveCount(0)
    await expect(active).toHaveCount(0)
    expect(await scene()).toEqual(still)
    await archive.focus()
    await page.keyboard.press(tab)
    await expect(row.locator('a')).toBeFocused()
    await expect(preview).toHaveAttribute('href', '#' + stop)
    expect(await scene()).toEqual(still)
  }
  await page.locator('.island[href="#cpp"]').click()
  await expect(active).toHaveText('Foundry Bay')
  await expect(preview).toHaveCount(0)
  await expect(page.locator('.wake')).toHaveCSS('opacity', '1')
  expect(await scene()).not.toEqual(still)
})

test('opening an index directly starts at the harbour on mobile', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/#papers')
  const boat = page.locator('.boat')
  await expect(boat).toHaveAttribute('transform', 'translate(594 386)')
  await page.locator('#papers li').last().scrollIntoViewIfNeeded()
  await expect(page.locator('.sea .boat')).toHaveAttribute('transform', 'translate(594 386)')
  await expect(page.locator('.island[aria-current]')).toHaveCount(0)
  await page.getByRole('link', { name: 'Timeline', exact: true }).click()
  await expect(page.locator('.island[aria-current]')).toHaveText('Spawn Point')
  await expect(page.locator('.profile h1')).toBeInViewport()
  await page.locator('#learning').evaluate((el) => el.scrollIntoView())
  await expect(page.locator('.island[aria-current]')).toHaveText('Gradient Pass')
  await expect(boat).not.toHaveAttribute('transform', 'translate(594 386)')
})

test('Back and Forward remember each visit to an archive', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 })
  await page.goto('/')
  const nav = page.getByRole('navigation', { name: 'Site' })
  const current = nav.locator('[aria-current]')
  await expect(current).toHaveText('Timeline')
  await nav.getByText('Papers').click()
  await expect(current).toHaveText('Papers')
  await expect(page).toHaveTitle('Papers — Thomas Dooms')
  const y = () => page.evaluate(() => scrollY)
  // WebKit can apply the fragment's own scroll a paint after hashchange.
  const read = async (offset: number) => {
    await page.evaluate(async (top) => {
      await new Promise<void>((done) =>
        requestAnimationFrame(() => requestAnimationFrame(() => done())),
      )
      scrollTo(0, top)
    }, offset)
    await expect.poll(y).toBe(offset)
  }
  await read(480)
  await nav.getByText('Blog').click()
  await expect(current).toHaveText('Blog')
  await read(215)
  await nav.getByText('Papers').click()
  await expect.poll(y).toBe(0)
  await page.goBack()
  await expect(current).toHaveText('Blog')
  await expect.poll(y).toBe(215)
  await page.goBack()
  await expect(current).toHaveText('Papers')
  await expect.poll(y).toBe(480)
  await page.goForward()
  await expect.poll(y).toBe(215)
  await nav.getByText('Timeline').click()
  await expect(page).toHaveTitle('Thomas Dooms')
  await expect(current).toHaveText('Timeline')
})
