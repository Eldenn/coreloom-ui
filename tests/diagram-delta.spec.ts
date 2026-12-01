// UmlDiagram delta: what changed between two versions, marked on each side. Elements and lines say
// their change in their accessible name (so it is never in colour alone), badges carry an icon and
// are never buttons, sequence diagrams say the changes in their steps list, a thumbnail keeps the
// marks, and the words follow the locale. Runs on the built Storybook.
import { expect, type Page, test } from '@playwright/test'

import { openStory } from './stories'

const diagram = (page: Page, story: string, locale: 'en' | 'fr' = 'en') =>
  openStory(page, `components-diagrams-uml-diagram--${story}`, 'dark', locale)

const marks = (page: Page) => page.locator('[data-slot="uml-delta"]')

test.describe('UML diagram delta (Components/Diagrams/UML diagram)', () => {
  test('each element says its change after its own words', async ({ page }) => {
    await diagram(page, 'delta')
    const before = page.getByRole('application', { name: 'Before' })
    const after = page.getByRole('application', { name: 'After' })
    await expect(before.getByRole('group', { name: /^Class: Invoice.*\. Removed$/ })).toHaveCount(1)
    await expect(after.getByRole('group', { name: /^Class: Refund.*\. Added$/ })).toHaveCount(1)
    await expect(after.getByRole('group', { name: /^Class: Order.*\. Changed$/ })).toHaveCount(1)
    // An element without a mark says nothing more.
    await expect(after.getByRole('group', { name: /^Class: Payment.*\.$/ })).toHaveCount(0)
  })

  test('each line says its change, and gets a badge too', async ({ page }) => {
    await diagram(page, 'delta')
    await expect(
      page.locator(
        '.react-flow__edge[aria-label="Customer is associated with Payment: pays. Rewired"]',
      ),
    ).toHaveCount(1)
    await expect(
      page.locator('.react-flow__edge[aria-label="Order is associated with Invoice. Removed"]'),
    ).toHaveCount(1)
    // Four marks a side: two elements and two lines.
    await expect(marks(page)).toHaveCount(8)
    await expect(marks(page).and(page.locator('[data-change="removed"]'))).toHaveCount(2)
    await expect(page.getByRole('button', { name: /Added|Removed/ })).toHaveCount(0)
  })

  test('a state diagram marks moved states and rewired transitions', async ({ page }) => {
    await diagram(page, 'delta-state')
    await expect(page.getByRole('group', { name: /^State: Archived.*\. Moved$/ })).toHaveCount(2)
    await expect(page.locator('.react-flow__edge[aria-label$=". Rewired"]')).toHaveCount(4)
    await expect(page.locator('[data-change="moved"]')).toHaveCount(2)
  })

  test('a sequence diagram says its changes in the steps list', async ({ page }) => {
    await diagram(page, 'delta-sequence')
    const after = page.getByRole('region', { name: 'After' })
    await expect(after.getByText('Participants that changed')).toBeAttached()
    await expect(after.getByText('Payments: Added')).toBeAttached()
    await expect(
      after.getByRole('listitem').filter({ hasText: /^Added: API to Payments/ }),
    ).toHaveCount(1)
    await expect(
      after.getByRole('listitem').filter({ hasText: /^Added: Note on Web app and API/ }),
    ).toHaveCount(1)
    const before = page.getByRole('region', { name: 'Before' })
    await expect(
      before.getByRole('listitem').filter({ hasText: /^Removed: Web app to Shopper/ }),
    ).toHaveCount(1)
    // Badges on a participant and on its steps, both sides.
    await expect(marks(page)).toHaveCount(7)
  })

  test('a thumbnail keeps the marks', async ({ page }) => {
    await diagram(page, 'delta-preview')
    await expect(marks(page)).toHaveCount(4)
    await expect(page.getByRole('button')).toHaveCount(0)
  })

  test('the changes speak French', async ({ page }) => {
    await diagram(page, 'french-delta', 'fr')
    await expect(
      page
        .getByRole('application', { name: 'Après' })
        .getByRole('group', { name: /^Classe : Refund.*\. Ajouté$/ }),
    ).toHaveCount(1)
  })
})
