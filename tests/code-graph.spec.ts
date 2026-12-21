// Code graph: one tab stop and arrow keys between nodes, selecting and opening, groups expanded
// and collapsed from the keyboard, search, kind filters, focus and path, the list view, and the
// main thread staying free while a 2,000-node graph is laid out in the worker. Runs on the built
// Storybook, in the dark theme.
import { expect, test } from '@playwright/test'

import { boxOf, graph, ID, node, open, viewOf } from './code-graph'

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

  test('a click selects a node and a double click opens it, once', async ({ page }) => {
    await open(page, 'open-node')
    const invoices = node(page, 'invoices')
    const opened = page.getByTestId('opened')
    // Real pointer clicks: Playwright checks that the node itself is hit.
    await invoices.click()
    await expect(invoices).toHaveAttribute('aria-pressed', 'true')
    await expect(opened).toHaveText('Nothing opened yet')
    // The pointer selects; it never clears (Space, Escape and the panel do).
    await invoices.click()
    await expect(invoices).toHaveAttribute('aria-pressed', 'true')
    const before = await viewOf(page)
    const pay = node(page, 'POST /pay')
    await pay.dblclick()
    await expect(opened).toHaveText('Opened POST /pay')
    await expect(pay).toHaveAttribute('aria-pressed', 'true')
    await expect(invoices).toHaveAttribute('aria-pressed', 'false')
    // A double click on the background zooms in; on a node it only opens.
    expect(await viewOf(page)).toBe(before)
  })

  test('the chevron of a group closes and opens it, and the focus stays on the group', async ({
    page,
  }) => {
    await open(page, 'one-app')
    const api = node(page, 'api')
    await graph(page).getByRole('button', { name: 'Collapse api' }).click()
    await expect(node(page, 'Billing')).toHaveCount(0)
    await expect(api).toBeFocused()
    await graph(page).getByRole('button', { name: 'Expand api' }).click()
    await expect(node(page, 'Billing')).toBeVisible()
    await expect(api).toBeFocused()
    await expect(api).toHaveAttribute('aria-pressed', 'false')
  })

  test('dragging the background, an open group or a node moves the view', async ({ page }) => {
    await open(page, 'three-levels')
    const web = node(page, 'web')
    const canvas = await boxOf(graph(page))
    const group = await boxOf(node(page, 'Billing'))
    const leaf = await boxOf(web)
    const drag = async (from: { x: number; y: number }, dx: number) => {
      const before = await boxOf(web)
      await page.mouse.move(from.x, from.y)
      await page.mouse.down()
      await page.mouse.move(from.x + dx, from.y, { steps: 4 })
      await page.mouse.up()
      await expect.poll(async () => Math.round((await boxOf(web)).x - before.x)).toBe(dx)
    }
    for (const start of [
      { x: canvas.x + 12, y: canvas.y + canvas.height - 12 },
      { x: group.x + group.width + 20, y: group.y + 6 },
      { x: leaf.x + leaf.width / 2, y: leaf.y + leaf.height / 2 },
    ]) {
      await drag(start, 30)
      // Back again, so that the next start is where it was measured.
      await drag({ x: start.x + 30, y: start.y }, -30)
    }
    // A drag that starts on a node is not a click on it.
    await expect(web).toHaveAttribute('aria-pressed', 'false')
  })

  test('a large graph keeps the focus when the view leaves the focused node', async ({ page }) => {
    await open(page, 'five-hundred-nodes')
    const canvas = graph(page)
    const area = await boxOf(canvas)
    await node(page, 'service-1').focus()
    const label = (await page.locator(':focus').getAttribute('aria-label')) ?? ''
    const focused = canvas.getByRole('button', { name: label, exact: true })
    // Zooming in on the opposite corner leaves the node out of view, where it isn't drawn.
    await page.mouse.move(area.x + area.width - 200, area.y + area.height - 160)
    await expect(async () => {
      await page.mouse.wheel(0, -400)
      await expect(focused).toHaveCount(0, { timeout: 200 })
    }).toPass()
    await expect(canvas).toBeFocused()
    // Pressing the background moves nothing.
    await page.evaluate(() => {
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
    })
    const view = await viewOf(page)
    await page.mouse.click(area.x + area.width - 6, area.y + area.height - 6)
    expect(await viewOf(page)).toBe(view)
    await expect(focused).toHaveCount(0)
    // An arrow key goes back to the node.
    await page.keyboard.press('ArrowRight')
    await expect(focused).toBeFocused()
  })

  test('highlighted nodes are pinned, named and written out, whatever is open', async ({
    page,
  }) => {
    await open(page, 'highlighted')
    const root = page.locator('[data-slot=code-graph]')
    const sentence = 'Highlighted: POST /pay, Stripe, Order, orders. Links join them all.'
    await expect(root.locator('[aria-live=polite]')).toHaveText(sentence)
    await expect(root.locator('p:not(.sr-only)', { hasText: sentence })).toBeVisible()
    // The links that join them (to Stripe, to Orders) have a stroke of their own.
    const strokes = await graph(page)
      .locator('.react-flow__edge-path')
      .evaluateAll((links) => links.map((link) => getComputedStyle(link).stroke))
    const count = (stroke: string) => strokes.filter((other) => other === stroke).length
    const rarest = Math.min(...strokes.map(count))
    expect(rarest).toBe(2)
    expect(new Set(strokes).size).toBe(2)
    await expect(node(page, 'POST /pay')).toHaveAccessibleName(/^POST \/pay, Route, highlighted,/)
    await expect(node(page, 'web')).not.toHaveAccessibleName(/highlighted/)
    // A closed group stands for what it holds, and gives it back once open.
    const orders = node(page, 'Orders')
    await expect(orders).toHaveAccessibleName(/^Orders, Module, 2 highlighted inside,/)
    await graph(page).getByRole('button', { name: 'Expand Orders' }).click()
    await expect(node(page, 'Order')).toHaveAccessibleName(/^Order, Entity, highlighted,/)
    await expect(orders).not.toHaveAccessibleName(/highlighted/)
    // A filter wins: what it hides is no longer highlighted.
    await page.getByRole('button', { name: 'Kinds' }).click()
    await page.getByRole('menuitemcheckbox', { name: 'Outside service' }).click()
    await page.keyboard.press('Escape')
    await expect(root.locator('[aria-live=polite]')).toHaveText(/^Highlighted: POST \/pay, Order, /)
  })

  test('the nodes that join three highlighted ones are said, not only coloured', async ({
    page,
  }) => {
    await open(page, 'highlighted-through')
    const root = page.locator('[data-slot=code-graph]')
    const live = root.locator('[aria-live=polite]')
    await expect(live).toHaveText(
      'Highlighted: web, Redis, Stripe. Links join them all. Joined through: POST /signup, POST /pay.',
    )
    await expect(node(page, 'POST /pay')).toHaveAccessibleName(
      /^POST \/pay, Route, joins highlighted nodes,/,
    )
    // A closed group stands for the ones it holds.
    await expect(node(page, 'Accounts')).toHaveAccessibleName(
      /^Accounts, Module, 1 joining highlighted nodes inside,/,
    )
    await expect(node(page, 'Orders')).not.toHaveAccessibleName(/highlighted/)
    // Every link off the tree fades, those that touch a lit node too: the tree reads without colour.
    const links = await graph(page)
      .locator('.react-flow__edge-path')
      .evaluateAll((paths) =>
        paths.map((path) => ({
          lit: path instanceof SVGElement && path.style.stroke.includes('primary'),
          faded: getComputedStyle(path).opacity !== '1',
        })),
      )
    expect(links.filter((link) => link.lit)).toHaveLength(4)
    expect(links.filter((link) => link.lit === link.faded)).toEqual([])
    await page.getByRole('radio', { name: 'List' }).click()
    const button = (name: string) => page.getByRole('button', { name, exact: true })
    await expect(button('POST /pay')).toHaveAccessibleDescription(/^joins highlighted nodes /)
    await expect(button('GET /me')).not.toHaveAccessibleDescription(/highlighted/)
    await expect(page.getByText('joins highlighted nodes', { exact: true })).toHaveCount(2)
  })

  test('highlighted nodes are joined through what the filters show', async ({ page }) => {
    await open(page, 'highlighted-through')
    const live = page.locator('[data-slot=code-graph] [aria-live=polite]')
    await page.getByRole('button', { name: 'Kinds' }).click()
    await page.getByRole('menuitemcheckbox', { name: 'Route' }).click()
    await page.keyboard.press('Escape')
    await expect(live).toHaveText('Highlighted: web, Redis, Stripe. No links join them.')
    await expect(graph(page).locator('.react-flow__edge-path[style*="primary"]')).toHaveCount(0)
  })

  test('a selection is announced without the highlighted sentence again', async ({ page }) => {
    await open(page, 'highlighted')
    const live = page.locator('[data-slot=code-graph] [aria-live=polite]')
    await expect(live).toHaveCount(1)
    // A polite region reads the parts that change.
    await live.evaluate((region) => {
      const w = window as unknown as { __said: string[] }
      w.__said = []
      new MutationObserver((records) => {
        for (const { target, addedNodes } of records)
          for (const changed of addedNodes.length ? addedNodes : [target])
            w.__said.push(changed.textContent?.trim() ?? '')
      }).observe(region, { subtree: true, childList: true, characterData: true })
    })
    await node(page, 'web').click()
    await expect(live).toHaveText(/^web selected\. Highlighted: /)
    const said = await page.evaluate(() => (window as unknown as { __said: string[] }).__said)
    expect(said).toEqual(['web selected.'])
  })

  test('the list view says which nodes are highlighted', async ({ page }) => {
    await open(page, 'highlighted-list')
    const button = (name: string) => page.getByRole('button', { name, exact: true })
    await expect(button('Stripe')).toHaveAccessibleDescription(/^highlighted /)
    await expect(button('web')).not.toHaveAccessibleDescription(/highlighted/)
    await expect(page.getByText('highlighted', { exact: true })).toHaveCount(4)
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

test.describe('Code graph by touch', () => {
  test.use({ hasTouch: true })

  test('a tap selects a node, a tap on the chevron closes its group', async ({ page }) => {
    await open(page, 'open-node')
    await node(page, 'invoices').tap()
    await expect(node(page, 'invoices')).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByTestId('opened')).toHaveText('Nothing opened yet')
    await graph(page).getByRole('button', { name: 'Collapse Billing' }).tap()
    await expect(node(page, 'invoices')).toHaveCount(0)
    await expect(node(page, 'Billing')).toHaveAccessibleName(/3 inside/)
  })

  test('a double tap opens a node without zooming; a finger moves the view', async ({
    page,
    browserName,
  }) => {
    test.skip(browserName !== 'chromium', 'Only Chromium takes raw touch input (CDP).')
    await open(page, 'open-node')
    const pay = node(page, 'POST /pay')
    const cdp = await page.context().newCDPSession(page)
    const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', x = 0, y = 0, tapCount = 1) =>
      cdp.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: tapCount }],
      })
    const box = await boxOf(pay)
    const middle = { x: box.x + box.width / 2, y: box.y + box.height / 2 }
    const before = await viewOf(page)
    await page.touchscreen.tap(middle.x, middle.y)
    await page.touchscreen.tap(middle.x, middle.y)
    await expect(page.getByTestId('opened')).toHaveText('Opened POST /pay')
    await expect(pay).toHaveAttribute('aria-pressed', 'true')
    expect(await viewOf(page)).toBe(before)
    const canvas = await boxOf(graph(page))
    // Just after a tap, a node waits for a second one instead of moving the view.
    await expect(pay).not.toHaveClass(/nopan/)
    for (const start of [{ x: canvas.x + 12, y: canvas.y + canvas.height - 12 }, middle]) {
      const from = await boxOf(pay)
      await touch('touchStart', start.x, start.y)
      for (const step of [10, 20, 40]) await touch('touchMove', start.x + step, start.y)
      await touch('touchEnd')
      await expect.poll(async () => (await boxOf(pay)).x - from.x).toBeGreaterThan(20)
    }
  })
})
