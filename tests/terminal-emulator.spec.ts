// Terminal emulator: what people type, see and hear, on a pretend full-screen program that shows
// what it receives.
import { expect, type Page, test } from '@playwright/test'

import { addTabStops, openStory, type Theme } from './stories'

const open = async (
  page: Page,
  story: string,
  theme: Theme = 'dark',
  locale: 'en' | 'fr' = 'en',
) => {
  await openStory(page, `components-developer-terminal-emulator--${story}`, theme, locale)
  await expect(page.locator('.xterm-screen')).toBeVisible()
}
const enter = (page: Page) => page.getByRole('button', { name: 'Type in the terminal' })
const field = (page: Page) => page.getByRole('textbox', { name: 'Terminal input' })
/** The rows as a screen reader finds them. */
const rows = (page: Page) => page.getByRole('region').getByRole('list')
/** What the program received, one line per write. */
const received = (page: Page) =>
  rows(page)
    .getByRole('listitem')
    .filter({ hasText: '›' })
    .allTextContents()
    .then((lines) => lines.map((line) => JSON.parse(line.replace(/^›\s/, '').trim()) as string))

test('keys go to the program, Tab and Shift+Tab included', async ({ page }) => {
  await open(page, 'keys')
  await enter(page).click()
  await expect(field(page)).toBeFocused()
  for (const key of ['a', 'B', 'Tab', 'Shift+Tab', 'Escape', 'ArrowUp'])
    await page.keyboard.press(key)
  await expect.poll(() => received(page)).toEqual(['a', 'B', '\t', '\x1b[Z', '\x1b', '\x1b[A'])
  await expect(field(page)).toBeFocused()
})

test('text without a key (dictation, an emoji picker) is sent once', async ({ page }) => {
  await open(page, 'keys')
  await enter(page).click()
  await page.keyboard.insertText('é🙂')
  await page.keyboard.press('x')
  await expect.poll(() => received(page)).toEqual(['é🙂', 'x'])
})

test('one Tab stop, and Ctrl+Shift+Enter leaves without sending anything', async ({ page }) => {
  await open(page, 'keys')
  await addTabStops(page)
  await page.getByRole('button', { name: 'Before' }).focus()
  await page.keyboard.press('Tab')
  await expect(enter(page)).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(field(page)).toBeFocused()
  await expect(field(page)).toHaveAccessibleDescription(/to leave/)

  await page.keyboard.down('Control')
  await page.keyboard.down('Shift')
  await page.keyboard.down('Enter')
  await expect(enter(page)).toBeFocused()
  // Still held, the key repeats: it must not press the button and go back in.
  await page.keyboard.down('Enter')
  await page.keyboard.up('Enter')
  await page.keyboard.up('Shift')
  await page.keyboard.up('Control')
  await expect(enter(page)).toBeFocused()
  expect(await received(page)).toEqual([])

  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: 'After' })).toBeFocused()
})

test('the app gets its own shortcuts, and no other key', async ({ page }) => {
  await open(page, 'keys')
  await page.evaluate(() => {
    document.addEventListener('keydown', (event) => {
      document.body.dataset.keys = `${document.body.dataset.keys ?? ''}${event.key}`
    })
  })
  await enter(page).click()
  await page.keyboard.press('k')
  await page.keyboard.press('Control+k')
  await page.keyboard.press('j')
  await expect.poll(() => received(page)).toEqual(['k', 'j'])
  // Control alone is a key too: only the letter matters here.
  expect(await page.evaluate(() => document.body.dataset.keys?.replace('Control', ''))).toBe('k')
})

test('the program knows the size, and hears when it changes', async ({ page }) => {
  await open(page, 'keys')
  const size = () =>
    rows(page)
      .getByRole('listitem')
      .first()
      .textContent()
      .then((text) => Number(/(\d+) ×/.exec(text ?? '')?.[1]))
  await expect.poll(size).toBeGreaterThan(80)
  await page.setViewportSize({ width: 390, height: 844 })
  await expect.poll(size).toBeLessThan(50)
})

test('screen readers get the rows, without an announcement for each redraw', async ({ page }) => {
  await open(page, 'default')
  await expect(page.getByRole('region', { name: 'vim' })).toBeVisible()
  await expect(rows(page)).toContainText('export function total')
  const live = page.locator('.live-region')
  await expect(live).toHaveAttribute('aria-live', 'off')
  await expect(live).toBeEmpty()
})

