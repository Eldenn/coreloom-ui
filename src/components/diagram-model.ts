// Coreloom UI — Diagram model elements. The elements of a model an app shares between its views (a
// project's C4 model: people, systems, containers, components and the relations between them), as
// the diagram editor's palette lists them, and what adding one to a C4 view does: the element,
// placed where it was dropped (or laid out with the rest), and, when asked, its relations to the
// elements the view already shows. Plain functions; the editor applies them as one undo step and
// tells the app what was added. Nothing here fetches: the app hands the list in.
import type { Messages } from '@/lib/i18n'
import type { C4Diagram, C4Element, C4ElementKind, C4Relation, UmlPoint, UmlSpec } from '@/lib/uml'
import { deleteItems, takenIds, type UmlSelection } from '@/lib/uml-edit'

/** A relation of a model element, from it to another element of the model. */
interface DiagramModelRelation {
  to: string
  label?: string
  technology?: string
}

/** One element of the app's model, as the palette lists it and a C4 view draws it. */
interface DiagramModelElement {
  /** Its key in the model, and its id once in a view. */
  id: string
  kind: C4ElementKind
  label: string
  description?: string
  technology?: string
  /** Outside what the views are about: another team's system, a customer. */
  external?: boolean
  /** Default: box. */
  shape?: 'box' | 'database' | 'queue'
  /**
   * What holds it in the model (a container's system): added to a view, it goes inside the
   * boundary with that id when the view has one.
   */
  parent?: string
  /** Its relations to other elements of the model, from it. */
  relations?: readonly DiagramModelRelation[]
}

/** What one addition put in the view: the element's id and the relations drawn with it. */
interface DiagramModelAddition {
  element: string
  relations: readonly C4Relation[]
}

/** What the palette narrows the list to: words in a label, an id or a technology, and a kind. */
interface ModelFilter {
  query: string
  kind: C4ElementKind | 'all'
}

/** The elements that match a filter, in the app's order. Case and accents don't count. */
function filterModelElements(
  elements: readonly DiagramModelElement[],
  { query, kind }: ModelFilter,
): DiagramModelElement[] {
  const fold = (text: string) =>
    text
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .toLowerCase()
  const words = fold(query).split(/\s+/).filter(Boolean)
  return elements.filter((e) => {
    if (kind !== 'all' && e.kind !== kind) return false
    const text = fold([e.label, e.id, e.technology ?? ''].join(' '))
    return words.every((w) => text.includes(w))
  })
}

/** The kinds the list holds, in C4's order: the palette offers only these as filters. */
function modelKinds(elements: readonly DiagramModelElement[]): C4ElementKind[] {
  const order: readonly C4ElementKind[] = ['person', 'system', 'container', 'component']
  return order.filter((kind) => elements.some((e) => e.kind === kind))
}

/** The ids a view already uses (elements, boundaries…): an element with one of them is in it. */
function idsInView(diagram: UmlSpec | null): ReadonlySet<string> {
  return diagram ? takenIds(diagram) : new Set()
}

const sameRelation = (a: C4Relation, b: C4Relation) =>
  a.from === b.from && a.to === b.to && (a.label ?? '') === (b.label ?? '')

function toRelation(from: string, r: DiagramModelRelation): C4Relation {
  return {
    from,
    to: r.to,
    ...(r.label ? { label: r.label } : {}),
    ...(r.technology ? { technology: r.technology } : {}),
  }
}

/**
 * The relations between `element` and the elements a view shows, both ways, read from the model:
 * its own (`relations`) and the other elements' that point to it. Those the view already draws, a
 * relation to itself and a second copy of one are left out.
 */
function relationsToView(
  diagram: C4Diagram,
  element: DiagramModelElement,
  elements: readonly DiagramModelElement[],
): C4Relation[] {
  const shown = new Set(diagram.elements.map((e) => e.id))
  shown.delete(element.id)
  const outgoing = (element.relations ?? [])
    .filter((r) => shown.has(r.to))
    .map((r) => toRelation(element.id, r))
  const incoming = elements
    .filter((other) => other.id !== element.id && shown.has(other.id))
    .flatMap((other) =>
      (other.relations ?? [])
        .filter((r) => r.to === element.id)
        .map((r) => toRelation(other.id, r)),
    )
  const out: C4Relation[] = []
  for (const relation of [...outgoing, ...incoming]) {
    const known = [...diagram.relations, ...out].some((r) => sameRelation(r, relation))
    if (!known) out.push(relation)
  }
  return out
}

/** Where a dropped element lands: its top left a little up and left of the pointer. */
const DROP_OFFSET = { x: 60, y: 20 }

/** The element as a C4 view draws it, inside its parent's boundary when the view has one. */
function toC4Element(diagram: C4Diagram, element: DiagramModelElement): C4Element {
  const { id, kind, label, description, technology, external, shape, parent } = element
  const inside = parent !== undefined && (diagram.boundaries ?? []).some((b) => b.id === parent)
  return {
    id,
    kind,
    label,
    ...(description ? { description } : {}),
    ...(technology ? { technology } : {}),
    ...(external ? { external } : {}),
    ...(shape && shape !== 'box' ? { shape } : {}),
    ...(inside ? { boundary: parent } : {}),
  }
}

/**
 * A C4 view with one model element added (where it was dropped, when `at` is given) and, with
 * `relations`, its relations to the elements already there; null when the view already uses its
 * id.
 */
