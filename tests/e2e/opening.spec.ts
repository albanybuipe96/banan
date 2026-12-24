import { expect, test } from '@playwright/test'

test('the app opens, right to left, with its own fonts and nothing from the internet', async ({
  page,
}) => {
  const outside: string[] = []
  page.on('request', (request) => {
    if (!/^(http:\/\/localhost|data:)/.test(request.url())) outside.push(request.url())
  })
  await page.goto('/')
  await expect(page.locator('.app-name')).toHaveText('بَنان')
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
  const amiri = await page.evaluate(
    async () => (await document.fonts.load('20px Amiri', 'ب')).length,
  )
  expect(amiri).toBeGreaterThan(0)
  expect(outside).toEqual([])
})
