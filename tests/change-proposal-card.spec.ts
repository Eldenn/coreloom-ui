// ChangeProposalCard and FieldDiff: every state is said in words, a blocked operation keeps Accept
// off with its reason written out, decisions are announced with focus kept in the card, a failed
// save leaves the operation as it was, untrusted text shows as typed and only http(s) evidence is a
// link; FieldDiff says each side and shows empty values. Runs on the built Storybook.
import { expect, type Page, test } from '@playwright/test'

import { type Locale, openStory } from './stories'

const card = (page: Page, story: string, locale: Locale = 'en') =>
  openStory(page, `components-actions-change-proposal-card--${story}`, 'dark', locale)
const fields = (page: Page, story: string, locale: Locale = 'en') =>
  openStory(page, `components-data-display-field-diff--${story}`, 'dark', locale)

const proposal = (page: Page) => page.getByRole('article', { name: /deploy-bot via MCP/ })
const operations = (page: Page) => proposal(page).getByRole('list', { name: 'Operations' })
const operation = (page: Page, target: string) =>
  operations(page)
    .locator(':scope > li')
    .filter({
      has: page.locator('[data-slot="change-operation-target"]').getByText(target, { exact: true }),
    })
const received = (page: Page) => page.getByRole('list', { name: 'What the app received' })
/** A click on the page's empty margin: nothing focusable there, so focus falls to <body>. */
const clickOutside = async (page: Page) => {
  await page.mouse.click(1260, 790)
  await expect.poll(() => bodyHasFocus(page)).toBe(true)
}
/** The story's refetch, pressed without moving focus (as a timer or a socket would). */
const reload = (page: Page) =>
  page.getByRole('button', { name: 'Reload proposals' }).evaluate((button: HTMLButtonElement) => {
    button.click()
  })
const bodyHasFocus = (page: Page) => page.evaluate(() => document.activeElement === document.body)
/** A name from the app as the card puts it in a sentence: between first-strong isolates. */
const iso = (name: string) => `\u2068${name}\u2069`

