// Code graph: one tab stop and arrow keys between nodes, selecting and opening, groups expanded
// and collapsed from the keyboard, search, kind filters, focus and path, the list view, and the
// main thread staying free while a 2,000-node graph is laid out in the worker. Runs on the built
// Storybook, in the dark theme.
import { expect, type Page, test } from '@playwright/test'

import { openStory } from './stories'

/**
 * The longest task (ms) the main thread may run while ELK lays out the 2,000-node story in its
 * worker. Above 100 ms a click or a key press feels late; posting the graph to the worker and
 * reading the answer back must stay well under it.
 */
const LAYOUT_LONG_TASK_BUDGET_MS = 100

/**
 * CODE_GRAPH_CPU_THROTTLE=4 slows Chromium's CPU fourfold for the 2,000-node check, to see it
 * behave as on a slower CI runner.
 */
const CPU_THROTTLE = Number(process.env.CODE_GRAPH_CPU_THROTTLE ?? 1)

/**
 * How long (ms) the 2,000-node story may stay busy once it is on screen. Measured on the built
 * Storybook in Chromium, from the page's network going idle to the graph dropping aria-busy: about
 * 1.2 s unthrottled, 4.1 to 6.9 s with the CPU slowed fourfold (which is how CI runners behave) and
 * 7.2 to 8.1 s slowed sixfold. The shared suites allow 5 s, which is why this story is a load demo
 * checked only here; 30 s leaves more than three times the slowest of those runs.
 */
const LARGE_GRAPH_SETTLE_MS = 30_000

const ID = 'components-data-display-code-graph--'
const open = (page: Page, story: string) => openStory(page, `${ID}${story}`, 'dark')
const graph = (page: Page) => page.getByRole('group', { name: 'Code graph' })
// A node's button is named "Label, kind, …".
const node = (page: Page, label: string) =>
  graph(page).getByRole('button', {
    name: new RegExp(`^${label.replace(/[/.*+?^${}()|[\]\\]/g, '\\$&')},`),
  })

