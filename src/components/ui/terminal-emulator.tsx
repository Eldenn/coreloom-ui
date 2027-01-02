'use client'

// Coreloom UI — TerminalEmulator. A terminal for full-screen programs (vim, htop, tmux, an agent's
// command line), drawn by xterm.js, which loads when the first one opens. It reaches nothing
// itself: your app gives a `session` with the bytes to show, and gets what is typed and the size.
// For a command line your app answers, line by line, Terminal is lighter.
//
//   <TerminalEmulator
//     aria-label="Claude Code"
//     session={{
//       onData: (show) => socket.listen(show),
//       write: (bytes) => socket.send(bytes),
//       resize: (columns, rows) => socket.send(JSON.stringify({ columns, rows })),
//     }}
//   />
import * as React from 'react'

import { Button } from '@/components/ui/button'
import { Hotkey, matchesHotkey, parseHotkey } from '@/components/ui/keyboard-shortcuts'
import { Spinner } from '@/components/ui/spinner'
import type { Engine, EngineOptions } from '@/components/ui/terminal-emulator-engine'
import type {
  TerminalEmulatorKey,
  TerminalEmulatorSession,
} from '@/components/ui/terminal-emulator-model'
import { useCoreloomI18n } from '@/lib/i18n'
import { cn } from '@/lib/utils'

interface TerminalEmulatorHandle {
  /** Puts the keyboard in the terminal, as soon as it is ready. */
  focus: () => void
  /** Presses a key for the person, in the form the program expects at that moment. */
  sendKey: (key: TerminalEmulatorKey) => void
}

type EngineState =
  { status: 'loading' } | { status: 'ready'; engine: Engine } | { status: 'failed' }

/** xterm.js in `host`, loaded on demand, its options kept up to date. */
function useEngine(host: React.RefObject<HTMLDivElement | null>, options: EngineOptions) {
  const [state, setState] = React.useState<EngineState>({ status: 'loading' })
  const latest = React.useRef(options)
  const engine = state.status === 'ready' ? state.engine : undefined

  React.useEffect(() => {
    latest.current = options
    engine?.setOptions(options)
  })

  React.useEffect(() => {
    const element = host.current
    if (!element) return
    const life = { over: false }
    const isOver = () => life.over
    let opened: Engine | undefined
    const open = async () => {
      try {
        const { openEngine } = await import('@/components/ui/terminal-emulator-engine')
        // Unmounted while it loaded: nothing to open any more.
        if (isOver()) return
        opened = await openEngine(element, latest.current)
        if (isOver()) opened.dispose()
        else setState({ status: 'ready', engine: opened })
      } catch {
        if (!isOver()) setState({ status: 'failed' })
      }
    }
    void open()
    return () => {
      life.over = true
      opened?.dispose()
    }
  }, [host])

  return { status: state.status, engine }
}

function TerminalEmulator({
  session,
  readOnly = false,
  autoFocus = false,
  leaveHotkey = 'ctrl+shift+enter',
  isAppShortcut,
  scrollback = 1000,
  minimumContrastRatio = 4.5,
  ref,
  className,
  'aria-label': ariaLabel,
}: {
  /**
   * The program to show. Keep the same object from one render to the next: another one starts
   * again from an empty screen, once it has something to show.
   */
  session?: TerminalEmulatorSession
  /** Shows the program without typing in it, while the connection is lost for example. */
  readOnly?: boolean
  /** Puts the keyboard in the terminal when it opens. */
  autoFocus?: boolean
  /** The keys that leave the terminal, since Tab goes to the program. */
  leaveHotkey?: string
  /** Whether your app keeps a key for itself (its command palette…) instead of the program. */
  isAppShortcut?: (event: KeyboardEvent) => boolean
  /** Rows of history kept. 0 when the program keeps its own, as tmux does. */
  scrollback?: number
  /** The contrast given to the program's text, 1 to leave its colours as they are. */
  minimumContrastRatio?: number
  ref?: React.Ref<TerminalEmulatorHandle>
  className?: string
  'aria-label'?: string
}) {
  const t = useCoreloomI18n().messages.terminalEmulator
  const host = React.useRef<HTMLDivElement>(null)
  const enter = React.useRef<HTMLButtonElement>(null)
  const wantsFocus = React.useRef(autoFocus)
  const [typing, setTyping] = React.useState(false)
  const hintId = React.useId()
  const leaves = (event: KeyboardEvent) =>
    parseHotkey(leaveHotkey).some((hotkey) => matchesHotkey(event, hotkey))

  const { status, engine } = useEngine(host, {
    scrollback,
    minimumContrastRatio,
    readOnly,
    label: t.input,
    describedBy: hintId,
    isLeave: leaves,
    isAppShortcut: (event) => isAppShortcut?.(event) ?? false,
    onLeave: () => enter.current?.focus(),
  })

  React.useEffect(
    () => (engine && session ? engine.connect(session) : undefined),
    [engine, session],
  )

  React.useEffect(() => {
    if (!engine || !wantsFocus.current) return
    wantsFocus.current = false
    engine.focus()
  }, [engine])

  const focus = () => {
    if (engine) engine.focus()
    else wantsFocus.current = true
  }
  React.useImperativeHandle(ref, () => ({ focus, sendKey: (key) => engine?.sendKey(key) }))

  return (
    <section
      data-slot="terminal-emulator"
      aria-label={ariaLabel ?? t.label}
      aria-busy={status === 'loading' || undefined}
      className={cn(
        'flex min-h-0 min-w-0 flex-col overflow-hidden rounded-lg border border-border bg-inset',
        className,
      )}
    >
      <div
        className={cn('relative min-h-0 flex-1 p-2', typing && 'ring-[3px] ring-inset ring-ring')}
      >
        <div
          ref={host}
          data-slot="terminal-emulator-screen"
          onFocus={() => setTyping(true)}
          onBlur={() => setTyping(false)}
          className="size-full touch-pinch-zoom overflow-hidden font-mono text-[13px]"
        />
        {status === 'ready' ? null : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-4 text-center text-[13px] text-muted-foreground">
            {status === 'loading' ? (
              <span role="status" className="flex items-center gap-2">
                <Spinner aria-hidden />
                {t.loading}
              </span>
            ) : (
              <>
                <span role="alert">{t.failed}</span>
                {/* A browser remembers a module that failed: only a new page asks for it again. */}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => window.location.reload()}
                >
                  {t.reload}
                </Button>
              </>
            )}
          </div>
        )}
      </div>
      <div className="flex min-h-8 shrink-0 items-center gap-3 border-t border-border-subtle px-1.5 text-[12px] text-muted-foreground">
        <Button
          ref={enter}
          type="button"
          variant="ghost"
          size="sm"
          disabled={status !== 'ready'}
          onClick={focus}
          onKeyDown={(event) => {
            // Still held after leaving, the keys would press this button and go back in.
            if (event.repeat || leaves(event.nativeEvent)) event.preventDefault()
          }}
          className="shrink-0 pointer-coarse:h-11"
        >
          {readOnly ? t.read : t.type}
        </Button>
        <span role="status" className="truncate">
          {readOnly ? t.readOnly : ''}
        </span>
        <span
          id={hintId}
          className={cn(
            'ml-auto flex items-center gap-1.5 truncate pr-1.5',
            !typing && 'invisible',
          )}
        >
          <Hotkey keys={leaveHotkey} />
          {t.leave}
        </span>
      </div>
    </section>
  )
}

export {
  TerminalEmulator,
  type TerminalEmulatorHandle,
  type TerminalEmulatorKey,
  type TerminalEmulatorSession,
}