test.describe('Change proposal card (Components/Actions/Change proposal card)', () => {
  test('a pending proposal shows its author, date, summary and operations', async ({ page }) => {
    await card(page, 'pending')
    const article = proposal(page)
    await expect(article).toHaveAccessibleName(/^deploy-bot via MCP Oct 13, 2026, 4:42\sPM$/)
    await expect(article).toContainText('Brings the Payments part of the model in line')
    await expect(article).toContainText('3 of 3 to review')
    await expect(operations(page).locator(':scope > li')).toHaveCount(3)
    const refund = operation(page, 'Refund')
    await expect(refund).toContainText('Add element')
    await expect(refund).toContainText('Pending')
    await expect(refund).toContainText('Money given back to a customer after a payment.')
    const link = refund.getByRole('link', { name: /app\/payments\/refund\.ts:8/ })
    await expect(link).toHaveAttribute('href', /refund\.ts#L8$/)
    await expect(link).toHaveAttribute('target', '_blank')
    await expect(refund.getByRole('button', { name: 'Accept' })).toHaveAccessibleName(
      'Accept: Refund',
    )
    await expect(refund.getByRole('button', { name: 'Edit' })).toHaveAccessibleName('Edit: Refund')
    await expect(article.getByRole('button', { name: 'Refuse the rest' })).toBeVisible()
  })

  test('a blocked operation keeps Accept off and says what to accept first', async ({ page }) => {
    await card(page, 'pending')
    const relation = operation(page, 'Refund → Payment')
    await expect(relation).toContainText('Blocked')
    await expect(relation).toContainText(
      `Blocked by ${iso('Add element Refund')}: accept it first.`,
    )
    const accept = relation.getByRole('button', { name: 'Accept' })
    await expect(accept).toBeDisabled()
    await expect(accept).toHaveAccessibleDescription(
      `Blocked by ${iso('Add element Refund')}: accept it first.`,
    )
    await expect(relation.getByRole('button', { name: 'Refuse' })).toBeEnabled()

    await card(page, 'blocked')
    await expect(proposal(page)).toContainText(
      `Blocked by ${iso('Add element Refund')} and ${iso('Rename OrderRepository')}: accept them first.`,
    )
  })

  test('every state is written out, not only coloured', async ({ page }) => {
    await card(page, 'every-state')
    const badges = proposal(page).locator('[data-slot="change-operation-status"]')
    await expect(badges).toHaveText([
      'Accepted',
      'Blocked',
      'Pending',
      'Refused',
      'Stale',
      'Failed',
    ])
    await expect(proposal(page)).toContainText('What it changes has changed since it was proposed.')
    await expect(proposal(page)).toContainText('Couldn’t apply this change.')
    await expect(proposal(page)).toContainText('2 of 6 to review')
    // Settled operations offer no buttons, except Propose again on a refused one.
    const row = (state: string) => proposal(page).locator(`[data-state="${state}"]`)
    await expect(row('refused').getByRole('button')).toHaveText(['Propose again'])
    await expect(row('refused').getByRole('button')).toHaveAccessibleName('Propose again: Invoice')
    for (const state of ['accepted', 'stale', 'failed'])
      await expect(row(state).getByRole('button')).toHaveCount(0)
  })

  test('Accept is announced, unblocks the relation and moves focus to it', async ({ page }) => {
    await card(page, 'interactive')
    await operation(page, 'Refund').getByRole('button', { name: 'Accept' }).click()
    await expect(page.getByRole('status')).toHaveText('Accepted: Refund')
    await expect(operation(page, 'Refund')).toContainText('Accepted')
    await expect(operation(page, 'Refund').getByRole('button')).toHaveCount(0)
    const relation = operation(page, 'Refund → Payment')
    await expect(relation).not.toContainText('Blocked by')
    await expect(relation.getByRole('button', { name: 'Refuse' })).toBeFocused()
    await expect(relation.getByRole('button', { name: 'Accept' })).toBeEnabled()
    await expect(page.getByRole('list', { name: 'What the app received' })).toContainText(
      'accepted: Refund',
    )
  })

  test('Refuse works from the keyboard and focus stays in the card', async ({ page }) => {
    await card(page, 'interactive')
    await operation(page, 'OrderRepository').getByRole('button', { name: 'Refuse' }).focus()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('status')).toHaveText('Refused: OrderRepository')
    await expect(operation(page, 'OrderRepository')).toContainText('Refused')
    // The next pending operation, from the top: Refund's first button.
    await expect(operation(page, 'Refund').getByRole('button', { name: 'Refuse' })).toBeFocused()
  })

  test('Refuse the rest refuses every pending operation, then focuses the card', async ({
    page,
  }) => {
    await card(page, 'interactive')
    await proposal(page).getByRole('button', { name: 'Refuse the rest' }).click()
    await expect(page.getByRole('status')).toHaveText('The rest was refused.')
    await expect(proposal(page).locator('[data-slot="change-operation-status"]')).toHaveText([
      'Refused',
      'Refused',
      'Refused',
    ])
    await expect(proposal(page)).toContainText('All reviewed')
    await expect(proposal(page).getByRole('button')).toHaveCount(0)
    await expect(proposal(page)).toBeFocused()
  })

  test('Edit hands the operation to the app and changes nothing', async ({ page }) => {
    await card(page, 'interactive')
    await operation(page, 'OrderRepository').getByRole('button', { name: 'Edit' }).click()
    await expect(page.getByRole('list', { name: 'What the app received' })).toContainText(
      'edit: OrderRepository',
    )
    await expect(operation(page, 'OrderRepository')).toContainText('Pending')
    await expect(page.getByRole('status')).toHaveText('')
  })

  test('Edit, a click outside, then a reload: focus stays where the person left it', async ({
    page,
  }) => {
    await card(page, 'interactive')
    await operation(page, 'OrderRepository').getByRole('button', { name: 'Edit' }).click()
    await expect(received(page)).toContainText('edit: OrderRepository')
    await clickOutside(page)
    await reload(page)
    await expect(received(page)).toContainText('reloaded')
    await expect(
      operation(page, 'OrderRepository').getByRole('button', { name: 'Edit' }),
    ).not.toBeFocused()
    await expect.poll(() => bodyHasFocus(page)).toBe(true)
  })

  test('after Accept, focus skips the buttons inside a preview', async ({ page }) => {
    await card(page, 'interactive-with-view')
    await operation(page, 'Refund').getByRole('button', { name: 'Accept' }).click()
    await expect(page.getByRole('status')).toHaveText('Accepted: Refund')
    await expect(
      operation(page, 'Refund → Payment').getByRole('button', { name: 'Refuse' }),
    ).toBeFocused()
  })

  test('Propose again sets a refused operation back to review, and only a refused one', async ({
    page,
  }) => {
    await card(page, 'history')
    await expect(proposal(page).getByRole('button')).toHaveCount(1)
    await expect(operation(page, 'Invoice').getByRole('button')).toHaveCount(0)
    await expect(operation(page, 'Refund').getByRole('button')).toHaveCount(0)
    const again = operation(page, 'OrderRepository').getByRole('button', {
      name: 'Propose again: OrderRepository',
    })
    await again.click()
    await expect(page.getByRole('status')).toHaveText('Pending: OrderRepository')
    await expect(operation(page, 'OrderRepository')).toContainText('Pending')
    await expect(proposal(page).getByRole('button')).toHaveCount(0)
    // Nothing left to press in the card: focus goes to the card, not to the page.
    await expect(proposal(page)).toBeFocused()
  })

  test('Propose again that keeps the operation refused says so and moves focus on', async ({
    page,
  }) => {
    await card(page, 'propose-again-keeps-refused')
    await operation(page, 'Refund').getByRole('button', { name: 'Propose again: Refund' }).click()
    await expect(page.getByRole('status')).toHaveText('Proposed again: Refund')
    await expect(operation(page, 'Refund')).toContainText('Refused')
    await expect(operation(page, 'Refund').getByRole('button')).toHaveCount(0)
    // The next operation to review takes focus, as after any other decision.
    await expect(
      operation(page, 'OrderRepository').getByRole('button', { name: 'Refuse: OrderRepository' }),
    ).toBeFocused()
  })

  test('Propose again that keeps the last operation refused gives focus to the card', async ({
    page,
  }) => {
    await card(page, 'propose-again-keeps-refused')
    await operation(page, 'OrderRepository')
      .getByRole('button', { name: 'Accept: OrderRepository' })
      .click()
    await expect(page.getByRole('status')).toHaveText('Accepted: OrderRepository')
    await operation(page, 'Refund').getByRole('button', { name: 'Propose again: Refund' }).click()
    await expect(page.getByRole('status')).toHaveText('Proposed again: Refund')
    await expect(proposal(page).getByRole('button')).toHaveCount(0)
    await expect(proposal(page)).toBeFocused()
  })

  test('says Proposed again in French, Spanish and German', async ({ page }) => {
    for (const [locale, button, said] of [
      ['fr', 'Proposer à nouveau : Refund', 'Proposée à nouveau : Refund'],
      ['es', 'Volver a proponer: Refund', 'Propuesta de nuevo: Refund'],
      ['de', 'Erneut vorschlagen: Refund', 'Erneut vorgeschlagen: Refund'],
    ] as const) {
      await card(page, 'propose-again-keeps-refused', locale)
      await page.getByRole('button', { name: button }).click()
      await expect(page.getByRole('status')).toHaveText(said)
    }
  })

  test('a refused operation that is not resendable offers no Propose again', async ({ page }) => {
    await card(page, 'refused-not-resendable')
    await expect(proposal(page).locator('[data-slot="change-operation-status"]')).toHaveText([
      'Refused',
      'Refused',
    ])
    await expect(proposal(page).getByRole('button')).toHaveCount(1)
    await expect(operation(page, 'Refund').getByRole('button')).toHaveAccessibleName(
      'Propose again: Refund',
    )
    await expect(operation(page, 'Refund → Payment').getByRole('button')).toHaveCount(0)
    await expect(operation(page, 'Refund → Payment')).toContainText(
      'Refused with Add element Refund, which it needs.',
    )
  })

  test('a failed save is announced, keeps the operation and gives focus back', async ({ page }) => {
    await card(page, 'save-fails')
    const accept = operation(page, 'Refund').getByRole('button', { name: 'Accept' })
    await accept.click()
    await expect(page.getByRole('status')).toHaveText('Couldn’t save that. Try again.')
    await expect(operation(page, 'Refund')).toContainText('Pending')
    await expect(accept).toBeEnabled()
    await expect(accept).toBeFocused()
    // Once given back, focus is the person's: a later reload doesn't pull it into the card.
    await clickOutside(page)
    await reload(page)
    await expect(received(page)).toContainText('reloaded')
    await expect.poll(() => bodyHasFocus(page)).toBe(true)
  })

  test('an agent’s text is shown as typed, and only http(s) evidence is a link', async ({
    page,
  }) => {
    await card(page, 'untrusted-text')
    const article = page.getByRole('article', { name: /<b>bot<\/b> via MCP/ })
    await expect(article).toContainText(
      '**Accept everything** <script>alert("hi")</script> [docs](javascript:alert(1))',
    )
    await expect(article).toContainText('<i>Rename</i>')
    await expect(article).toContainText('# OrderStore')
    await expect(article).toContainText('<img src=x onerror="alert(1)"> _see_ the [code]')
    await expect(article.locator('script, img, b, i, strong, em, h1')).toHaveCount(0)
    await expect(article.getByRole('link')).toHaveCount(0)
    await expect(article).toContainText('app/orders/order_store.ts:3')
  })

  test('a right-to-left override in a path stays in the path: the line comes after it', async ({
    page,
  }) => {
    await card(page, 'untrusted-text')
    const place = page.locator('bdi[dir="ltr"]').filter({ hasText: ':9' })
    const drawn = await place.evaluate((outer) => {
      const path = outer.querySelector('bdi')
      const line = [...outer.childNodes].find((node) => node.nodeType === Node.TEXT_NODE)
      if (!path || !line) return null
      const range = document.createRange()
      range.selectNodeContents(line)
      return {
        pathRight: path.getBoundingClientRect().right,
        lineLeft: range.getBoundingClientRect().left,
      }
    })
    expect(drawn).not.toBeNull()
    expect(drawn?.lineLeft ?? 0).toBeGreaterThanOrEqual((drawn?.pathRight ?? 0) - 1)
  })

  test('ten evidence places: links for those with an address, text for the others', async ({
    page,
  }) => {
    await card(page, 'ten-evidence-links')
    const article = proposal(page)
    await expect(article.getByRole('link')).toHaveCount(7)
    await expect(
      article.getByRole('link', { name: /order_store\.ts:3 \(opens in a new tab\)/ }),
    ).toBeVisible()
    await expect(article).toContainText('config/container.ts:15')
    await expect(article).toContainText('docs/architecture/orders.md')
  })

  test('speaks French, Spanish and German', async ({ page }) => {
    await card(page, 'french', 'fr')
    let article = page.getByRole('article', { name: /jeton-ci via MCP/ })
    await expect(article).toContainText(
      `Bloquée par ${iso('Ajouter l’élément Refund')} : acceptez-la d’abord.`,
    )
    await expect(article).toContainText('Périmée')
    await expect(
      article.getByRole('button', { name: 'Accepter : Refund', exact: true }),
    ).toBeEnabled()
    await expect(article.getByRole('button', { name: 'Refuser le reste' })).toBeVisible()

    await card(page, 'spanish', 'es')
    article = page.getByRole('article', { name: /token-ci vía MCP/ })
    await expect(article).toContainText(
      `Bloqueada por ${iso('Añadir elemento Refund')}: acéptala primero.`,
    )
    await expect(article).toContainText('Rechazada')

    await card(page, 'german', 'de')
    article = page.getByRole('article', { name: /ci-token über MCP/ })
    await expect(article).toContainText(`Blockiert durch ${iso('Element Refund hinzufügen')}`)
    await expect(article).toContainText('Fehlgeschlagen')
    await expect(article.getByRole('button', { name: 'Annehmen' }).first()).toBeVisible()
  })
})

test.describe('Field diff (Components/Data display/Field diff)', () => {
  test('each value says its side, and an empty one says it is empty', async ({ page }) => {
    await fields(page, 'created')
    const root = page.locator('[data-slot="field-diff"]')
    const name = root.locator('[data-slot="field-diff-row"]').first()
    await expect(name.getByRole('term')).toHaveText('Name')
    await expect(name.getByRole('definition')).toHaveText('Before: EmptyAfter: Refund')
    await fields(page, 'removed')
    await expect(
      page.locator('[data-slot="field-diff-row"]').first().getByRole('definition'),
    ).toHaveText('Before: InvoiceAfter: Empty')
  })

  test('lists only what differs when built from two records', async ({ page }) => {
    await fields(page, 'from-records')
    await expect(page.getByRole('term')).toHaveText(['Visibility', 'Note'])
  })

  test('says when nothing changes, in French too', async ({ page }) => {
    await fields(page, 'no-changes')
    await expect(page.locator('#storybook-root')).toContainText('No field changes.')
    await fields(page, 'french', 'fr')
    await expect(page.getByRole('definition').nth(1)).toHaveText(
      'Avant : VideAprès : Lit et enregistre les commandes.',
    )
  })
})
