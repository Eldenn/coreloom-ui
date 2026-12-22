// A C4 view linked to a model the app shares between views: the mark on linked elements, the
// context menu's Open detailed view, Open sheet and Remove from view (from the keyboard too), a
// double click that opens a system or a container, the breadcrumb, and the Diagram Editor's Model
// elements palette (Add from the keyboard, with or without relations, a drag, search and filter),
// and the same props handed through the Diagram Workspace to its open view.
// Runs on the built Storybook, in the dark theme.
import { expect, type Page, test } from '@playwright/test'

import { openStory } from './stories'

const ACTIONS = 'components-diagrams-uml-diagram--model-actions'
const EDITOR = 'blocks-diagrams-diagram-editor--shared-model'
const WORKSPACE = 'blocks-diagrams-diagram-workspace--shared-model'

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

  test('an element dropped into its boundary lands where it was dropped', async ({ page }) => {
    await open(page, EDITOR)
    // Take the API out of the view, then drop it back from the palette at a known point.
    await box(page, /^Container: API/).focus()
    await page.keyboard.press('Shift+F10')
    await menu(page).getByRole('menuitem', { name: 'Remove from view' }).click()
    await expect(box(page, /^Container: API/)).toHaveCount(0)
    const area = await canvas(page).boundingBox()
    if (!area) throw new Error('No canvas')
    // Into the Internet banking boundary, near its bottom right corner.
    const before = await page.locator('.react-flow__node[data-id="banking"]').boundingBox()
    if (!before) throw new Error('No boundary')
    const target = {
      x: Math.round(before.x - area.x + before.width - 40),
      y: Math.round(before.y - area.y + before.height - 30),
    }
    const dropped = await toFlow(page, { x: area.x + target.x, y: area.y + target.y })
    const row = palette(page).getByRole('listitem').filter({ hasText: /^API/ })
    await row.dragTo(canvas(page), { targetPosition: target })
    const api = box(page, /^Container: API/)
    await expect(api).toHaveCount(1)
    await expect(said(page)).toHaveText('Added api with 2 relations')
    // Its top left corner is 60 left and 20 up of the drop point, in diagram coordinates, even
    // though it sits in the Internet banking boundary (whose positions are relative to it).
    const corner = await api.boundingBox()
    if (!corner) throw new Error('No API box')
    const at = await toFlow(page, { x: corner.x, y: corner.y })
    expect(Math.abs(at.x - (dropped.x - 60))).toBeLessThan(3)
    expect(Math.abs(at.y - (dropped.y - 20))).toBeLessThan(3)
    // And it sits inside the boundary's frame.
    const frame = await page.locator('.react-flow__node[data-id="banking"]').boundingBox()
    if (!frame) throw new Error('No boundary')
    expect(corner.x).toBeGreaterThanOrEqual(frame.x)
    expect(corner.y).toBeGreaterThanOrEqual(frame.y)
    expect(corner.x + corner.width).toBeLessThanOrEqual(frame.x + frame.width)
    expect(corner.y + corner.height).toBeLessThanOrEqual(frame.y + frame.height)
  })

  test('the Delete key and the menu on a selection tell the app what left the view', async ({
    page,
    browserName,
  }) => {
    await open(page, EDITOR)
    await box(page, /^Container: API/).focus()
    await page.keyboard.press('Enter')
    await page.keyboard.press('Delete')
    await expect(box(page, /^Container: API/)).toHaveCount(0)
    await expect(page.getByTestId('model-removed')).toHaveText('Removed from the view: api')
    // Two linked elements selected, then Delete in the menu of one of them.
    await box(page, /^Container: Single-page app/)
      .getByText('Single-page app', { exact: true })
      .click()
    await box(page, /^Person: Personal customer/)
      .getByText('Personal customer', { exact: true })
      // React Flow reads WebKit's user agent as a Mac's: Meta adds to the selection there.
      .click({ modifiers: [browserName === 'webkit' ? 'Meta' : 'ControlOrMeta'] })
    await box(page, /^Person: Personal customer/)
      .getByText('Personal customer', { exact: true })
      .click({ button: 'right' })
    await expect(menu(page)).toHaveAccessibleName('2 selected')
    await menu(page).getByRole('menuitem', { name: 'Delete' }).click()
    await expect(page.getByTestId('model-removed')).toHaveText(
      'Removed from the view: api, customer, spa',
    )
  })

  test('a drop of an element already in the view or unknown says so', async ({ page }) => {
    await open(page, EDITOR)
    const drop = async (id: string) => {
      const data = await page.evaluateHandle((value) => {
        const transfer = new DataTransfer()
        transfer.setData('application/x-coreloom-model-element', value)
        return transfer
      }, id)
      const pane = page.locator('.react-flow__pane')
      await pane.dispatchEvent('dragover', { dataTransfer: data })
      await pane.dispatchEvent('drop', { dataTransfer: data })
    }
    await drop('spa')
    await expect(page.getByText('Single-page app is already in the view')).toBeVisible()
    await drop('ghost')
    await expect(page.getByText('This element can’t be added to this view.')).toBeVisible()
    await expect(said(page)).not.toContainText('Added')
  })

  test('a pasted box doesn’t take a model key: it gets a free id and isn’t linked', async ({
    page,
  }) => {
    await open(page, EDITOR)
    const api = box(page, /^Container: API/)
    await api.focus()
    await page.keyboard.press('Enter')
    await page.keyboard.press('ControlOrMeta+c')
    await page.keyboard.press('Delete')
    await expect(api).toHaveCount(0)
    await canvas(page).focus()
    await page.keyboard.press('ControlOrMeta+v')
    // `api` is reserved (a key of the model): the copy is `api2`, so it isn't marked as linked.
    await expect(api).toHaveAccessibleName('Container: API, Go')
    await expect(palette(page).getByRole('button', { name: 'Add API to the view' })).toBeVisible()
  })
})

