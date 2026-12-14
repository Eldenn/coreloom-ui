---
'@coreloom/ui': minor
---

### Added

- **HighlightedCodeViewer** (new item `highlighted-code-viewer`, in `editors`, experimental): CodeViewer with syntax colours for TypeScript, TSX, JavaScript, JSX, JSON, CSS, HTML, Markdown, Python and SQL, in the same colours as CodeEditor (from the theme tokens, dark and light). `language` takes a name or a file extension; any other language stays plain text. It takes every CodeViewer prop (line numbers, `highlight`, wrap, Copy, `startLine`); a `renderLine` you pass still wins. Each grammar loads the first time code in its language is shown, and the box is `aria-busy` until then. `useHighlightedLines(code, language)` is the same as a hook.
- **code-highlight** (new lib item): `highlightLines(code, language)` parses the whole text once with the language's Lezer grammar and answers each line's coloured tokens, so comments and strings that span lines are coloured on every line; null for an unknown language.
- **code-token-styles** (new lib item): the colour of each kind of code token, shared by CodeEditor and HighlightedCodeViewer.

### Changed

- **CodeEditor** reads its token colours from `@/lib/code-token-styles` (installed with it); the colours themselves don't change.
- **CodeViewer** is unchanged and still installs no grammar; its guide points to HighlightedCodeViewer for built-in colours.
