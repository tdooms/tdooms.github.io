import { test, expect } from './fixtures/atlas'

test('explanation cards open on hover, stay readable and preserve native activation', async ({
  page,
}) => {
  await page.goto('/bae/')
  const trigger = page.getByRole('button', { name: 'Qwen 3.5 0.8B', exact: true })
  const popup = page.locator('[popover]:popover-open')
  await trigger.hover()
  await expect(popup).toContainText('d_model')

  await popup.hover()
  // Wait beyond the close delay to catch a timer left running across the gap.
  await page.waitForTimeout(250)
  await expect(popup).toBeVisible()
  await page.mouse.move(0, 300)
  await expect(popup).toHaveCount(0)

  await trigger.hover()
  await expect(popup).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(popup).toHaveCount(0)

  await page.mouse.move(0, 300)
  await trigger.hover()
  await trigger.click()
  await page.mouse.move(0, 300)
  await page.waitForTimeout(250)
  await expect(popup).toBeVisible()
  await trigger.click()
  await expect(popup).toHaveCount(0)

  await page.mouse.move(0, 300)
  await trigger.focus()
  await trigger.press('Enter')
  await expect(popup).toBeVisible()
  await page.mouse.click(0, 300)
  await expect(popup).toHaveCount(0)
  await trigger.focus()
  await trigger.press('Space')
  await expect(popup).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(popup).toHaveCount(0)
})

test('3D hover resumes after switching panels', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 900 })
  await page.goto('/bae/?composite=1627')
  const plot = page.getByRole('region', { name: 'Composite plot' })
  const canvas = plot.locator('canvas')
  const tooltip = plot.getByRole('status')
  // The fixture's origin and the initial camera target are both [0, 0, 0].
  await canvas.hover()
  await expect(tooltip).toHaveText('origin')
  await page.mouse.move(0, 0)
  await expect(tooltip).toHaveCount(0)

  await page.getByRole('button', { name: 'Details', exact: true }).click()
  await page.getByRole('button', { name: 'Plot', exact: true }).click()
  await canvas.hover()
  await expect(tooltip).toHaveText('origin')
  await page.mouse.move(0, 0)
  await expect(tooltip).toHaveCount(0)
})

test('long examples stay on one line with the firing token visible', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 })
  const before = 'In the museum I noticed beautiful paintings and some'
  const after = 'zantine mosaics in the galleries along the eastern wall'
  await page.route('**/vocab.json', (route) =>
    route.fulfill({
      headers: { 'access-control-allow-origin': '*' },
      json: { 1: after, 2: ' by', 3: before },
    }),
  )
  await page.goto('/bae/?composite=1627')
  const example = page
    .getByRole('list', { name: 'Positive activations' })
    .locator('li [title]')
    .first()
  const full = before + ' by' + after
  await expect(example).toHaveAttribute('title', full)
  await expect(example).toHaveText(full)
  const mark = example.locator('mark')
  await expect(mark).toHaveText('by')
  await expect(mark).toBeInViewport({ ratio: 1 })
  const sides = example.locator(':scope > span')
  await expect(sides).toHaveCount(2)
  for (const side of await sides.all()) {
    await expect(side).toHaveCSS('text-overflow', 'ellipsis')
    expect(await side.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true)
  }
  expect(
    await example.evaluate(
      (el) =>
        el.clientHeight <= Math.ceil(parseFloat(getComputedStyle(el).lineHeight)) &&
        el.scrollWidth <= el.clientWidth,
    ),
  ).toBe(true)
})