test.describe('Shared model through the workspace (Blocks/Diagrams/Diagram workspace)', () => {
  test('the open view has its marks, its breadcrumb and the palette', async ({ page }) => {
    await open(page, WORKSPACE)
    await expect(box(page, /^Container: API/)).toHaveAccessibleName(
      'Container: API, Go. In the shared model',
    )
    const crumbs = page.getByRole('navigation', { name: 'Breadcrumb' })
    await expect(crumbs).toContainText('Containers')
    await expect(palette(page)).toBeVisible()
  })

  test('the menu’s Open sheet tells the app the element and its view', async ({ page }) => {
    await open(page, WORKSPACE)
    await box(page, /^Container: API/).focus()
    await page.keyboard.press('Shift+F10')
    await menu(page).getByRole('menuitem', { name: 'Open sheet' }).click()
    await expect(said(page)).toHaveText('Open the sheet of api (from containers)')
  })

  test('an element added from the palette is told with its view, and marked once saved back', async ({
    page,
  }) => {
    await open(page, WORKSPACE)
    await palette(page).getByRole('button', { name: 'Add Database to the view' }).click()
    await expect(said(page)).toHaveText('Added db to containers with 1 relations')
    // The app works `linked` out again from the new text it got through onDiagramChange.
    await expect(box(page, /^Container: Database/)).toHaveAccessibleName(
      'Container: Database, PostgreSQL, Database. In the shared model',
    )
  })

  test('New diagram offers the app’s templates: a C4 view starts empty', async ({ page }) => {
    await open(page, WORKSPACE)
    await expect(box(page, /^Container: API/)).toBeVisible()
    await page.getByRole('button', { name: 'New diagram' }).click()
    await menu(page).getByRole('menuitem', { name: 'C4 diagram' }).click()
    await expect(page.getByRole('textbox', { name: 'Source' })).toHaveText('C4Context')
  })

  test('another view gets its own marks and no breadcrumb; a double click opens a system', async ({
    page,
  }) => {
    await open(page, WORKSPACE)
    await page
      .getByRole('navigation', { name: 'Views' })
      .getByRole('button', { name: 'Context', exact: true })
      .click()
    await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toHaveCount(0)
    const banking = box(page, /^Software System: Internet banking/)
    await expect(banking).toHaveAccessibleName(/In the shared model$/)
    await banking.getByText('Internet banking', { exact: true }).dblclick()
    await expect(said(page)).toHaveText('Open the view inside banking (from context)')
  })
})

/** A point on the screen in diagram coordinates, from the canvas's pan and zoom now. */
async function toFlow(page: Page, point: { x: number; y: number }) {
  return page.evaluate(({ x, y }) => {
    const root = document.querySelector('.react-flow')
    const view = root?.querySelector('.react-flow__viewport')
    if (!root || !(view instanceof HTMLElement)) throw new Error('No canvas')
    const m = new DOMMatrix(getComputedStyle(view).transform)
    const r = root.getBoundingClientRect()
    return { x: (x - r.left - m.e) / m.a, y: (y - r.top - m.f) / m.a }
  }, point)
}
