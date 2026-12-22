// Code graph, the `frame` prop: nodes brought into view in place (no remount, no new layout, nothing
// else touched), once per request, after the layout of what changed with it, and without losing the
// keyboard focus on a large graph. Runs on the built Storybook, in the dark theme.
import { expect, type Page, test } from '@playwright/test'

import type { CodeGraphProps } from '@/components/ui/code-graph'

import { boxOf, graph, ID, laidOut, node, open, openLarge, viewOf } from './code-graph'

/** Changes a story's args, as its Controls panel does: the graph gets new props in place. */
async function setProps(page: Page, story: string, props: Partial<CodeGraphProps>) {
  await page.evaluate(
    ([storyId, updatedArgs]) => {
      const { __STORYBOOK_ADDONS_CHANNEL__: channel } = window as unknown as {
        __STORYBOOK_ADDONS_CHANNEL__: { emit: (event: string, payload: unknown) => void }
      }
      channel.emit('updateStoryArgs', { storyId, updatedArgs })
    },
    [`${ID}${story}`, props] as const,
  )
}

/** Whether every one of these nodes is drawn, whole, inside the canvas. */
async function inView(page: Page, labels: readonly string[]) {
  const canvas = await boxOf(graph(page))
  for (const label of labels) {
    // No wait: a node out of view on a large graph isn't there at all.
    const found = node(page, label)
    const box = (await found.count()) ? await found.boundingBox() : null
    const inside =
      box !== null &&
      box.x >= canvas.x &&
      box.y >= canvas.y &&
      box.x + box.width <= canvas.x + canvas.width &&
      box.y + box.height <= canvas.y + canvas.height
    if (!inside) return false
  }
  return true
}

/** Waits until the view has stopped moving, and gives it. */
async function settledView(page: Page) {
  let last = ''
  await expect(async () => {
    const now = await viewOf(page)
    const still = now === last
    last = now
    expect(still).toBe(true)
  }).toPass({ intervals: [150] })
  return last
}

/** Drags the background of the canvas by (dx, dy). */
async function pan(page: Page, dx: number, dy: number) {
  const canvas = await boxOf(graph(page))
  const from = { x: canvas.x + 12, y: canvas.y + canvas.height - 12 }
  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  await page.mouse.move(from.x + dx, from.y + dy, { steps: 4 })
  await page.mouse.up()
}

/** Marks the canvas's element, to see later that it is still the same one. */
const markCanvas = (page: Page) =>
  graph(page).evaluate((el) => {
    el.dataset.marked = 'yes'
  })

const PAID = ['POST /pay', 'invoices', 'Stripe']
const CANCEL = ['POST /orders/:id/cancel', 'Order', 'orders']
/** Two routes far down of the 500-node graph, out of its first view. */
const FAR = {
  keys: ['app:3/mod:5/route:0', 'app:3/mod:5/route:1'],
  labels: ['route 4.6.1', 'route 4.6.2'],
}

