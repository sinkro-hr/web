import { test, expect, Page } from '@playwright/test'

test.describe('Frontend', () => {
  let page: Page

  test.beforeAll(async ({ browser }, testInfo) => {
    const context = await browser.newContext()
    page = await context.newPage()
  })

  test('can load homepage', async ({ page }) => {
    await page.goto('http://localhost:3000')
    await expect(page).toHaveTitle(/Payload Website Template/)
    const heading = page.locator('h1').first()
    await expect(heading).toHaveText('Payload Website Template')
  })

  test('renders with the Sinkro theme', async ({ page }) => {
    await page.goto('http://localhost:3000')
    await expect(page.locator('html')).toHaveAttribute('lang', 'hr')
    await expect(page.locator('html')).toHaveAttribute('data-mantine-color-scheme', 'light')
    await expect(page.getByRole('img', { name: 'Sinkro' }).first()).toBeVisible()
    const blue = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--sinkro-color-blue').trim(),
    )
    expect(blue).toBe('#3597d3')
  })
})
