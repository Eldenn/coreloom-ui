// The diagram editor's model palette: which model elements match a search, what adding one to a
// C4 view writes (where it lands, which boundary, which relations come with it), and what the
// editor tells the app.
import { describe, expect, it, vi } from 'vitest'

import {
  addModelElement,
  type DiagramModelElement,
  filterModelElements,
  idsInView,
  linkedRemoved,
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

  it('places an element dropped into its boundary relative to the boundary’s corner', () => {
    const origin = vi.fn((frame: string) => (frame === 'banking' ? { x: 100, y: 50 } : null))
    const result = addModelElement(VIEW, byId('api'), {
      elements: MODEL,
      relations: false,
      at: { x: 300, y: 200 },
      origin,
    })
    expect(result?.diagram.elements.at(-1)?.boundary).toBe('banking')
    // Dropped at (300, 200): its corner at (240, 180) on the drawing, (140, 130) in the boundary.
    expect(result?.diagram.layout).toEqual({ api: { x: 140, y: 130 } })
    expect(origin).toHaveBeenCalledWith('banking')
  })

  it('keeps the drop point when the boundary’s corner is unknown', () => {
    const result = addModelElement(VIEW, byId('api'), {
      elements: MODEL,
      relations: false,
      at: { x: 300, y: 200 },
      origin: () => null,
    })
    expect(result?.diagram.layout).toEqual({ api: { x: 240, y: 180 } })
  })

  it('refuses an element whose id the view already uses, as an element or a boundary', () => {
    expect(addModelElement(VIEW, byId('spa'), { elements: MODEL, relations: true })).toBeNull()
    expect(addModelElement(VIEW, byId('banking'), { elements: MODEL, relations: true })).toBeNull()
  })
})

describe('relation identity', () => {
  it('treats the same ends with another label as another relation, and adds it', () => {
    const view: C4Diagram = {
      ...VIEW,
      elements: [...VIEW.elements, { id: 'api', kind: 'container', label: 'API' }],
      relations: [{ from: 'spa', to: 'api', label: 'Uses' }],
    }
    const fresh: C4Diagram = { ...view, elements: view.elements.filter((e) => e.id !== 'spa') }
    expect(relationsToView(fresh, byId('spa'), MODEL)).toEqual([
      { from: 'spa', to: 'api', label: 'Calls', technology: 'JSON/HTTPS' },
      { from: 'customer', to: 'spa', label: 'Uses' },
    ])
  })

  it('leaves out a relation with the same ends and the same label', () => {
    const view: C4Diagram = {
      ...VIEW,
      elements: [...VIEW.elements, { id: 'api', kind: 'container', label: 'API' }],
      relations: [{ from: 'spa', to: 'api', label: 'Calls' }],
    }
    const fresh: C4Diagram = { ...view, elements: view.elements.filter((e) => e.id !== 'spa') }
    expect(relationsToView(fresh, byId('spa'), MODEL)).toEqual([
      { from: 'customer', to: 'spa', label: 'Uses' },
    ])
  })
})

describe('linkedRemoved', () => {
  it('lists the linked elements a removal takes out of the view', () => {
    const what = { elements: ['spa', 'db', 'customer'], relations: [] }
    expect(linkedRemoved(VIEW, what, ['db', 'spa', 'api'])).toEqual(['db', 'spa'])
  })

  it('leaves out what a removed boundary held, and unlinked elements', () => {
    expect(linkedRemoved(VIEW, { elements: ['banking'], relations: [] }, ['spa', 'db'])).toEqual([])
    expect(linkedRemoved(VIEW, { elements: ['customer'], relations: [] }, ['spa'])).toEqual([])
    expect(linkedRemoved(VIEW, { elements: [], relations: [0] }, ['spa'])).toEqual([])
    expect(linkedRemoved(VIEW, { elements: ['spa'], relations: [] }, undefined)).toEqual([])
  })
})

function editingFor(selection = { elements: [] as string[], relations: [] as number[] }) {
  return {
    selection,
    canCopy: true,
    apply: vi.fn<(next: UmlSpec, message: string, select: unknown) => void>(),
    remove: vi.fn(),
    cut: vi.fn(),
    say: vi.fn(),
  }
}

