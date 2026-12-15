// The bidi helpers: text from someone else (an agent, another user) can carry Unicode direction
// controls. Left open, they reorder what follows them on screen, so a reviewer may read another
// target, path or sentence than the one stored. Closed, they only shape the text they came with.
import { describe, expect, it } from 'vitest'

import { balanceBidi, isolateBidi } from '@/lib/bidi'

const LRE = '\u202A'
const RLE = '\u202B'
const PDF = '\u202C'
const LRO = '\u202D'
const RLO = '\u202E'
const LRI = '\u2066'
const RLI = '\u2067'
const FSI = '\u2068'
const PDI = '\u2069'

describe('balanceBidi', () => {
  it('leaves plain and right-to-left text as it is', () => {
    expect(balanceBidi('OrderStore')).toBe('OrderStore')
    expect(balanceBidi('طلب Order')).toBe('طلب Order')
    expect(balanceBidi('')).toBe('')
  })

  it('closes an override or an embedding left open', () => {
    expect(balanceBidi(`${RLO}txt.exe`)).toBe(`${RLO}txt.exe${PDF}`)
    expect(balanceBidi(`${LRO}abc`)).toBe(`${LRO}abc${PDF}`)
    expect(balanceBidi(`a${LRE}b${RLE}c`)).toBe(`a${LRE}b${RLE}c${PDF}${PDF}`)
  })

  it('closes an isolate left open', () => {
    expect(balanceBidi(`${RLI}abc`)).toBe(`${RLI}abc${PDI}`)
    expect(balanceBidi(`${LRI}a${RLO}b`)).toBe(`${LRI}a${RLO}b${PDF}${PDI}`)
  })

  it('drops closers that would close something outside the text', () => {
    expect(balanceBidi(`a${PDF}b${PDI}c`)).toBe('abc')
    // A PDF can't reach past an isolate to an embedding opened before it.
    expect(balanceBidi(`${RLE}a${FSI}b${PDF}c`)).toBe(`${RLE}a${FSI}bc${PDI}${PDF}`)
  })

  it('keeps pairs that are already balanced, and lets a PDI close the embeddings inside it', () => {
    expect(balanceBidi(`${RLO}abc${PDF}`)).toBe(`${RLO}abc${PDF}`)
    expect(balanceBidi(`${FSI}a${RLO}b${PDI}c`)).toBe(`${FSI}a${RLO}b${PDI}c`)
  })
})

describe('isolateBidi', () => {
  it('wraps the balanced text in first-strong isolates', () => {
    expect(isolateBidi('Refund')).toBe(`${FSI}Refund${PDI}`)
    expect(isolateBidi(`${PDI}${RLO}evil`)).toBe(`${FSI}${RLO}evil${PDF}${PDI}`)
  })
})