test.describe('Code graph frame', () => {
  test('frames at mount, then in place once the groups opened with it are laid out', async ({
    page,
  }) => {
    await open(page, 'framed')
    expect(await inView(page, PAID)).toBe(true)
    await markCanvas(page)
    await page.getByRole('button', { name: 'Kinds' }).click()
    await page.getByRole('menuitemcheckbox', { name: 'Job' }).click()
    await page.keyboard.press('Escape')
    await node(page, 'POST /pay').click()
    const cancel = page.getByRole('button', { name: 'Only an open order can be cancelled' })
    await cancel.focus()
    await page.keyboard.press('Enter')
    await expect.poll(() => inView(page, CANCEL)).toBe(true)
    // Nothing but the view, and what the app changed itself, has moved.
    await expect(graph(page)).toHaveAttribute('data-marked', 'yes')
    await expect(cancel).toBeFocused()
    await expect(node(page, 'RetryPayments')).toHaveCount(0)
    await expect(page.getByRole('button', { name: '1 kind hidden' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Show its links only' })).toBeVisible()
  })

  test('the same frame written inline again moves nothing; a new id frames again', async ({
    page,
  }) => {
    await open(page, 'framed')
    const framed = await settledView(page)
    await pan(page, 160, -90)
    const moved = await settledView(page)
    expect(moved).not.toBe(framed)
    // Opening a group renders the app again, with a new object for the same request.
    const orders = graph(page).getByRole('button', { name: 'Expand Orders' })
    await orders.click()
    await expect(node(page, 'GET /orders')).toHaveCount(1)
    expect(await settledView(page)).toBe(moved)
    await page.getByRole('button', { name: 'An order is paid once' }).click()
    await expect.poll(() => inView(page, PAID)).toBe(true)
    expect(await settledView(page)).not.toBe(moved)
  })

  test('jumps without animation under reduced motion', async ({ page }) => {
    /** How many positions the view goes through while the nodes are framed again. */
    const steps = async () => {
      await pan(page, 200, -120)
      const moved = await settledView(page)
      await page.evaluate(() => {
        const w = window as unknown as { __views: Set<string> }
        const el = document.querySelector<HTMLElement>('.react-flow__viewport')
        w.__views = new Set()
        if (!el) return
        new MutationObserver(() => w.__views.add(el.style.transform)).observe(el, {
          attributes: true,
        })
      })
      await page.getByRole('button', { name: 'An order is paid once' }).click()
      await expect.poll(() => viewOf(page)).not.toBe(moved)
      await settledView(page)
      return page.evaluate(() => (window as unknown as { __views: Set<string> }).__views.size)
    }
    await open(page, 'framed')
    expect(await steps()).toBeGreaterThan(2)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    expect(await steps()).toBe(1)
  })

  test('from the list view, the frame is there when the graph comes back', async ({ page }) => {
    await open(page, 'framed')
    await page.getByRole('radio', { name: 'List' }).click()
    await page.getByRole('button', { name: 'Only an open order can be cancelled' }).click()
    await expect(page.getByRole('list', { name: 'Code graph' })).toBeVisible()
    await page.getByRole('radio', { name: 'Graph' }).click()
    await expect.poll(() => inView(page, CANCEL)).toBe(true)
  })

  test('opens no group, frames a closed one for what it holds, ignores unknown keys', async ({
    page,
  }) => {
    await open(page, 'system')
    const whole = await settledView(page)
    await setProps(page, 'system', { frame: { keys: ['nowhere'] } })
    expect(await settledView(page)).toBe(whole)
    await setProps(page, 'system', { frame: { keys: ['nowhere', 'table:invoices'] } })
    await expect.poll(() => viewOf(page)).not.toBe(whole)
    await settledView(page)
    const canvas = await boxOf(graph(page))
    const api = await boxOf(node(page, 'api'))
    const offCentre = api.x + api.width / 2 - (canvas.x + canvas.width / 2)
    expect(Math.abs(offCentre)).toBeLessThan(2)
    await expect(node(page, 'api')).toHaveAccessibleName(/18 inside/)
  })

  test('a large graph is framed in place: no new layout, and the focus is not lost', async ({
    page,
  }) => {
    // Every layout is one message to the worker.
    await page.addInitScript(() => {
      const w = window as unknown as { __layouts: number }
      w.__layouts = 0
      const BaseWorker = window.Worker
      window.Worker = class extends BaseWorker {
        postMessage(message: unknown) {
          w.__layouts++
          super.postMessage(message)
        }
      }
    })
    const layouts = () =>
      page.evaluate(() => (window as unknown as { __layouts: number }).__layouts)
    await openLarge(page, 'five-hundred-nodes')
    await markCanvas(page)
    const before = await layouts()
    expect(before).toBeGreaterThan(0)
    await node(page, 'service-1').focus()
    const { keys, labels } = FAR
    await setProps(page, 'five-hundred-nodes', { frame: { keys }, highlighted: keys })
    await expect.poll(() => inView(page, labels)).toBe(true)
    await expect(node(page, labels[0])).toHaveAccessibleName(/highlighted/)
    // The focused node is out of view, so no longer drawn: the first framed one has the focus.
    await expect(node(page, 'service-1')).toHaveCount(0)
    await expect(node(page, labels[0])).toBeFocused()
    await expect(graph(page)).toHaveAttribute('data-marked', 'yes')
    expect(await layouts()).toBe(before)
  })

  test('the Tab key comes into a large graph at the framed nodes', async ({ page }) => {
    await openLarge(page, 'five-hundred-nodes')
    await setProps(page, 'five-hundred-nodes', { frame: { keys: FAR.keys } })
    await expect.poll(() => inView(page, FAR.labels)).toBe(true)
    await expect(graph(page).locator('button[tabindex="0"]')).toHaveCount(1)
    await expect(node(page, FAR.labels[0])).toHaveAttribute('tabindex', '0')
    // Framing didn't take the focus: the page still has it.
    expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true)
  })

  test('a large graph brings a group opened from the panel into view', async ({ page }) => {
    await openLarge(page, 'five-hundred-nodes')
    await setProps(page, 'five-hundred-nodes', { frame: { keys: ['app:3/mod:5'] } })
    await node(page, 'Module 4.6').click()
    const panel = (name: string) => page.locator('button[aria-expanded]', { hasText: name })
    await panel('Collapse Module 4.6').click()
    await laidOut(page)
    await expect(node(page, FAR.labels[0])).toHaveCount(0)
    // From the other end of the graph, where the group isn't drawn.
    await setProps(page, 'five-hundred-nodes', { frame: { keys: ['app:0/mod:0'] } })
    await expect(node(page, 'Module 4.6')).toHaveCount(0)
    await page.evaluate(() => {
      const w = window as unknown as { __mostDrawn: number }
      w.__mostDrawn = 0
      new MutationObserver(() => {
        const drawn = document.querySelectorAll('[data-code-graph-node]').length
        w.__mostDrawn = Math.max(w.__mostDrawn, drawn)
      }).observe(document.body, { subtree: true, childList: true })
    })
    await panel('Expand Module 4.6').click()
    await laidOut(page)
    await expect.poll(() => inView(page, FAR.labels)).toBe(true)
    // The new layout draws the nodes in view, not the whole graph once more to measure it.
    const most = await page.evaluate(
      () => (window as unknown as { __mostDrawn: number }).__mostDrawn,
    )
    expect(most).toBeLessThan(250)
  })

  for (const [delay, when] of [
    [0, 'with'],
    [150, 'while the view moves after'],
  ] as const)
    test(`a frame that comes ${when} a search pick wins, and the pick keeps the focus`, async ({
      page,
    }) => {
      await open(page, 'system')
      await page.getByRole('button', { name: /^Search/ }).click()
      await page.getByRole('option', { name: /SendWelcome/ }).evaluate(
        (option, [storyId, frame, ms]) => {
          const { __STORYBOOK_ADDONS_CHANNEL__: channel } = window as unknown as {
            __STORYBOOK_ADDONS_CHANNEL__: { emit: (event: string, payload: unknown) => void }
          }
          const send = () => {
            channel.emit('updateStoryArgs', { storyId, updatedArgs: { frame } })
          }
          ;(option as HTMLElement).click()
          if (ms) window.setTimeout(send, ms)
          else send()
        },
        [`${ID}system`, { keys: ['app:web', 'ext:postmark'], id: 1 }, delay] as const,
      )
      // The pick opened the groups around its node.
      await expect(node(page, 'SendWelcome')).toBeFocused()
      await settledView(page)
      expect(await inView(page, ['web', 'Postmark'])).toBe(true)
    })

  for (const delay of [0, 50, 150])
    test(`a frame ${String(delay)} ms after a group is opened on a large graph wins`, async ({
      page,
    }) => {
      await openLarge(page, 'five-hundred-nodes')
      await setProps(page, 'five-hundred-nodes', { frame: { keys: ['app:3/mod:5'] } })
      await node(page, 'Module 4.6').click()
      const panel = (name: string) => page.locator('button[aria-expanded]', { hasText: name })
      await panel('Collapse Module 4.6').click()
      await laidOut(page)
      await expect(node(page, FAR.labels[0])).toHaveCount(0)
      await settledView(page)
      await panel('Expand Module 4.6').evaluate(
        (button, [storyId, frame, ms]) => {
          const { __STORYBOOK_ADDONS_CHANNEL__: channel } = window as unknown as {
            __STORYBOOK_ADDONS_CHANNEL__: { emit: (event: string, payload: unknown) => void }
          }
          ;(button as HTMLElement).click()
          window.setTimeout(() => {
            channel.emit('updateStoryArgs', { storyId, updatedArgs: { frame } })
          }, ms)
        },
        [`${ID}five-hundred-nodes`, { keys: ['app:0/mod:0/route:0'], id: 2 }, delay] as const,
      )
      await expect(panel('Collapse Module 4.6')).toBeVisible()
      await laidOut(page)
      await expect.poll(() => inView(page, ['route 1.1.1'])).toBe(true)
      await settledView(page)
      expect(await inView(page, ['route 1.1.1'])).toBe(true)
    })

  test('a group opened from the keyboard, then a frame: the frame keeps the view', async ({
    page,
  }) => {
    await openLarge(page, 'five-hundred-nodes')
    await setProps(page, 'five-hundred-nodes', { frame: { keys: ['app:3/mod:5'] } })
    await node(page, 'Module 4.6').focus()
    await page.keyboard.press('-')
    await laidOut(page)
    await expect(node(page, FAR.labels[0])).toHaveCount(0)
    await page.keyboard.press('+')
    await setProps(page, 'five-hundred-nodes', { frame: { keys: ['app:0/mod:0/route:0'], id: 2 } })
    await laidOut(page)
    await expect.poll(() => inView(page, ['route 1.1.1'])).toBe(true)
    await settledView(page)
    expect(await inView(page, ['route 1.1.1'])).toBe(true)
    // The group is out of view, so no longer drawn: the focus is on the framed node.
    await expect(node(page, 'route 1.1.1')).toBeFocused()
  })

  for (const wait of ['while it is laid out', 'once it is applied'])
    test(`a search pick after a frame wins, ${wait}`, async ({ page }) => {
      await open(page, 'framed')
      const cancel = page.getByRole('button', { name: 'Only an open order can be cancelled' })
      if (wait === 'once it is applied') {
        await cancel.click()
        await expect.poll(() => inView(page, CANCEL)).toBe(true)
        await settledView(page)
      }
      await page.getByRole('button', { name: /^Search/ }).click()
      await page.getByRole('option', { name: /SendWelcome/ }).evaluate((option, first) => {
        const rule = [...document.querySelectorAll('button')].find((button) =>
          button.textContent.includes('Only an open order'),
        )
        if (first) rule?.click()
        window.setTimeout(() => {
          ;(option as HTMLElement).click()
        }, 0)
      }, wait !== 'once it is applied')
      await expect(node(page, 'SendWelcome')).toBeFocused()
      await settledView(page)
      expect(await inView(page, ['SendWelcome'])).toBe(true)
      // The frame's nodes are laid out, and the view isn't on them.
      await expect(node(page, 'orders')).toHaveCount(1)
      expect(await inView(page, CANCEL)).toBe(false)
      // Still the last request once the graph comes back from the list view.
      await page.getByRole('radio', { name: 'List' }).click()
      await page.getByRole('radio', { name: 'Graph' }).click()
      await expect.poll(() => inView(page, ['SendWelcome'])).toBe(true)
      await settledView(page)
      expect(await inView(page, CANCEL)).toBe(false)
    })

  test('coming back to the window leaves the view of a large graph where it was', async ({
    page,
  }) => {
    await openLarge(page, 'five-hundred-nodes')
    await node(page, 'service-1').focus()
    await page.keyboard.press('Shift')
    const canvas = graph(page)
    const area = await boxOf(canvas)
    await page.mouse.move(area.x + area.width - 200, area.y + area.height - 160)
    await expect(async () => {
      await page.mouse.wheel(0, -400)
      await expect(canvas).toBeFocused({ timeout: 200 })
    }).toPass()
    const view = await settledView(page)
    // What the browser sends when the window loses the focus, then has it again: the canvas stays
    // the document's active element all along.
    await canvas.evaluate((el) => {
      el.dispatchEvent(new FocusEvent('focusout', { bubbles: true }))
      el.dispatchEvent(new FocusEvent('focusin', { bubbles: true }))
    })
    expect(await settledView(page)).toBe(view)
    await expect(canvas).toBeFocused()
  })
})
