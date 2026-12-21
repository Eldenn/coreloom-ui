// What the code graph specs share: opening a story, finding the canvas and its nodes, and reading
// where the view is.
import type { Locator, Page } from '@playwright/test'

import { openStory } from './stories'

export const ID = 'components-data-display-code-graph--'
export const open = (page: Page, story: string) => openStory(page, `${ID}${story}`, 'dark')
export const graph = (page: Page) => page.getByRole('group', { name: 'Code graph' })
// A node's button is named "Label, kind, …".
export const node = (page: Page, label: string) =>
  graph(page).getByRole('button', {
    name: new RegExp(`^${label.replace(/[/.*+?^${}()|[\]\\]/g, '\\$&')},`),
  })

/** The canvas's pan and zoom, as React Flow writes them. */
export const viewOf = (page: Page) =>
  graph(page)
    .locator('.react-flow__viewport')
    .evaluate((el) => (el as HTMLElement).style.transform)

/** Where an element is drawn; fails when it isn't. */
export async function boxOf(target: Locator) {
  const box = await target.boundingBox()
  if (!box) throw new Error('Nothing is drawn there.')
  return box
}
