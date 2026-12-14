// Reserved ids: the keys of a model an app shares between views. A box added with the tools,
// pasted or duplicated never takes one silently, so it can't link to the model by accident; it
// takes the next free id instead. Without reserved ids, nothing changes.
import { describe, expect, it } from 'vitest'

import type { C4Diagram, ClassDiagram } from '@/lib/uml'
import { addElement } from '@/lib/uml-edit'
import { copyItems, duplicateItems, pasteItems } from '@/lib/uml-edit-clipboard'

const VIEW: C4Diagram = {
  kind: 'c4',
  level: 'container',
  elements: [{ id: 'spa', kind: 'container', label: 'Single-page app' }],
  relations: [],
}

const OTHER_VIEW: C4Diagram = {
  kind: 'c4',
  level: 'container',
  elements: [{ id: 'api', kind: 'container', label: 'API', technology: 'Go' }],
  relations: [],
}

const RESERVED = new Set(['api', 'payments', 'container', 'spa2'])

const ids = (d: C4Diagram | ClassDiagram) =>
  d.kind === 'c4' ? d.elements.map((e) => e.id) : d.classes.map((c) => c.id)

describe('addElement with reserved ids', () => {
  it('gives a new box the next free id when its own is reserved', () => {
    const result = addElement(VIEW, { type: 'container', name: 'Payments', reserved: RESERVED })
    expect(result.id).toBe('payments2')
    const plain = addElement(VIEW, { type: 'container', name: 'Container', reserved: RESERVED })
    expect(plain.id).toBe('container2')
  })

  it('keeps the usual id without reserved ids, or when it isn’t reserved', () => {
    expect(addElement(VIEW, { type: 'container', name: 'Payments' }).id).toBe('payments')
    expect(addElement(VIEW, { type: 'container', name: 'Worker', reserved: RESERVED }).id).toBe(
      'worker',
    )
  })

  it('applies to the other kinds too', () => {
    const classes: ClassDiagram = { kind: 'class', classes: [], relations: [] }
    const result = addElement(classes, {
      type: 'class',
      name: 'Order',
      reserved: new Set(['Order']),
    })
    expect(result.id).toBe('Order2')
  })
})

describe('pasting and duplicating with reserved ids', () => {
  it('pastes a box copied from another view under a free id, not the model’s key', () => {
    const clip = copyItems(OTHER_VIEW, { elements: ['api'], relations: [] })
    if (!clip) throw new Error('Nothing copied')
    const pasted = pasteItems(VIEW, clip, undefined, RESERVED)
    expect(pasted.selection.elements).toEqual(['api2'])
    expect(ids(pasted.diagram as C4Diagram)).toEqual(['spa', 'api2'])
    // Without reserved ids, it keeps its id, since this view doesn't use it.
    expect(pasteItems(VIEW, clip).selection.elements).toEqual(['api'])
  })

  it('duplicates past the reserved ids', () => {
    const doubled = duplicateItems(VIEW, { elements: ['spa'], relations: [] }, RESERVED)
    expect(doubled.selection.elements).toEqual(['spa3'])
    expect(duplicateItems(VIEW, { elements: ['spa'], relations: [] }).selection.elements).toEqual([
      'spa2',
    ])
  })
})
