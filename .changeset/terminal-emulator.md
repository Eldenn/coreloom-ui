---
'@coreloom/ui': minor
---

### Added

- **TerminalEmulator** (`@coreloom/terminal-emulator`, experimental): a terminal for full-screen programs (vim, htop, tmux, an agent's command line), drawn by xterm.js, which loads when the first one opens. Your app gives a `session`: `onData` for the bytes to show, `write` for what is typed, `resize` for the size in characters. Every key goes to the program, Tab included, and Ctrl+Shift+Enter leaves (`leaveHotkey` changes it, `isAppShortcut` keeps some for your app). Colours and font come from the tokens in both themes, the rows can be read by a screen reader, a finger scrolls, and `ref` has `focus()` and `sendKey()` for a bar of keys on a phone. New messages: `terminalEmulator`.
- **AnsiOutput**: exports `ANSI_BASE_COLORS`, the 16 base colours made from the tokens.
