import { expect, test } from '@playwright/test'

import { openStory } from './stories'

test('settings layout: title={null} leaves the heading out, and a nav item shows its count', async ({
  page,
}) => {
  await openStory(page, 'blocks-settings--under-a-page-title', 'dark')
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(0)
  const nav = page.getByRole('navigation', { name: 'Settings sections' })
  await expect(nav.getByRole('button', { name: 'Rules 12' })).toBeVisible()
  await expect(nav.getByRole('button', { name: 'Tools 0' })).toBeVisible()
  await nav.getByRole('button', { name: 'Roles 3' }).click()
  await expect(nav.getByRole('button', { name: 'Roles 3' })).toHaveAttribute('aria-current', 'page')
})
