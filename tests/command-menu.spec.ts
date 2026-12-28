// The ⌘K palette with `onSearch`: what a person does with the keyboard, and what a screen reader hears.
// Runs on the built Storybook.
import { expect, type Page, test } from '@playwright/test'

import { openStory } from './stories'

async function openPalette(page: Page) {
  await openStory(page, 'blocks-docs--search-as-you-type', 'dark')
  await page.getByRole('button', { name: 'Search…' }).click()
  const palette = page.getByRole('dialog')
  return { palette, input: palette.getByRole('combobox'), options: palette.getByRole('option') }
}

test('a closed palette leaves nothing on the page', async ({ page }) => {
  await openStory(page, 'blocks-docs--search-as-you-type', 'dark')
  const title = page.getByRole('heading', { name: 'Search…' })
  await expect(title).toHaveCount(0)
  await page.getByRole('button', { name: 'Search…' }).click()
  await expect(page.getByRole('dialog', { name: 'Search…' })).toBeVisible()
  await expect(title).toHaveCount(1)
  await page.keyboard.press('Escape')
  await expect(title).toHaveCount(0)
})

test.describe('Command menu · onSearch', () => {
  test('puts what the app found before the groups that match', async ({ page }) => {
    const { palette, input, options } = await openPalette(page)
    await expect(options.first()).toHaveText('Button group')
    // "in" is in "Installation" and "Theming" too.
    await input.fill('sign in')
    await expect(palette.getByRole('status')).toHaveText('Searching…')
    await expect(options.first()).toHaveText('CREW-12 Sign in with GitHub')
    await expect(palette.getByRole('status')).toHaveText('1 result found')
    await input.fill('')
    await expect(options.first()).toHaveText('Button group')
    await expect(palette.getByText('CREW-12')).toHaveCount(0)
  })

  test('never offers the results of another query', async ({ page }) => {
    const { palette, input, options } = await openPalette(page)
    await input.fill('crew-1')
    await expect(options).toHaveText(['CREW-12 Sign in with GitHub', 'CREW-13 Sign out everywhere'])
    await input.press('End')
    await input.pressSequentially('3')
    // Gone at once: Enter must not open the first one.
    expect(await options.count()).toBe(0)
    await expect(options).toHaveText(['CREW-13 Sign out everywhere'])
    await expect(options.first()).toHaveAttribute('aria-selected', 'true')
    await input.press('Enter')
    await expect(palette).toHaveCount(0)
  })

  test('says when there is nothing, and when the search failed', async ({ page }) => {
    const { palette, input } = await openPalette(page)
    await input.fill('zzz')
    await expect(palette.getByText('No results found.')).toBeVisible()
    await input.fill('offline')
    await expect(palette.getByText('The search didn’t work. Try again.')).toBeVisible()
    await expect(palette.getByText('No results found.')).toHaveCount(0)
    await input.fill('history')
    await expect(palette.getByRole('option')).toHaveText(['CREW-21 Keep the history of a task'])
  })
})
