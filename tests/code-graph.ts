// What the code graph specs share: opening a story, finding the canvas and its nodes, and reading
// where the view is.
import { expect, type Locator, type Page, test } from '@playwright/test'

import { openStory } from './stories'

export const ID = 'components-data-display-code-graph--'
export const open = (page: Page, story: string) => openStory(page, `${ID}${story}`, 'dark')
export const graph = (page: Page) => page.getByRole('group', { name: 'Code graph' })
// A node's button is named "Label, kind, …".
export const node = (page: Page, label: string) =>
  graph(page).getByRole('button', {
    name: new RegExp(`^${label.replace(/[/.*+?^${}()|[\]\\]/g, '\\$&')},`),
  })

/**
 * How long (ms) a graph of 500 or 2,000 nodes may stay busy. Nearly all of it is ELK's layout in
 * the worker, which takes as long as the CPU it gets. Measured on the built Storybook, from the
 * page's network going idle to the graph dropping aria-busy:
 * - 2,000 nodes, Chromium: about 1.2 s unthrottled, 4.1 to 6.9 s with the CPU slowed fourfold
 *   (which is how CI runners behave) and 7.2 to 8.1 s slowed sixfold;
 * - 500 nodes, WebKit: done before the network is idle when alone, 2.7 to 3.4 s for four browsers
 *   on two cores, 5.7 to 6.7 s for four on one core.
 * The shared suites allow 5 s, too little for either on a busy runner; 30 s leaves more than three
 * times the slowest of those runs.
 */
const LARGE_GRAPH_SETTLE_MS = 30_000

/** Waits until the graph of the current state is laid out and drawn. */
export const laidOut = (page: Page) =>
  expect(page.locator('[data-slot=code-graph][aria-busy=true]')).toHaveCount(0, {
    timeout: LARGE_GRAPH_SETTLE_MS,
  })

/**
 * Opens a story whose graph is large, with the time its layout needs instead of `openStory`'s 5 s.
 * These stories show no date and load nothing remote: no clock to freeze, no request to stop.
 */
export async function openLarge(page: Page, story: string) {
  test.slow()
  await page.goto(
    `/iframe.html?id=${ID}${story}&viewMode=story&globals=theme:dark;a11y.manual:!true`,
  )
  await expect(page.locator('[data-slot=code-graph]')).toBeVisible()
  await laidOut(page)
}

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
