# TerminalEmulator

> **Experimental.** This item may still change in a minor release, with an **Upgrading** note in the changelog. See [VERSIONING.md](https://github.com/Eldenn/coreloom-ui/blob/main/VERSIONING.md).

A terminal for programs that draw the whole screen: vim, htop, tmux, an agent's command line. xterm.js draws it, and loads when the first terminal opens (about 90 KB compressed). It reaches nothing itself: your app carries the bytes, through a WebSocket for example. For a command line your app answers, line by line, Terminal is lighter.

**The consumer provides** a `session` (`onData`, `write`, `resize`) and an `aria-label` that names the program, and optionally `readOnly`, `autoFocus` (false), `scrollback` (1,000 rows), `minimumContrastRatio` (4.5), `leaveHotkey` (`"ctrl+shift+enter"`) and `isAppShortcut(event)`. Give it a height: the program gets as many rows as fit.

- **Session.** `onData(listener)` is called once the terminal is ready: give it bytes or text, and return a function that stops. `write(bytes)` gets everything meant for the program: keys, pasted text, the mouse, and answers the terminal makes by itself. `resize(columns, rows)` is called once at the start, then on each change; a hidden terminal waits until it shows.
- **Connections.** Keep the same `session` object from one render to the next. Another object is another connection: the last screen stays until the new one shows something, then starts again empty. What the terminal showed goes away with the component, so the program (or tmux) should draw its screen again when one comes back. Set `scrollback={0}` when tmux keeps the history.
- **Connection lost.** Set `readOnly`: the last screen stays, and "Typing is off" is shown and announced. Say why, and what to do, next to the terminal.
- **Keyboard.** Every key goes to the program, Tab and Escape included. The button under the terminal is its only Tab stop: Enter goes in, and Ctrl+Shift+Enter comes back to it, as the bar says while one types. Keys for which `isAppShortcut` returns true go to your app instead. Near keys reach the program: Ctrl+Enter sends Enter.
- **Phones.** A finger scrolls the program, or the history; two fingers zoom the page. A tap never clicks in the program nor opens the keyboard: the button does. For short answers, add your own bar of keys with `ref`: `sendKey("ArrowUp")` sends the form the program expects at that moment, and `focus()` opens the keyboard.
- **Colours and font.** The 16 colours, the text, the cursor and the selection come from the tokens, and follow the theme, accent and surface set on `<html>`. Other colours are the program's. `minimumContrastRatio` lifts text that lacks contrast, except dim text (half the ratio) and the characters that draw boxes and bars. 1 leaves every colour as sent.
- **Screen readers.** The rows on screen can be read line by line. What changes is not announced: a full-screen program redraws all the time. When something needs the person (a question, the end of a task), announce it from your app. The history inside tmux is not in the page.
- **When xterm.js can't load** (the network drops, a new release removed the file), the terminal says so and offers to reload the page. Safari keeps the failure for the tab even then: opening the page in another tab works.
- **Content Security Policy.** xterm.js writes inline styles: `style-src` needs `'unsafe-inline'`.

**In an app:** `pnpm dlx shadcn@latest add @coreloom/terminal-emulator` and import from `@/components/ui/terminal-emulator`.
