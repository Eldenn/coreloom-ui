// A C4 view linked to a model the app shares between views: the mark on linked elements, the
// context menu's Open detailed view, Open sheet and Remove from view (from the keyboard too), a
// double click that opens a system or a container, the breadcrumb, and the Diagram Editor's Model
// elements palette (Add from the keyboard, with or without relations, a drag, search and filter).
// Runs on the built Storybook, in the dark theme.
import { expect, type Page, test } from '@playwright/test'

import { openStory } from './stories'

const ACTIONS = 'components-diagrams-uml-diagram--model-actions'
const EDITOR = 'blocks-diagrams-diagram-editor--shared-model'

const open = (page: Page, id: string) => openStory(page, id, 'dark')
const canvas = (page: Page) => page.getByRole('application', { name: /C4 diagram/ })
const box = (page: Page, name: RegExp) => canvas(page).getByRole('group', { name })
const menu = (page: Page) => page.getByRole('menu')
const palette = (page: Page) => page.getByRole('group', { name: 'Model elements' })
const said = (page: Page) => page.getByTestId('model-events')

test.describe('Shared model on a drawing (Components/Diagrams/UML diagram)', () => {
  test('a linked element says so in its name and carries a mark', async ({ page }) => {
    await open(page, ACTIONS)
    const api = box(page, /^Container: API/)
    await expect(api).toHaveAccessibleName('Container: API, Go. In the shared model')
    await expect(api.getByRole('button', { name: 'Open the sheet of API' })).toBeVisible()
  })

  test('the menu of a container opens its view or its sheet, from the keyboard', async ({
    page,
  }) => {
    await open(page, ACTIONS)
    await box(page, /^Container: API/).focus()
    await page.keyboard.press('Shift+F10')
    await expect(menu(page)).toHaveAccessibleName('API')
    await expect(menu(page).getByRole('menuitem')).toHaveText([
      'Open detailed view',
      'Open sheet',
      'Remove from view',
    ])
    // Home: the first entry, whichever one the engine focused on opening.
    await page.keyboard.press('Home')
    await page.keyboard.press('ArrowDown')
    await expect(menu(page).getByRole('menuitem', { name: 'Open sheet' })).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(menu(page)).toHaveCount(0)
    await expect(page.getByRole('status')).toHaveText('Open the sheet of api')
  })

  test('a person has no detailed view', async ({ page }) => {
    await open(page, ACTIONS)
    await box(page, /^Person: Personal customer/).focus()
    await page.keyboard.press('Shift+F10')
    await expect(menu(page).getByRole('menuitem')).toHaveText(['Open sheet', 'Remove from view'])
  })

  test('Remove from view hands the id back, and focus stays on the drawing', async ({ page }) => {
    await open(page, ACTIONS)
    const api = box(page, /^Container: API/)
    await api.focus()
    await page.keyboard.press('Shift+F10')
    await menu(page).getByRole('menuitem', { name: 'Remove from view' }).click()
    await expect(api).toHaveCount(0)
    await expect(page.getByRole('status')).toHaveText('Removed api from the view')
    await expect(canvas(page)).toBeFocused()
  })

  test('a double click on a container opens it; the mark opens the sheet', async ({ page }) => {
    await open(page, ACTIONS)
    const api = box(page, /^Container: API/)
    await api.getByText('API', { exact: true }).dblclick()
    await expect(page.getByRole('status')).toHaveText('Open the view inside api')
    await api.getByRole('button', { name: 'Open the sheet of API' }).click()
    await expect(page.getByRole('status')).toHaveText('Open the sheet of api')
  })
})