test.describe('Code graph (Components/Data display/Code graph)', () => {
  test('one tab stop; arrow keys, Home and End move between nodes', async ({ page }) => {
    await open(page, 'three-levels')
    await expect(graph(page).locator('button[tabindex="0"]')).toHaveCount(1)
    await graph(page).locator('button[tabindex="0"]').focus()
    const first = page.locator(':focus')
    const firstName = await first.getAttribute('aria-label')
    await page.keyboard.press('ArrowRight')
    await expect(page.locator(':focus')).not.toHaveAttribute('aria-label', firstName ?? '')
    await expect(graph(page).locator('button[tabindex="0"]')).toHaveCount(1)
    await page.keyboard.press('End')
    const last = await page.locator(':focus').getAttribute('aria-label')
    await page.keyboard.press('Home')
    await expect(page.locator(':focus')).toHaveAttribute('aria-label', firstName ?? '')
    expect(last).not.toBe(firstName)
  })

  test('Space selects a node and shows its panel, Escape clears it', async ({ page }) => {
    await open(page, 'three-levels')
    const pay = node(page, 'POST /pay')
    await pay.focus()
    await page.keyboard.press('Space')
    await expect(pay).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByRole('button', { name: 'Show its links only' })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(pay).toHaveAttribute('aria-pressed', 'false')
    await expect(page.getByRole('button', { name: 'Show its links only' })).toHaveCount(0)
    await expect(pay).toBeFocused()
  })

  test('Enter opens a node through onOpen', async ({ page }) => {
    await open(page, 'open-node')
    await node(page, 'invoices').focus()
    await page.keyboard.press('Enter')
    await expect(page.getByTestId('opened')).toHaveText('Opened invoices')
  })

  test('plus and minus expand and collapse a group; links merge into it', async ({ page }) => {
    await open(page, 'system')
    const api = node(page, 'api')
    await expect(api).toHaveAccessibleName(/18 inside/)
    await api.focus()
    await page.keyboard.press('+')
    await expect(node(page, 'Billing')).toBeVisible()
    await expect(api).not.toHaveAccessibleName(/inside/)
    await api.focus()
    await page.keyboard.press('-')
    await expect(node(page, 'Billing')).toHaveCount(0)
    await expect(api).toHaveAccessibleName(/18 inside/)
  })

  test('search finds a node inside a closed group, opens the groups and selects it', async ({
    page,
  }) => {
    await open(page, 'system')
    await graph(page).locator('button[tabindex="0"]').focus()
    await page.keyboard.press('Control+k')
    const dialog = page.getByRole('dialog', { name: 'Find a node' })
    await expect(dialog).toBeVisible()
    await page.keyboard.type('invoices')
    await page.keyboard.press('Enter')
    await expect(dialog).toHaveCount(0)
    await expect(node(page, 'invoices')).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('[data-slot=code-graph] [aria-live=polite]')).toContainText(
      'invoices selected.',
    )
  })

  test('kinds can be hidden and shown again', async ({ page }) => {
    await open(page, 'three-levels')
    await expect(node(page, 'invoices')).toBeVisible()
    await page.getByRole('button', { name: 'Kinds' }).click()
    await page.getByRole('menuitemcheckbox', { name: 'Table' }).click()
    await page.keyboard.press('Escape')
    await expect(node(page, 'invoices')).toHaveCount(0)
    await expect(page.getByRole('button', { name: '1 kind hidden' })).toBeVisible()
    await page.getByRole('button', { name: '1 kind hidden' }).click()
    await page.getByRole('menuitem', { name: 'Show all kinds' }).click()
    await expect(node(page, 'invoices')).toBeVisible()
  })

  test('a path is written out, and focus says whose links are shown', async ({ page }) => {
    await open(page, 'path')
    await expect(
      page.locator('[data-slot=code-graph] p:not(.sr-only)', {
        hasText: 'Path: web → POST /pay → Stripe',
      }),
    ).toBeVisible()
    await open(page, 'focus')
    await page.getByRole('button', { name: 'Show everything' }).click()
    await expect(page.getByRole('button', { name: 'Show its links only' })).toBeVisible()
  })

  test('the list view names every node with its links', async ({ page }) => {
    await open(page, 'list-view')
    const pay = page.getByRole('button', { name: 'POST /pay', exact: true })
    await expect(pay).toHaveAccessibleDescription(
      /From web \(calls, 2 times\).*To Stripe \(calls\)/,
    )
    await pay.click()
    await expect(pay).toHaveAttribute('aria-pressed', 'true')
  })

  test('2,000 nodes: the main thread stays free while the worker lays them out', async ({
    page,
    browserName,
  }) => {
    test.skip(browserName !== 'chromium', 'Long tasks are reported by Chromium only.')
    test.slow()
    if (CPU_THROTTLE > 1) {
      const cdp = await page.context().newCDPSession(page)
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU_THROTTLE })
    }
    // Long tasks and the moments the graph turns busy and settles, from the first script on.
    await page.addInitScript(() => {
      const w = window as unknown as {
        __tasks: { start: number; end: number }[]
        __busy: { seen?: number; on?: number; off?: number }
      }
      w.__tasks = []
      w.__busy = {}
      new PerformanceObserver((list) => {
        for (const e of list.getEntries())
          w.__tasks.push({ start: e.startTime, end: e.startTime + e.duration })
      }).observe({ type: 'longtask', buffered: true })
      new MutationObserver(() => {
        const busy = document.querySelector('[data-slot=code-graph][aria-busy=true]')
        // The window opens once the browser has drawn the graph's first frame (its toolbar and
        // the "Laying out" line): that frame is the mount, which any component pays, not the
        // layout. A rendering task runs the frame callbacks, then style, layout and paint; the
        // timer set from it fires in the next task.
        if (busy && w.__busy.seen === undefined) {
          w.__busy.seen = performance.now()
          requestAnimationFrame(() => {
            setTimeout(() => {
              w.__busy.on = performance.now()
            })
          })
        }
        if (!busy && w.__busy.seen !== undefined && w.__busy.off === undefined)
          w.__busy.off = performance.now()
      }).observe(document, { subtree: true, childList: true, attributes: true })
    })
    // The a11y addon's own axe run is switched off here: it is a long task of its own, not ours.
    await page.goto(
      `/iframe.html?id=${ID}two-thousand-nodes&viewMode=story&globals=theme:dark;a11y.manual:!true`,
    )
    await expect(page.locator('[data-slot=code-graph]')).toBeVisible()
    await expect(page.locator('[data-slot=code-graph][aria-busy=true]')).toHaveCount(0, {
      timeout: LARGE_GRAPH_SETTLE_MS,
    })
    const { tasks, busy } = await page.evaluate(() => {
      const w = window as unknown as {
        __tasks: { start: number; end: number }[]
        __busy: { seen?: number; on?: number; off?: number }
      }
      return { tasks: w.__tasks, busy: w.__busy }
    })
    expect(busy.on, 'the graph was busy while laying out').toBeDefined()
    expect(busy.off).toBeDefined()
    const on = busy.on ?? 0
    const off = busy.off ?? 0
    // Tasks that ran while the worker worked: after the graph's first frame, ended before the
    // commit that draws the result (that last task renders the nodes; it is not the layout).
    const during = tasks.filter((t) => t.start >= on && t.end < off)
    const longest = Math.max(0, ...during.map((t) => t.end - t.start))
    test.info().annotations.push({
      type: 'layout',
      description: `busy ${String(Math.round(off - on))} ms; longest task during layout ${String(Math.round(longest))} ms; ${String(during.length)} long tasks`,
    })
    expect(longest).toBeLessThanOrEqual(LAYOUT_LONG_TASK_BUDGET_MS)
  })
})