function addModelElement(
  diagram: C4Diagram,
  element: DiagramModelElement,
  options: { elements: readonly DiagramModelElement[]; relations: boolean; at?: UmlPoint },
): { diagram: C4Diagram; added: DiagramModelAddition } | null {
  if (takenIds(diagram).has(element.id)) return null
  const relations = options.relations ? relationsToView(diagram, element, options.elements) : []
  const { at } = options
  const place = at ? { [element.id]: { x: at.x - DROP_OFFSET.x, y: at.y - DROP_OFFSET.y } } : null
  const next: C4Diagram = {
    ...diagram,
    elements: [...diagram.elements, toC4Element(diagram, element)],
    relations: [...diagram.relations, ...relations],
    ...(place ? { layout: { ...diagram.layout, ...place } } : {}),
  }
  return { diagram: next, added: { element: element.id, relations } }
}

/** The props of the diagram editor that link its drawing to the app's model. */
interface DiagramModelProps {
  /** Ids of the elements linked to the app's model: each has a mark on the drawing. */
  linked?: readonly string[]
  onSheetOpen?: (id: string) => void
  onElementOpen?: (id: string) => void
  onRemoveFromView?: (id: string) => void
  modelElements?: readonly DiagramModelElement[]
  onModelElementAdd?: (added: DiagramModelAddition) => void
}

/** What the drawing gets: the app's ids and callbacks, and the editor's own handlers. */
interface ModelWiring {
  linked?: readonly string[]
  onSheetOpen?: (id: string) => void
  onElementOpen?: (id: string) => void
  /** Removes the element from the text, then tells the app. */
  onRemoveFromView?: (id: string) => void
  /** The palette's list; no palette without it. */
  elements?: readonly DiagramModelElement[]
  /** Adds a model element to the view, then tells the app. */
  onAdd?: (id: string, options: { relations: boolean; at?: UmlPoint }) => void
}

const NOTHING: UmlSelection = { elements: [], relations: [] }

/** An element's name in a C4 view, for the status line. */
function nameIn(diagram: UmlSpec, id: string): string {
  if (diagram.kind === 'c4') return diagram.elements.find((e) => e.id === id)?.label ?? id
  if (diagram.kind === 'sequence') return diagram.participants.find((p) => p.id === id)?.label ?? id
  return id
}

/**
 * The editor's side of the model: Remove from view and the palette's additions are changes to the
 * text (one undo step each, said on the status line) and then a callback, so the app can update
 * its model; the text stays the source of truth.
 */
function modelWiring(
  input: {
    diagram: UmlSpec | null
    /** Writes `next` as the text, keeps the change for Undo, selects `select`, says `message`. */
    apply: (next: UmlSpec, message: string, select: UmlSelection) => void
    t: Messages['diagramEditor']['model']
  },
  props: DiagramModelProps,
): ModelWiring {
  const { diagram, apply, t } = input
  const { linked, onSheetOpen, onElementOpen, onRemoveFromView, modelElements } = props
  const remove = (id: string) => {
    if (!diagram) return
    const only = { elements: [id], relations: [] }
    apply(deleteItems(diagram, only), t.removed(nameIn(diagram, id)), NOTHING)
    onRemoveFromView?.(id)
  }
  const add = (id: string, options: { relations: boolean; at?: UmlPoint }) => {
    const element = modelElements?.find((e) => e.id === id)
    if (!element || diagram?.kind !== 'c4') return
    const result = addModelElement(diagram, element, { ...options, elements: modelElements ?? [] })
    if (!result) return
    const message = t.added(element.label, result.added.relations.length)
    apply(result.diagram, message, { elements: [id], relations: [] })
    props.onModelElementAdd?.(result.added)
  }
  return {
    ...(linked ? { linked } : {}),
    ...(onSheetOpen ? { onSheetOpen } : {}),
    ...(onElementOpen ? { onElementOpen } : {}),
    ...(onRemoveFromView ? { onRemoveFromView: remove } : {}),
    ...(modelElements ? { elements: modelElements, onAdd: add } : {}),
  }
}

/**
 * The UmlDiagram props for the app's model: the marks, Open sheet and the double click always;
 * Remove from view and drops from the palette only while the text can be changed.
 */
function modelDrawing(
  model: ModelWiring | undefined,
  { locked, relations }: { locked: boolean; relations: boolean },
) {
  if (!model) return {}
  const { linked, onSheetOpen, onElementOpen, onRemoveFromView, onAdd } = model
  const editing = locked
    ? {}
    : {
        ...(onRemoveFromView ? { onRemoveFromView } : {}),
        ...(onAdd
          ? {
              onModelElementDrop: (id: string, at: UmlPoint) => {
                onAdd(id, { relations, at })
              },
            }
          : {}),
      }
  return {
    ...(linked ? { linked } : {}),
    ...(onSheetOpen ? { onSheetOpen } : {}),
    ...(onElementOpen ? { onElementOpen } : {}),
    ...editing,
  }
}

export {
  addModelElement,
  type DiagramModelAddition,
  type DiagramModelElement,
  type DiagramModelProps,
  type DiagramModelRelation,
  filterModelElements,
  idsInView,
  modelDrawing,
  type ModelFilter,
  modelKinds,
  type ModelWiring,
  modelWiring,
  relationsToView,
}
