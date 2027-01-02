'use client'

// Coreloom UI — TerminalEmulator, the parts without xterm.js or a page: the session an app gives,
// the bytes of a key, and how far a finger scrolls.

/** A program behind a terminal: a process on a PTY, reached however your app reaches it. */
interface TerminalEmulatorSession {
  /**
   * What the program shows: bytes, or text. Called once the terminal is ready to draw; return a
   * function that stops listening.
   */
  onData: (listener: (data: string | Uint8Array) => void) => () => void
  /** What the program receives: the keys, pasted text, the mouse, and the terminal's own answers. */
  write: (data: Uint8Array) => void
  /** The size in characters: once when the session starts, then each time it changes. */
  resize?: (columns: number, rows: number) => void
}

/** A key an app can press for the person, from a bar of buttons on a phone for example. */
type TerminalEmulatorKey =
  | 'ArrowUp'
  | 'ArrowDown'
  | 'ArrowLeft'
  | 'ArrowRight'
  | 'Enter'
  | 'Escape'
  | 'Tab'
  | 'Shift+Tab'
  | 'Ctrl+C'

const KEYS: Record<TerminalEmulatorKey, string> = {
  ArrowUp: '\x1b[A',
  ArrowDown: '\x1b[B',
  ArrowRight: '\x1b[C',
  ArrowLeft: '\x1b[D',
  Enter: '\r',
  Escape: '\x1b',
  Tab: '\t',
  'Shift+Tab': '\x1b[Z',
  'Ctrl+C': '\x03',
}

/** What a key sends. Full-screen programs ask for other arrows (application cursor keys). */
function keySequence(key: TerminalEmulatorKey, applicationCursorKeys: boolean): string {
  const sequence = KEYS[key]
  return applicationCursorKeys && key.startsWith('Arrow') ? `\x1bO${sequence.slice(-1)}` : sequence
}

/** xterm.js gives old mouse reports as one character per byte: they aren't text to encode. */
function bytesOfBinary(data: string): Uint8Array {
  return Uint8Array.from(data, (char) => char.charCodeAt(0) & 0xff)
}

/** The whole steps in a distance, and what is left for the next move of the finger. */
function takeSteps(distance: number, step: number): { steps: number; rest: number } {
  if (!(step > 0)) return { steps: 0, rest: 0 }
  const steps = Math.trunc(distance / step)
  return { steps, rest: distance - steps * step }
}

export {
  bytesOfBinary,
  keySequence,
  takeSteps,
  type TerminalEmulatorKey,
  type TerminalEmulatorSession,
}