test('colours follow the theme', async ({ page }) => {
  await open(page, 'default')
  const background = () =>
    page
      .locator('.xterm-scrollable-element')
      .evaluate((element) => getComputedStyle(element).backgroundColor)
  expect(await background()).toBe('rgb(10, 11, 14)')
  await page.evaluate(() => {
    document.documentElement.dataset.theme = 'light'
  })
  await expect.poll(background).toBe('rgb(237, 239, 242)')
})

test('read only: says so, and sends nothing', async ({ page }) => {
  await open(page, 'read-only')
  await expect(page.getByRole('status')).toHaveText('Typing is off')
  await page.getByRole('button', { name: 'Go to the terminal' }).click()
  await expect(field(page)).toBeFocused()
  await page.keyboard.press('a')
  await page.keyboard.insertText('é')
  await page.keyboard.press('Control+Shift+Enter')
  await expect(page.getByRole('button', { name: 'Go to the terminal' })).toBeFocused()
  expect(await received(page)).toEqual([])
})

test('a new session starts from an empty screen and gets the keys', async ({ page }) => {
  await open(page, 'reconnect')
  await enter(page).click()
  await page.keyboard.press('a')
  await expect.poll(() => received(page)).toEqual(['a'])
  await page.getByRole('button', { name: 'Reconnect' }).click()
  await expect.poll(() => received(page)).toEqual([])
  await enter(page).click()
  await page.keyboard.press('b')
  await expect.poll(() => received(page)).toEqual(['b'])
})

test('a bar of keys presses them for the person', async ({ page }) => {
  await open(page, 'with-key-bar')
  await page.getByRole('button', { name: 'Up', exact: true }).click()
  await page.getByRole('button', { name: 'Escape' }).click()
  await expect.poll(() => received(page)).toEqual(['\x1b[A', '\x1b'])
})

test('says when xterm.js could not load, and reloads the page', async ({ page, browserName }) => {
  let blocked = true
  await page.route(/terminal-emulator-engine/, (route) =>
    blocked ? route.abort() : route.continue(),
  )
  await openStory(page, 'components-developer-terminal-emulator--default', 'dark')
  await expect(page.getByRole('alert')).toHaveText('The terminal could not open.')
  await expect(enter(page)).toBeDisabled()
  blocked = false
  if (browserName === 'webkit') {
    // Safari keeps the failure for the tab, reloads included: the way out is another tab.
    const other = await page.context().newPage()
    await open(other, 'default')
    await expect(rows(other)).toContainText('export function total')
    return
  }
  await page.getByRole('button', { name: 'Reload the page' }).click()
  await expect(rows(page)).toContainText('export function total')
})

test('its words follow the locale', async ({ page }) => {
  await open(page, 'french', 'light', 'fr')
  await page.getByRole('button', { name: 'Écrire dans le terminal' }).click()
  await expect(page.getByRole('textbox', { name: 'Saisie du terminal' })).toBeFocused()
  await expect(page.getByText('pour sortir')).toBeVisible()
})

test.describe('on a touch screen', () => {
  // Only Chrome lets a test move a finger.
  test.skip(({ browserName }) => browserName !== 'chromium', 'needs the DevTools protocol')
  test.use({ hasTouch: true, viewport: { width: 390, height: 500 } })

  const swipe = async (page: Page, from: number, to: number) => {
    const devtools = await page.context().newCDPSession(page)
    const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', y?: number) =>
      devtools.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: y === undefined ? [] : [{ x: 150, y }],
      })
    await touch('touchStart', from)
    const step = Math.sign(to - from) * 10
    for (let y = from; y !== to; y += step) await touch('touchMove', y + step)
    await touch('touchEnd')
  }

  test('a finger scrolls the program, not the page, and a tap does not press', async ({ page }) => {
    await open(page, 'keys')
    await page.evaluate(() => {
      document.body.style.minHeight = '3000px'
    })
    await swipe(page, 200, 100)
    // Without the mouse, a full-screen program gets arrows: down, as the finger went up.
    await expect.poll(async () => (await received(page)).length).toBeGreaterThan(3)
    expect(new Set(await received(page))).toEqual(new Set(['\x1b[B']))
    expect(await page.evaluate(() => window.scrollY)).toBe(0)

    const before = (await received(page)).length
    await page.touchscreen.tap(150, 150)
    await expect(field(page)).not.toBeFocused()
    expect(await received(page)).toHaveLength(before)
  })
})
