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
    .filter({ has: page.getByText(target, { exact: true }) })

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
    await expect(refund.getByRole('button', { name: 'Accept' })).toHaveAccessibleDescription(
      /Add element\s*Refund/,
    )
    await expect(article.getByRole('button', { name: 'Refuse the rest' })).toBeVisible()
  })

  test('a blocked operation keeps Accept off and says what to accept first', async ({ page }) => {
    await card(page, 'pending')
    const relation = operation(page, 'Refund → Payment')
    await expect(relation).toContainText('Blocked')
    await expect(relation).toContainText('Blocked by Add element Refund: accept it first.')
    const accept = relation.getByRole('button', { name: 'Accept' })
    await expect(accept).toBeDisabled()
    await expect(accept).toHaveAccessibleDescription(/Blocked by Add element Refund/)
    await expect(relation.getByRole('button', { name: 'Refuse' })).toBeEnabled()

    await card(page, 'blocked')
    await expect(proposal(page)).toContainText(
      'Blocked by Add element Refund and Rename OrderRepository: accept them first.',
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
    // Settled operations offer no buttons.
    await expect(operation(page, 'Invoice').getByRole('button')).toHaveCount(0)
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

  test('a failed save is announced, keeps the operation and gives focus back', async ({ page }) => {
    await card(page, 'save-fails')
    const accept = operation(page, 'Refund').getByRole('button', { name: 'Accept' })
    await accept.click()
    await expect(page.getByRole('status')).toHaveText('Couldn’t save that. Try again.')
    await expect(operation(page, 'Refund')).toContainText('Pending')
    await expect(accept).toBeEnabled()
    await expect(accept).toBeFocused()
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
      'Bloquée par Ajouter l’élément Refund : acceptez-la d’abord.',
    )
    await expect(article).toContainText('Périmée')
    await expect(article.getByRole('button', { name: 'Accepter' }).first()).toBeEnabled()
    await expect(article.getByRole('button', { name: 'Refuser le reste' })).toBeVisible()

    await card(page, 'spanish', 'es')
    article = page.getByRole('article', { name: /token-ci vía MCP/ })
    await expect(article).toContainText('Bloqueada por Añadir elemento Refund: acéptala primero.')
    await expect(article).toContainText('Rechazada')

    await card(page, 'german', 'de')
    article = page.getByRole('article', { name: /ci-token über MCP/ })
    await expect(article).toContainText('Blockiert durch Element Refund hinzufügen')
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
