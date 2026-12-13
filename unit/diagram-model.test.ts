// The diagram editor's model palette: which model elements match a search, what adding one to a
// C4 view writes (where it lands, which boundary, which relations come with it), and what the
// editor tells the app.
import { describe, expect, it, vi } from 'vitest'

import {
  addModelElement,
  type DiagramModelElement,
  filterModelElements,
  idsInView,
  modelDrawing,
  modelKinds,
  modelWiring,
  relationsToView,
} from '@/components/diagram-model'
import { en } from '@/lib/i18n'
import type { C4Diagram, UmlSpec } from '@/lib/uml'

const MODEL: DiagramModelElement[] = [
  { id: 'customer', kind: 'person', label: 'Customer', relations: [{ to: 'spa', label: 'Uses' }] },
  { id: 'banking', kind: 'system', label: 'Internet banking' },
  {
    id: 'spa',
    kind: 'container',
    label: 'Single-page app',
    technology: 'React',
    parent: 'banking',
    relations: [{ to: 'api', label: 'Calls', technology: 'JSON/HTTPS' }],
  },
  {
    id: 'api',
    kind: 'container',
    label: 'API',
    technology: 'Go',
    parent: 'banking',
    relations: [
      { to: 'db', label: 'Reads and writes', technology: 'SQL' },
      { to: 'mail', label: 'Sends e-mails' },
    ],
  },
  {
    id: 'db',
    kind: 'container',
    label: 'Base de données',
    technology: 'PostgreSQL',
    shape: 'database',
    parent: 'banking',
  },
  { id: 'mail', kind: 'system', label: 'E-mail system', external: true },
]

const VIEW: C4Diagram = {
  kind: 'c4',
  level: 'container',
  elements: [
    { id: 'customer', kind: 'person', label: 'Customer' },
    { id: 'spa', kind: 'container', label: 'Single-page app', boundary: 'banking' },
    { id: 'db', kind: 'container', label: 'Database', shape: 'database', boundary: 'banking' },
  ],
  boundaries: [{ id: 'banking', label: 'Internet banking', kind: 'system' }],
  relations: [{ from: 'customer', to: 'spa', label: 'Uses' }],
}

const byId = (id: string) => {
  const found = MODEL.find((e) => e.id === id)
  if (!found) throw new Error(`No ${id} in the model`)
  return found
}

describe('filterModelElements', () => {
  it('keeps every element for an empty search, in the app’s order', () => {
    expect(filterModelElements(MODEL, { query: '  ', kind: 'all' }).map((e) => e.id)).toEqual(
      MODEL.map((e) => e.id),
    )
  })

  it('matches words in the label, the id or the technology, whatever the case and accents', () => {
    const ids = (query: string) =>
      filterModelElements(MODEL, { query, kind: 'all' }).map((e) => e.id)
    expect(ids('postgres')).toEqual(['db'])
    expect(ids('DONNEES')).toEqual(['db'])
    expect(ids('api')).toEqual(['api'])
    expect(ids('app react')).toEqual(['spa'])
    expect(ids('nothing like it')).toEqual([])
  })

  it('narrows to a kind', () => {
    expect(filterModelElements(MODEL, { query: '', kind: 'system' }).map((e) => e.id)).toEqual([
      'banking',
      'mail',
    ])
    expect(filterModelElements(MODEL, { query: 'mail', kind: 'container' })).toEqual([])
  })

  it('reads hostile text as text', () => {
    expect(filterModelElements(MODEL, { query: '.*[(', kind: 'all' })).toEqual([])
  })
})

describe('modelKinds', () => {
  it('lists the kinds the model holds, in C4’s order', () => {
    expect(modelKinds([...MODEL].reverse())).toEqual(['person', 'system', 'container'])
    expect(modelKinds([])).toEqual([])
  })
})

describe('idsInView', () => {
  it('counts elements and boundaries as in the view', () => {
    const ids = idsInView(VIEW)
    expect(ids.has('spa')).toBe(true)
    expect(ids.has('banking')).toBe(true)
    expect(ids.has('api')).toBe(false)
    expect(idsInView(null).size).toBe(0)
  })
})

describe('relationsToView', () => {
  it('takes the relations both ways between the element and the ones in the view', () => {
    expect(relationsToView(VIEW, byId('api'), MODEL)).toEqual([
      { from: 'api', to: 'db', label: 'Reads and writes', technology: 'SQL' },
      { from: 'spa', to: 'api', label: 'Calls', technology: 'JSON/HTTPS' },
    ])
  })

  it('leaves out what the view already draws, relations to itself and repeats', () => {
    const element: DiagramModelElement = {
      id: 'customer',
      kind: 'person',
      label: 'Customer',
      relations: [
        { to: 'customer', label: 'Self' },
        { to: 'spa', label: 'Uses' },
        { to: 'db', label: 'Peeks' },
        { to: 'db', label: 'Peeks' },
      ],
    }
    const view: C4Diagram = { ...VIEW, elements: VIEW.elements.filter((e) => e.id !== 'customer') }
    expect(relationsToView(view, element, [element])).toEqual([
      { from: 'customer', to: 'db', label: 'Peeks' },
    ])
  })
})

