import { describe, expect, it } from 'vitest'

import { bytesOfBinary, keySequence, takeSteps } from '@/components/ui/terminal-emulator-model'

describe('keySequence', () => {
  it('sends arrows in the form the program asked for', () => {
    expect(keySequence('ArrowUp', false)).toBe('\x1b[A')
    expect(keySequence('ArrowUp', true)).toBe('\x1bOA')
  })

  it('sends the other keys the same way in both modes', () => {
    for (const mode of [true, false]) {
      expect(keySequence('Enter', mode)).toBe('\r')
      expect(keySequence('Shift+Tab', mode)).toBe('\x1b[Z')
      expect(keySequence('Ctrl+C', mode)).toBe('\x03')
    }
  })
})

describe('bytesOfBinary', () => {
  it('gives one byte per character, where UTF-8 would give two', () => {
    expect([...bytesOfBinary('\x1b[M \xa6#')]).toEqual([27, 91, 77, 32, 166, 35])
  })
})

describe('takeSteps', () => {
  it('counts whole rows, both ways, and keeps the rest for the next move', () => {
    expect(takeSteps(45, 20)).toEqual({ steps: 2, rest: 5 })
    expect(takeSteps(-45, 20)).toEqual({ steps: -2, rest: -5 })
    expect(takeSteps(19, 20)).toEqual({ steps: 0, rest: 19 })
  })

  it('does nothing while the rows have no height', () => {
    expect(takeSteps(45, 0)).toEqual({ steps: 0, rest: 0 })
    expect(takeSteps(45, Number.NaN)).toEqual({ steps: 0, rest: 0 })
  })
})
