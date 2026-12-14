// The UML diagram's shared model entries: offered on a C4 diagram, ignored on any other kind
// (no menu without the app's own entries, no Open detailed view), and how a double click and
// the canvas's zoom behave with `onElementOpen`.
import { describe, expect, it, vi } from 'vitest'

import { canvasMenu } from '@/components/ui/uml-diagram-context'
import { modelCanvas } from '@/components/ui/uml-diagram-model'
import { en } from '@/lib/i18n'
import type { C4Diagram, ClassDiagram } from '@/lib/uml'

const C4: C4Diagram = {
  kind: 'c4',
  level: 'container',
  elements: [
    { id: 'customer', kind: 'person', label: 'Customer' },
    { id: 'api', kind: 'container', label: 'API' },
  ],
  relations: [],
}

const CLASSES: ClassDiagram = { kind: 'class', classes: [{ id: 'Order' }], relations: [] }

const menuOf = (diagram: C4Diagram | ClassDiagram, editable = true) =>
  canvasMenu({
    diagram,
    editable,
    graph: null,
    rename: { start: vi.fn() },
    messages: en,
    linked: ['api', 'Order'],
    onSheetOpen: vi.fn(),
    onElementOpen: vi.fn(),
    onRemoveFromView: vi.fn(),
    onDelete: vi.fn(),
  })

const labels = (menu: ReturnType<typeof menuOf>, id: string) =>
  menu.lists({ type: 'element', id, label: id }).own.map((a) => a.label)

describe('the shared model entries of the context menu', () => {
  it('open a menu on a C4 diagram, with Open detailed view on a container', () => {
    const menu = menuOf(C4)
    expect(menu.enabled).toBe(true)
    expect(labels(menu, 'api')).toEqual(['Open detailed view', 'Open sheet', 'Remove from view'])
    expect(labels(menu, 'customer')).toEqual(['Delete'])
  })

  it('keep Open entries on a drawing to read, not Remove from view', () => {
    expect(labels(menuOf(C4, false), 'api')).toEqual(['Open detailed view', 'Open sheet'])
  })

  it('are ignored on another kind of diagram: no menu without the app’s entries', () => {
    const menu = menuOf(CLASSES)
    expect(menu.enabled).toBe(false)
    expect(labels(menu, 'Order')).toEqual(['Delete'])
  })
})

describe('modelCanvas', () => {
  const base = {
    preview: false,
    rename: vi.fn(),
    renames: false,
    positionOf: () => null,
    linked: ['api'],
    onSheetOpen: vi.fn(),
  }

  it('opens a C4 container on a double click and stops the zoom on double click', () => {
    const onElementOpen = vi.fn()
    const rename = vi.fn()
    const canvas = modelCanvas({ ...base, diagram: C4, onElementOpen, rename })
    canvas.onNodeDoubleClick(null, { id: 'api' })
    canvas.onNodeDoubleClick(null, { id: 'customer' })
    expect(onElementOpen).toHaveBeenCalledWith('api')
    expect(rename).toHaveBeenCalledWith('customer')
    expect(canvas.zoomOnDoubleClick).toBe(false)
    expect(canvas.linked).toEqual(['api'])
  })

  it('leaves another kind of diagram as it was: rename, zoom, no marks', () => {
    const onElementOpen = vi.fn()
    const rename = vi.fn()
    const canvas = modelCanvas({ ...base, diagram: CLASSES, onElementOpen, rename })
    canvas.onNodeDoubleClick(null, { id: 'Order' })
    expect(onElementOpen).not.toHaveBeenCalled()
    expect(rename).toHaveBeenCalledWith('Order')
    expect(canvas.zoomOnDoubleClick).toBe(true)
    expect(canvas.linked).toBeUndefined()
    expect(canvas.scope.onSheetOpen).toBeUndefined()
  })

  it('hands a drop the position of frames on the drawing', () => {
    const onModelElementDrop = vi.fn()
    const positionOf = vi.fn(() => ({ x: 5, y: 6 }))
    const canvas = modelCanvas({ ...base, diagram: C4, onModelElementDrop, positionOf })
    canvas.onDrop?.('db', { x: 1, y: 2 })
    expect(onModelElementDrop).toHaveBeenCalledWith('db', { x: 1, y: 2 }, positionOf)
  })
})
