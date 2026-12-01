// UmlDiagram delta: the marks an app passes, split into elements and relations, and the stroke a
// marked line takes (a removed one dotted, so the change isn't told by colour alone).
import { describe, expect, it } from 'vitest'

import { deltaMarks, deltaStroke } from '@/components/ui/uml-diagram-delta'

describe('deltaMarks', () => {
  it('splits elements by id and relations by index', () => {
    const marks = deltaMarks([
      { element: 'Order', change: 'changed' },
      { element: 'step:2.1.0', change: 'added' },
      { relation: 0, change: 'rewired' },
      { relation: 3, change: 'removed' },
    ])
    expect([...marks.elements]).toEqual([
      ['Order', 'changed'],
      ['step:2.1.0', 'added'],
    ])
    expect([...marks.relations]).toEqual([
      [0, 'rewired'],
      [3, 'removed'],
    ])
  })

  it('keeps the last mark of a part given twice', () => {
    const marks = deltaMarks([
      { element: 'Order', change: 'added' },
      { element: 'Order', change: 'moved' },
      { relation: 1, change: 'added' },
      { relation: 1, change: 'changed' },
    ])
    expect(marks.elements.get('Order')).toBe('moved')
    expect(marks.relations.get(1)).toBe('changed')
  })

  it('keeps an element id that looks like a number apart from a relation index', () => {
    const marks = deltaMarks([{ element: '0', change: 'added' }])
    expect(marks.elements.get('0')).toBe('added')
    expect(marks.relations.size).toBe(0)
  })

  it('reads nothing as no marks', () => {
    for (const delta of [undefined, []]) {
      const marks = deltaMarks(delta)
      expect(marks.elements.size + marks.relations.size).toBe(0)
    }
  })
})

describe('deltaStroke', () => {
  it('draws nothing for an unmarked part', () => {
    expect(deltaStroke(undefined)).toBeUndefined()
  })

  it('dots a removed line and colours it with the destructive token', () => {
    expect(deltaStroke('removed')).toEqual({
      stroke: 'var(--color-destructive)',
      strokeWidth: 2,
      strokeDasharray: '2 4',
    })
  })

  it('colours the other changes through tokens, solid', () => {
    expect(deltaStroke('added')).toEqual({ stroke: 'var(--color-success)', strokeWidth: 2 })
    expect(deltaStroke('changed')?.stroke).toBe('var(--color-warning)')
    expect(deltaStroke('moved')?.stroke).toBe('var(--color-info)')
    expect(deltaStroke('rewired')?.strokeDasharray).toBeUndefined()
  })
})
