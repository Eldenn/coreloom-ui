# @coreloom/terminal-emulator

Stability: experimental. Written by `pnpm api:report` from the code; don't edit it by hand.

## src/components/ui/terminal-emulator.tsx

```ts
function TerminalEmulator
TerminalEmulator.session?: TerminalEmulatorSession | undefined
TerminalEmulator.readOnly?: boolean | undefined
TerminalEmulator.autoFocus?: boolean | undefined
TerminalEmulator.leaveHotkey?: string | undefined
TerminalEmulator.isAppShortcut?: ((event: KeyboardEvent) => boolean) | undefined
TerminalEmulator.scrollback?: number | undefined
TerminalEmulator.minimumContrastRatio?: number | undefined
TerminalEmulator.ref?: React.Ref<TerminalEmulatorHandle> | undefined
TerminalEmulator.className?: string | undefined
TerminalEmulator.aria-label?: string | undefined
type TerminalEmulatorHandle = {}
TerminalEmulatorHandle.focus: () => void
TerminalEmulatorHandle.sendKey: (key: TerminalEmulatorKey) => void
type TerminalEmulatorKey = 'ArrowUp' | 'ArrowDown' | 'ArrowLeft' | 'ArrowRight' | 'Enter' | 'Escape' | 'Tab' | 'Shift+Tab' | 'Ctrl+C'
type TerminalEmulatorSession = {}
TerminalEmulatorSession.onData: (listener: (data: string | Uint8Array) => void) => () => void
TerminalEmulatorSession.write: (data: Uint8Array) => void
TerminalEmulatorSession.resize?: ((columns: number, rows: number) => void) | undefined
```

## src/components/ui/terminal-emulator-engine.ts

```ts
type Engine = {}
Engine.focus: () => void
Engine.sendKey: (key: TerminalEmulatorKey) => void
Engine.connect: (session: TerminalEmulatorSession) => () => void
Engine.setOptions: (options: EngineOptions) => void
Engine.dispose: () => void
type EngineOptions = {}
EngineOptions.scrollback: number
EngineOptions.minimumContrastRatio: number
EngineOptions.readOnly: boolean
EngineOptions.label: string
EngineOptions.describedBy: string
EngineOptions.isLeave: (event: KeyboardEvent) => boolean
EngineOptions.isAppShortcut: (event: KeyboardEvent) => boolean
EngineOptions.onLeave: () => void
function openEngine(host: HTMLElement, initial: EngineOptions) => Promise<Engine>
```

## src/components/ui/terminal-emulator-model.ts

```ts
function bytesOfBinary(data: string) => Uint8Array
function keySequence(key: TerminalEmulatorKey, applicationCursorKeys: boolean) => string
function takeSteps(distance: number, step: number) => { steps: number; rest: number; }
type TerminalEmulatorKey = 'ArrowUp' | 'ArrowDown' | 'ArrowLeft' | 'ArrowRight' | 'Enter' | 'Escape' | 'Tab' | 'Shift+Tab' | 'Ctrl+C'
type TerminalEmulatorSession = {}
TerminalEmulatorSession.onData: (listener: (data: string | Uint8Array) => void) => () => void
TerminalEmulatorSession.write: (data: Uint8Array) => void
TerminalEmulatorSession.resize?: ((columns: number, rows: number) => void) | undefined
```
