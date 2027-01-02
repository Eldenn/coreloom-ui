import type { Meta, StoryObj } from '@storybook/react-vite'
import * as React from 'react'

import { Button } from '@/components/ui/button'
import {
  TerminalEmulator,
  type TerminalEmulatorHandle,
  type TerminalEmulatorSession,
} from '@/components/ui/terminal-emulator'

import { claudePhoneScreen, claudeScreen, htopScreen, vimScreen } from './terminal-emulator-data'

/** A program that only ever shows one screen. */
const showing = (screen: string): TerminalEmulatorSession => ({
  onData: (show) => {
    show(screen)
    return () => {}
  },
  write: () => {},
})

const vim = showing(vimScreen)
const htop = showing(htopScreen)
const claude = showing(claudeScreen)
const claudePhone = showing(claudePhoneScreen)

/**
 * A pretend full-screen program: it draws its size, and what it receives as it receives it. In an
 * app, the session goes through a WebSocket to a process on a PTY.
 */
function createKeyViewer(): TerminalEmulatorSession {
  const received: string[] = []
  let size = ''
  let show: (data: string) => void = () => {}
  const draw = () => {
    const rows = received.slice(-8).map((text) => `\x1b[36m›\x1b[0m ${text}`)
    show(
      `\x1b[?1049h\x1b[2J\x1b[H\x1b[1mKey viewer\x1b[0m  ${size}\r\n\x1b[2mType: each key shows as the program gets it.\x1b[0m\r\n\r\n${rows.join('\r\n')}`,
    )
  }
  return {
    onData: (listener) => {
      show = listener
      draw()
      return () => {
        show = () => {}
      }
    },
    write: (data) => {
      received.push(JSON.stringify(new TextDecoder().decode(data)))
      draw()
    },
    resize: (columns, rows) => {
      size = `${columns} × ${rows}`
      draw()
    },
  }
}

const meta = {
  title: 'Components/Developer/Terminal emulator',
  component: TerminalEmulator,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'A terminal for full-screen programs (vim, htop, tmux, an agent’s command line), drawn by xterm.js. The consumer provides a `session`: `onData` gives the bytes to show, `write` gets what is typed, `resize` the size in characters. Every key goes to the program, Tab included; Ctrl+Shift+Enter leaves. `ref` has `focus()` and `sendKey()`, for a bar of keys on a phone.',
      },
    },
  },
  args: { session: vim, scrollback: 0, className: 'h-[480px] max-w-3xl' },
  argTypes: {
    minimumContrastRatio: { control: { type: 'range', min: 1, max: 21, step: 0.5 } },
    leaveHotkey: { control: 'text' },
    session: { control: false },
    ref: { control: false },
  },
} satisfies Meta<typeof TerminalEmulator>
export default meta
type Story = StoryObj<typeof meta>

/** vim, recorded. */
export const Default: Story = { args: { 'aria-label': 'vim' } }

/** htop, recorded: bars, a selected row and keys on coloured backgrounds. */
export const Htop: Story = { args: { session: htop, 'aria-label': 'htop' } }

/** Claude Code's first start, recorded. */
export const ClaudeCode: Story = { args: { session: claude, 'aria-label': 'Claude Code' } }

/** At the width of a phone. A finger scrolls the program; a tap never clicks in it. */
export const Phone: Story = {
  args: {
    session: claudePhone,
    'aria-label': 'Claude Code',
    className: 'h-[480px] w-[358px] max-w-full',
  },
}

/** A program that shows what it receives: type, resize the window, press Tab. The app keeps
 *  Ctrl+K (⌘K) for itself. */
export const Keys: Story = {
  render: function Render(args) {
    const [session] = React.useState(createKeyViewer)
    return <TerminalEmulator {...args} session={session} aria-label="Key viewer" />
  },
  args: {
    className: 'h-[280px] max-w-3xl',
    isAppShortcut: (event) => event.key === 'k' && (event.ctrlKey || event.metaKey),
  },
}

/** A new connection is a new session: the screen starts again once the program shows something. */
export const Reconnect: Story = {
  render: function Render(args) {
    const [session, setSession] = React.useState(createKeyViewer)
    return (
      <div className="flex max-w-3xl flex-col items-start gap-3">
        <TerminalEmulator {...args} session={session} aria-label="Key viewer" />
        <Button type="button" variant="outline" onClick={() => setSession(createKeyViewer())}>
          Reconnect
        </Button>
      </div>
    )
  },
  args: { className: 'h-[280px] w-full' },
}

/** An app's own bar of keys, for a phone: `sendKey` presses them for the person. */
export const WithKeyBar: Story = {
  render: function Render(args) {
    const [session] = React.useState(createKeyViewer)
    const terminal = React.useRef<TerminalEmulatorHandle>(null)
    return (
      <div className="flex max-w-md flex-col gap-2">
        <TerminalEmulator {...args} ref={terminal} session={session} aria-label="Key viewer" />
        <div className="grid grid-cols-4 gap-2">
          {(
            [
              ['ArrowUp', '↑', 'Up'],
              ['ArrowDown', '↓', 'Down'],
              ['Escape', 'Esc', 'Escape'],
              ['Enter', 'Enter', 'Enter'],
            ] as const
          ).map(([key, text, name]) => (
            <Button
              key={key}
              type="button"
              variant="outline"
              aria-label={name}
              className="h-11"
              onClick={() => terminal.current?.sendKey(key)}
            >
              {text}
            </Button>
          ))}
        </div>
      </div>
    )
  },
  args: { className: 'h-[280px]' },
}

/** The connection is lost: the last screen stays, and says that nothing can be typed. */
export const ReadOnly: Story = {
  render: function Render(args) {
    const [session] = React.useState(createKeyViewer)
    return <TerminalEmulator {...args} session={session} aria-label="Key viewer" />
  },
  args: { readOnly: true, className: 'h-[280px] max-w-3xl' },
}

/** Nothing to show yet: the program has not started. */
export const Empty: Story = { args: { session: undefined, className: 'h-[220px] max-w-3xl' } }

export const French: Story = {
  globals: { locale: 'fr' },
  args: { session: claude, 'aria-label': 'Claude Code' },
}
