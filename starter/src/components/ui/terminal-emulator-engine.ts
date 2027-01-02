'use client'

// Coreloom UI — TerminalEmulator's engine: xterm.js, its stylesheet and what it lacks here. Only
// terminal-emulator.tsx imports it, on demand: xterm.js is heavy and can't load on a server.
import '@xterm/xterm/css/xterm.css'

import { FitAddon } from '@xterm/addon-fit'
import { type ITheme, Terminal } from '@xterm/xterm'

import { ANSI_BASE_COLORS } from '@/components/ui/ansi-output'
import {
  bytesOfBinary,
  keySequence,
  takeSteps,
  type TerminalEmulatorKey,
  type TerminalEmulatorSession,
} from '@/components/ui/terminal-emulator-model'

interface EngineOptions {
  scrollback: number
  minimumContrastRatio: number
  readOnly: boolean
  /** The name of the field that takes the keys. */
  label: string
  /** The id of the text that says how to leave. */
  describedBy: string
  /** Whether this event leaves the terminal. */
  isLeave: (event: KeyboardEvent) => boolean
  /** Whether the app keeps this event for itself. */
  isAppShortcut: (event: KeyboardEvent) => boolean
  onLeave: () => void
}

interface Engine {
  focus: () => void
  sendKey: (key: TerminalEmulatorKey) => void
  /** Shows a session in place of the previous one; the returned function lets go of it. */
  connect: (session: TerminalEmulatorSession) => () => void
  setOptions: (options: EngineOptions) => void
  dispose: () => void
}

/** Rows of a program that one notch of the wheel stands for: what programs scroll per notch. */
const ROWS_PER_NOTCH = 3

const mix = (token: string, amount: number, onto: string) =>
  `color-mix(in oklab, var(--color-${token}) ${String(amount)}%, ${onto})`

/** The terminal's colours, as CSS. Black is a surface rather than a text colour: programs use it
 *  behind text, and the minimum contrast lifts black text off it. */
const THEME = {
  foreground: 'var(--color-foreground)',
  background: 'var(--color-inset)',
  cursor: 'var(--color-foreground)',
  cursorAccent: 'var(--color-inset)',
  selectionBackground: mix('primary', 30, 'var(--color-inset)'),
  scrollbarSliderBackground: mix('foreground', 20, 'transparent'),
  scrollbarSliderHoverBackground: mix('foreground', 35, 'transparent'),
  scrollbarSliderActiveBackground: mix('foreground', 45, 'transparent'),
  black: mix('foreground', 14, 'var(--color-inset)'),
  red: ANSI_BASE_COLORS[1],
  green: ANSI_BASE_COLORS[2],
  yellow: ANSI_BASE_COLORS[3],
  blue: ANSI_BASE_COLORS[4],
  magenta: ANSI_BASE_COLORS[5],
  cyan: ANSI_BASE_COLORS[6],
  white: ANSI_BASE_COLORS[7],
  brightBlack: ANSI_BASE_COLORS[8],
  brightRed: ANSI_BASE_COLORS[9],
  brightGreen: ANSI_BASE_COLORS[10],
  brightYellow: ANSI_BASE_COLORS[11],
  brightBlue: ANSI_BASE_COLORS[12],
  brightMagenta: ANSI_BASE_COLORS[13],
  brightCyan: ANSI_BASE_COLORS[14],
  brightWhite: ANSI_BASE_COLORS[15],
} satisfies ITheme

/** Resolves the tokens where the terminal is. xterm.js reads neither `var()` nor a translucent
 *  `color-mix()` (both turn black), so the browser paints each colour and the pixel is read back. */
function readTheme(host: HTMLElement): ITheme {
  const probe = host.ownerDocument.createElement('span')
  probe.hidden = true
  host.append(probe)
  const canvas = host.ownerDocument.createElement('canvas')
  canvas.width = canvas.height = 1
  const context = canvas.getContext('2d', { willReadFrequently: true })
  const resolve = (color: string) => {
    probe.style.color = color
    if (!context) return undefined
    context.clearRect(0, 0, 1, 1)
    context.fillStyle = getComputedStyle(probe).color
    context.fillRect(0, 0, 1, 1)
    const [r = 0, g = 0, b = 0, a = 0] = context.getImageData(0, 0, 1, 1).data
    return `#${[r, g, b, a].map((channel) => channel.toString(16).padStart(2, '0')).join('')}`
  }
  const theme = Object.fromEntries(
    Object.entries(THEME).map(([name, color]) => [name, color && resolve(color)]),
  )
  probe.remove()
  return theme
}

