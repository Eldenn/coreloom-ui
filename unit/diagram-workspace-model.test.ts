// What DiagramWorkspace hands the open view's editor of a model the app shares between views.
import { describe, expect, it } from 'vitest'

import type { DiagramModelAddition } from '@/components/diagram-editor'
import { forViewModel } from '@/components/diagram-workspace-model'

describe('forViewModel', () => {
  it('hands the editor nothing without a shared model', () => {
    expect(forViewModel({}, { id: 'containers' })).toEqual({})
  })

  it('passes the view’s marks and breadcrumb, and the workspace’s palette and reserved ids', () => {
    const elements = [{ id: 'api', kind: 'container' as const, label: 'API' }]
    const props = forViewModel(
      { modelElements: elements, reservedIds: ['api'] },
      { id: 'containers', linked: ['api'], breadcrumb: 'Banking › Containers' },
    )
    expect(props).toEqual({
      linked: ['api'],
      breadcrumb: 'Banking › Containers',
      modelElements: elements,
      reservedIds: ['api'],
    })
  })

  it('leaves out a breadcrumb the app has none for (null)', () => {
    expect(forViewModel({}, { id: 'containers', breadcrumb: null })).toEqual({})
  })

  it('passes the app’s templates for New diagram', () => {
    const templates = [{ kind: 'c4' as const, text: 'C4Context' }]
    expect(forViewModel({ templates }, { id: 'containers' })).toEqual({ templates })
  })

  it('tells each callback which view it comes from', () => {
    const calls: string[] = []
    const added: DiagramModelAddition = { element: 'db', relations: [] }
    const props = forViewModel(
      {
        onSheetOpen: (id, viewId) => calls.push(`sheet ${id} ${viewId}`),
        onRemoveFromView: (id, viewId) => calls.push(`remove ${id} ${viewId}`),
        onElementOpen: (id, viewId) => calls.push(`open ${id} ${viewId}`),
        onModelElementAdd: (addition, viewId) => calls.push(`add ${addition.element} ${viewId}`),
      },
      { id: 'context' },
    )
    props.onSheetOpen?.('api')
    props.onRemoveFromView?.('api')
    props.onElementOpen?.('banking')
    props.onModelElementAdd?.(added)
    expect(calls).toEqual([
      'sheet api context',
      'remove api context',
      'open banking context',
      'add db context',
    ])
  })
})