describe('modelWiring', () => {
  const t = en.diagramEditor.model

  it('adds a palette element as one change, then tells the app what was added', () => {
    const editing = editingFor()
    const onModelElementAdd = vi.fn()
    const wiring = modelWiring(
      { diagram: VIEW, editing, t },
      { modelElements: MODEL, onModelElementAdd },
    )
    wiring.onAdd?.('api', { relations: true })
    expect(editing.apply).toHaveBeenCalledTimes(1)
    expect(editing.apply.mock.calls[0]?.[1]).toBe('API added to the view with 2 relations')
    expect(editing.apply.mock.calls[0]?.[2]).toEqual({ elements: ['api'], relations: [] })
    expect(onModelElementAdd).toHaveBeenCalledWith({
      element: 'api',
      relations: expect.any(Array) as unknown,
    })
  })

  it('says why an element already in the view or unknown isn’t added', () => {
    const editing = editingFor()
    const onModelElementAdd = vi.fn()
    const wiring = modelWiring(
      { diagram: VIEW, editing, t },
      { modelElements: MODEL, onModelElementAdd },
    )
    wiring.onAdd?.('spa', { relations: true })
    expect(editing.say).toHaveBeenLastCalledWith('Single-page app is already in the view')
    wiring.onAdd?.('ghost', { relations: true })
    expect(editing.say).toHaveBeenLastCalledWith('This element can’t be added to this view.')
    expect(editing.apply).not.toHaveBeenCalled()
    expect(onModelElementAdd).not.toHaveBeenCalled()
  })

  it('removes a linked element from the text, then tells the app', () => {
    const editing = editingFor()
    const onRemoveFromView = vi.fn()
    const wiring = modelWiring({ diagram: VIEW, editing, t }, { onRemoveFromView })
    wiring.onRemoveFromView?.('spa')
    const [next, message] = editing.apply.mock.calls[0] ?? [VIEW, '']
    expect(next.kind === 'c4' && next.elements.map((e) => e.id)).toEqual(['customer', 'db'])
    expect(next.kind === 'c4' && next.relations).toEqual([])
    expect(message).toBe('Single-page app removed from the view; it stays in the model')
    expect(onRemoveFromView).toHaveBeenCalledWith('spa')
  })

  it('makes Delete and Cut tell the app about each linked element they take out', () => {
    const editing = editingFor({ elements: ['spa', 'db', 'customer'], relations: [] })
    const onRemoveFromView = vi.fn()
    const wiring = modelWiring(
      { diagram: VIEW, editing, t },
      { linked: ['spa', 'db'], onRemoveFromView },
    )
    wiring.removals?.remove()
    expect(editing.remove).toHaveBeenCalledWith(editing.selection)
    expect(onRemoveFromView.mock.calls).toEqual([['spa'], ['db']])
    onRemoveFromView.mockClear()
    wiring.removals?.remove({ elements: ['db'], relations: [] })
    expect(onRemoveFromView.mock.calls).toEqual([['db']])
    onRemoveFromView.mockClear()
    wiring.removals?.cut()
    expect(editing.cut).toHaveBeenCalledTimes(1)
    expect(onRemoveFromView.mock.calls).toEqual([['spa'], ['db']])
  })

  it('tells nothing when Cut can copy nothing', () => {
    const editing = { ...editingFor({ elements: ['spa'], relations: [] }), canCopy: false }
    const onRemoveFromView = vi.fn()
    const wiring = modelWiring({ diagram: VIEW, editing, t }, { linked: ['spa'], onRemoveFromView })
    wiring.removals?.cut()
    expect(onRemoveFromView).not.toHaveBeenCalled()
  })

  it('leaves Delete and Cut alone and offers no palette when the app wires none', () => {
    const wiring = modelWiring({ diagram: VIEW, editing: editingFor(), t }, { linked: ['spa'] })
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

  it('hands a drop to the palette with the relations choice, the position and the frames', () => {
    const onAdd = vi.fn()
    const origin = () => null
    const props = modelDrawing({ onAdd }, { locked: false, relations: false })
    props.onModelElementDrop?.('api', { x: 10, y: 20 }, origin)
    expect(onAdd).toHaveBeenCalledWith('api', { relations: false, at: { x: 10, y: 20 }, origin })
  })
})