/** Keeps the colours in step with the theme, accent and surface set on `<html>`. */
function followTheme(terminal: Terminal, host: HTMLElement) {
  let shown = JSON.stringify(terminal.options.theme)
  const observer = new MutationObserver(() => {
    const theme = readTheme(host)
    const next = JSON.stringify(theme)
    if (next === shown) return
    shown = next
    terminal.options.theme = theme
  })
  observer.observe(host.ownerDocument.documentElement, { attributes: true })
  return () => {
    observer.disconnect()
  }
}

/** Keeps the size in step with the box. A hidden box has no size: the last one stays. */
function followSize(terminal: Terminal, fit: FitAddon, host: HTMLElement, onFit: () => void) {
  let frame = 0
  const measure = () => {
    const size = fit.proposeDimensions()
    if (!size || !Number.isFinite(size.cols) || !Number.isFinite(size.rows)) return
    if (!host.clientWidth || !host.clientHeight) return
    terminal.resize(size.cols, size.rows)
    onFit()
  }
  measure()
  const observer = new ResizeObserver(() => {
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(measure)
  })
  observer.observe(host)
  return () => {
    cancelAnimationFrame(frame)
    observer.disconnect()
  }
}

/** Scrolls with a finger, which xterm.js doesn't: the program when it handles scrolling itself, the
 *  history otherwise. A tap is not a click in the program, where it could press anything. */
function scrollByTouch(terminal: Terminal, element: HTMLElement) {
  const listeners = new AbortController()
  const { signal } = listeners
  let lastY: number | undefined
  let rest = 0

  const scroll = (touch: Touch, from: number) => {
    const screen = element.querySelector('.xterm-screen')
    if (!screen) return
    const row = screen.clientHeight / terminal.rows
    const mouse = terminal.modes.mouseTrackingMode !== 'none'
    const { steps, rest: left } = takeSteps(
      rest + from - touch.clientY,
      mouse ? row * ROWS_PER_NOTCH : row,
    )
    rest = left
    if (!mouse && terminal.buffer.active.type === 'normal') {
      terminal.scrollLines(steps)
      return
    }
    for (let i = 0; i < Math.abs(steps); i++)
      screen.dispatchEvent(
        new WheelEvent('wheel', {
          deltaY: Math.sign(steps),
          deltaMode: WheelEvent.DOM_DELTA_LINE,
          clientX: touch.clientX,
          clientY: touch.clientY,
          bubbles: true,
          cancelable: true,
        }),
      )
  }

  element.addEventListener(
    'touchstart',
    (event) => {
      // Two fingers zoom the page.
      lastY = event.touches.length === 1 ? event.touches.item(0)?.clientY : undefined
      rest = 0
    },
    { signal, passive: true },
  )
  element.addEventListener(
    'touchmove',
    (event) => {
      const touch = event.touches.item(0)
      if (lastY === undefined || !touch || event.touches.length > 1) return
      event.preventDefault()
      scroll(touch, lastY)
      lastY = touch.clientY
    },
    { signal, passive: false },
  )
  element.addEventListener(
    'touchend',
    (event) => {
      // Otherwise the browser follows with mouse events, which xterm.js sends to the program.
      if (lastY !== undefined) event.preventDefault()
      lastY = undefined
    },
    { signal, passive: false },
  )
  return () => {
    listeners.abort()
  }
}

/** The keys: everything goes to the program but the way out and what the app keeps. */
function handleKeys(terminal: Terminal, element: HTMLElement, options: () => EngineOptions) {
  const listeners = new AbortController()
  const { signal } = listeners
  let keyIsDown = false

  terminal.attachCustomKeyEventHandler((event) => {
    if (event.type === 'keydown') keyIsDown = true
    if (event.type === 'keyup') keyIsDown = false
    const { isLeave, isAppShortcut, onLeave } = options()
    if (isLeave(event)) {
      event.preventDefault()
      if (event.type === 'keydown') {
        keyIsDown = false
        onLeave()
      }
      return false
    }
    if (isAppShortcut(event)) return false
    // xterm.js sends Shift+Tab but, with the rows readable, also lets it move the focus.
    if (event.key === 'Tab' && event.type === 'keydown') event.preventDefault()
    return true
  })

  // With the rows readable, xterm.js lets the keys it handled go on to the page, whose own single
  // key shortcuts would answer what is typed in the program.
  for (const type of ['keydown', 'keypress', 'keyup'] as const)
    element.addEventListener(
      type,
      (event) => {
        const { isLeave, isAppShortcut } = options()
        if (!isLeave(event) && !isAppShortcut(event)) event.stopPropagation()
      },
      { signal },
    )

  // Also with the rows readable, xterm.js drops text that comes without a key: dictation, an emoji
  // picker, a suggestion on a phone.
  terminal.textarea?.addEventListener(
    'input',
    (event) => {
      if (!(event instanceof InputEvent) || event.inputType !== 'insertText') return
      if (event.data && !keyIsDown && !event.isComposing) terminal.input(event.data)
    },
    { signal },
  )
  return () => {
    listeners.abort()
  }
}