describe('addModelElement', () => {
  it('adds the element in its parent’s boundary, with its relations when asked', () => {
    const result = addModelElement(VIEW, byId('api'), { elements: MODEL, relations: true })
    expect(result?.diagram.elements.at(-1)).toEqual({
      id: 'api',
      kind: 'container',
      label: 'API',
      technology: 'Go',
      boundary: 'banking',
    })
    expect(result?.added).toEqual({
      element: 'api',
      relations: [
        { from: 'api', to: 'db', label: 'Reads and writes', technology: 'SQL' },
        { from: 'spa', to: 'api', label: 'Calls', technology: 'JSON/HTTPS' },
      ],
    })
    expect(result?.diagram.relations).toHaveLength(3)
    // The view it was given is left as it was.
    expect(VIEW.elements).toHaveLength(3)
  })

  it('adds the element alone without relations, outside any boundary the view lacks', () => {
    const result = addModelElement(VIEW, byId('mail'), { elements: MODEL, relations: false })
    expect(result?.diagram.elements.at(-1)).toEqual({
      id: 'mail',
      kind: 'system',
      label: 'E-mail system',
      external: true,
    })
    expect(result?.added.relations).toEqual([])
    expect(result?.diagram.relations).toEqual(VIEW.relations)
  })

  it('places a dropped element a little up and left of the pointer', () => {
    const result = addModelElement(VIEW, byId('mail'), {
      elements: MODEL,
      relations: false,
      at: { x: 300, y: 200 },
    })
    expect(result?.diagram.layout).toEqual({ mail: { x: 240, y: 180 } })
  })

  it('refuses an element whose id the view already uses, as an element or a boundary', () => {
    expect(addModelElement(VIEW, byId('spa'), { elements: MODEL, relations: true })).toBeNull()
    expect(addModelElement(VIEW, byId('banking'), { elements: MODEL, relations: true })).toBeNull()
  })
})

describe('modelWiring', () => {
  const t = en.diagramEditor.model

  it('adds a palette element as one change, then tells the app what was added', () => {
    const apply = vi.fn()
    const onModelElementAdd = vi.fn()
    const wiring = modelWiring(
      { diagram: VIEW, apply, t },
      { modelElements: MODEL, onModelElementAdd },
    )
    wiring.onAdd?.('api', { relations: true })
    expect(apply).toHaveBeenCalledTimes(1)
    expect(apply.mock.calls[0]?.[1]).toBe('API added to the view with 2 relations')
    expect(apply.mock.calls[0]?.[2]).toEqual({ elements: ['api'], relations: [] })
    expect(onModelElementAdd).toHaveBeenCalledWith({
      element: 'api',
      relations: expect.any(Array) as unknown,
    })
  })

  it('does nothing for an element already in the view, or unknown', () => {
    const apply = vi.fn()
    const onModelElementAdd = vi.fn()
    const wiring = modelWiring(
      { diagram: VIEW, apply, t },
      { modelElements: MODEL, onModelElementAdd },
    )
    wiring.onAdd?.('spa', { relations: true })
    wiring.onAdd?.('ghost', { relations: true })
    expect(apply).not.toHaveBeenCalled()
    expect(onModelElementAdd).not.toHaveBeenCalled()
  })

  it('removes a linked element from the text, then tells the app', () => {
    const apply = vi.fn<(next: UmlSpec, message: string) => void>()
    const onRemoveFromView = vi.fn()
    const wiring = modelWiring({ diagram: VIEW, apply, t }, { onRemoveFromView })
    wiring.onRemoveFromView?.('spa')
    const [next, message] = apply.mock.calls[0] ?? [VIEW, '']
    expect(next.kind === 'c4' && next.elements.map((e) => e.id)).toEqual(['customer', 'db'])
    expect(next.kind === 'c4' && next.relations).toEqual([])
    expect(message).toBe('Single-page app removed from the view; it stays in the model')
    expect(onRemoveFromView).toHaveBeenCalledWith('spa')
  })

  it('offers no palette and no removal when the app wires none', () => {
    const wiring = modelWiring({ diagram: VIEW, apply: vi.fn(), t }, { linked: ['spa'] })
    expect(wiring).toEqual({ linked: ['spa'] })
  })
})

describe('modelDrawing', () => {
  it('keeps the marks and Open sheet while the text has problems, not the changes', () => {
    const onSheetOpen = vi.fn()
    const wiring = { linked: ['spa'], onSheetOpen, onRemoveFromView: vi.fn(), onAdd: vi.fn() }
    expect(Object.keys(modelDrawing(wiring, { locked: true, relations: true }))).toEqual([
      'linked',
      'onSheetOpen',
    ])
    expect(Object.keys(modelDrawing(wiring, { locked: false, relations: true }))).toEqual([
      'linked',
      'onSheetOpen',
      'onRemoveFromView',
      'onModelElementDrop',
    ])
    expect(modelDrawing(undefined, { locked: false, relations: true })).toEqual({})
  })

  it('hands a drop to the palette with the relations choice and the position', () => {
    const onAdd = vi.fn()
    const props = modelDrawing({ onAdd }, { locked: false, relations: false })
    props.onModelElementDrop?.('api', { x: 10, y: 20 })
    expect(onAdd).toHaveBeenCalledWith('api', { relations: false, at: { x: 10, y: 20 } })
  })
})