test.describe('Shared model in the editor (Blocks/Diagrams/Diagram editor)', () => {
  test('the breadcrumb sits above the top bar', async ({ page }) => {
    await open(page, EDITOR)
    const crumbs = page.getByRole('navigation', { name: 'Breadcrumb' })
    await expect(crumbs.getByRole('link', { name: 'System context' })).toBeVisible()
    await expect(crumbs).toContainText('Internet banking: containers')
  })

  test('Add from the keyboard puts an element and its relations in the view', async ({ page }) => {
    await open(page, EDITOR)
    await expect(
      palette(page).getByRole('button', { name: 'Single-page app: in view' }),
    ).toHaveAttribute('aria-disabled', 'true')
    const add = palette(page).getByRole('button', { name: 'Add Database to the view' })
    await add.focus()
    await page.keyboard.press('Enter')
    await expect(box(page, /^Container: Database/)).toHaveAccessibleName(
      'Container: Database, PostgreSQL, Database. In the shared model',
    )
    await expect(
      canvas(page).getByRole('group', { name: /^API uses Database: Reads and writes/ }),
    ).toHaveCount(1)
    await expect(said(page)).toHaveText('Added db with 1 relations')
    await expect(page.getByText('Database added to the view with 1 relation')).toBeVisible()
    // The button stays where focus was, and now says the element is in the view.
    const there = palette(page).getByRole('button', { name: 'Database: in view' })
    await expect(there).toBeFocused()
    await expect(there).toHaveAttribute('aria-disabled', 'true')
  })

  test('without its relations, the element comes alone', async ({ page }) => {
    await open(page, EDITOR)
    const option = palette(page).getByRole('checkbox', { name: /Also add its relations/ })
    await option.focus()
    await page.keyboard.press('Space')
    await expect(option).not.toBeChecked()
    await palette(page).getByRole('button', { name: 'Add Events to the view' }).click()
    await expect(box(page, /^Container: Events/)).toHaveCount(1)
    await expect(canvas(page).getByRole('group', { name: /Publishes to/ })).toHaveCount(0)
    await expect(said(page)).toHaveText('Added events with 0 relations')
  })

  test('an element dragged onto the drawing lands there', async ({ page }) => {
    await open(page, EDITOR)
    const row = palette(page).getByRole('listitem').filter({ hasText: 'E-mail system' })
    await row.dragTo(canvas(page), { targetPosition: { x: 120, y: 120 } })
    await expect(box(page, /^Software System: E-mail system/)).toHaveCount(1)
    await expect(said(page)).toHaveText('Added mail with 0 relations')
  })

  test('search and the kind filter narrow the list', async ({ page }) => {
    await open(page, EDITOR)
    const rows = palette(page).getByRole('listitem')
    await palette(page).getByRole('searchbox', { name: 'Search the model' }).fill('react')
    await expect(rows).toHaveCount(2)
    await palette(page).getByRole('searchbox', { name: 'Search the model' }).fill('zzz')
    await expect(palette(page)).toContainText('No element matches “zzz”.')
    await palette(page).getByRole('searchbox', { name: 'Search the model' }).fill('')
    await palette(page).getByRole('combobox', { name: 'Kind' }).selectOption('system')
    await expect(rows).toHaveCount(3)
  })

  test('Remove from view takes the box out of the text and tells the app', async ({ page }) => {
    await open(page, EDITOR)
    const api = box(page, /^Container: API/)
    await api.focus()
    await page.keyboard.press('Shift+F10')
    await expect(menu(page).getByRole('menuitem')).toHaveText([
      'Open detailed view',
      'Open sheet',
      'Rename',
      'Duplicate',
      'Remove from view',
    ])
    await menu(page).getByRole('menuitem', { name: 'Remove from view' }).click()
    await expect(api).toHaveCount(0)
    await expect(said(page)).toHaveText('Removed api from the view; the model keeps it')
    await expect(page.getByText('API removed from the view; it stays in the model')).toBeVisible()
    // The palette offers it again.
    await expect(palette(page).getByRole('button', { name: 'Add API to the view' })).toBeVisible()
  })

  test('a double click on a container opens it instead of renaming it', async ({ page }) => {
    await open(page, EDITOR)
    await box(page, /^Container: API/)
      .getByText('API', { exact: true })
      .dblclick()
    await expect(said(page)).toHaveText('Open the view inside api')
    await expect(page.getByRole('textbox', { name: /^Rename/ })).toHaveCount(0)
  })

  test('an empty model says so', async ({ page }) => {
    await open(page, 'blocks-diagrams-diagram-editor--model-palette-empty')
    await expect(palette(page)).toContainText('No elements in the model yet.')
  })
})