/** Silences xterm.js's live region. It announces each character a program draws, and a full-screen
 *  program draws all the time; it would also grow for as long as the terminal stays open. */
function silence(element: HTMLElement) {
  const region = element.querySelector('.live-region')
  if (!region) return
  region.setAttribute('aria-live', 'off')
  Object.defineProperty(region, 'textContent', { get: () => '', set: () => undefined })
}

/** Waits for the font: measured before it loads, the columns would be those of the fallback. */
async function loadFont(size: number, family: string) {
  try {
    await Promise.all(
      ['400', '600'].map((weight) => document.fonts.load(`${weight} ${String(size)}px ${family}`)),
    )
  } catch {
    // The fallback font is drawn then, and measured as it is.
  }
}

/** Opens a terminal in `host`, whose font it takes. */
async function openEngine(host: HTMLElement, initial: EngineOptions): Promise<Engine> {
  let options = initial
  const style = getComputedStyle(host)
  const fontSize = parseFloat(style.fontSize)
  await loadFont(fontSize, style.fontFamily)

  const terminal = new Terminal({
    fontFamily: style.fontFamily,
    fontSize,
    fontWeightBold: '600',
    scrollback: options.scrollback,
    minimumContrastRatio: options.minimumContrastRatio,
    disableStdin: options.readOnly,
    // The rows as text, for a screen reader: a page can't know whether there is one.
    screenReaderMode: true,
    theme: readTheme(host),
  })
  const fit = new FitAddon()
  terminal.loadAddon(fit)
  terminal.open(host)
  const { element, textarea } = terminal
  if (!element || !textarea) throw new Error('xterm.js did not open')
  // The button next to the terminal is the way in with Tab, and where one comes out.
  textarea.tabIndex = -1
  silence(element)

  const name = () => {
    textarea.setAttribute('aria-label', options.label)
    textarea.setAttribute('aria-describedby', options.describedBy)
  }
  name()

  let session: TerminalEmulatorSession | undefined
  let measured = false
  let told = ''
  const tellSize = () => {
    const size = `${String(terminal.cols)}x${String(terminal.rows)}`
    if (!session || !measured || size === told) return
    told = size
    session.resize?.(terminal.cols, terminal.rows)
  }

  const encoder = new TextEncoder()
  terminal.onData((data) => session?.write(encoder.encode(data)))
  terminal.onBinary((data) => session?.write(bytesOfBinary(data)))

  const stops = [
    handleKeys(terminal, element, () => options),
    scrollByTouch(terminal, element),
    followTheme(terminal, host),
    followSize(terminal, fit, host, () => {
      measured = true
      tellSize()
    }),
  ]

  return {
    focus: () => {
      terminal.focus()
    },
    sendKey: (key) => {
      terminal.input(keySequence(key, terminal.modes.applicationCursorKeysMode))
    },
    connect: (next) => {
      session = next
      told = ''
      // The previous picture stays until there is something to show in its place.
      let fresh = true
      const stop = next.onData((data) => {
        if (session !== next) return
        if (fresh) terminal.reset()
        fresh = false
        terminal.write(data)
      })
      tellSize()
      return () => {
        stop()
        if (session === next) session = undefined
      }
    },
    setOptions: (next) => {
      options = next
      name()
      terminal.options.scrollback = next.scrollback
      terminal.options.minimumContrastRatio = next.minimumContrastRatio
      terminal.options.disableStdin = next.readOnly
    },
    dispose: () => {
      for (const stop of stops) stop()
      terminal.dispose()
    },
  }
}

export { type Engine, type EngineOptions, openEngine }
