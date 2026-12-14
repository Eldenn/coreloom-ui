# HighlightedCodeViewer

> **Experimental.** This item may still change in a minor release, with an **Upgrading** note in the changelog. See [VERSIONING.md](https://github.com/Eldenn/coreloom-ui/blob/main/VERSIONING.md).

CodeViewer with syntax colours: the code panel of a review, a file opened from a graph, a snippet in a doc. It colours TypeScript, TSX, JavaScript, JSX, JSON, CSS, HTML, Markdown, Python and SQL with the Lezer grammars CodeEditor uses, in the same colours, taken from the theme tokens (dark and light).

**The consumer provides** `code` and a `language`, by name or file extension (`"tsx"`, `"ts"`, `"python"`, `"py"`, `"sql"`, `"md"`…), and any CodeViewer prop: `title`, `highlight`, `startLine`, `lineNumbers` (true), `wrap` / `defaultWrap` / `onWrapChange`, `maxHeight`, `copyable` (true). A `renderLine` you pass still wins over the colours. `useHighlightedLines(code, language)` gives the coloured tokens of each line as a hook (null until the grammar has loaded, or for a language it doesn't know).

- Outside React, `highlightLines(code, language)` from `@/lib/code-highlight` answers the same tokens in a promise.
- The whole text is parsed once, so a block comment or a template string that spans lines is coloured on each of its lines.
- Each language's grammar loads the first time code in that language is shown (a separate chunk in apps that split code). Until then, and for any other language (YAML, Go, a log), the code shows as plain text; the box is `aria-busy` while a grammar loads.
- Colour is never the only information: the text is the same with or without it, and screen readers read the code as CodeViewer does.
- Line numbers, highlighted lines, wrap and Copy work as in CodeViewer. Copy takes the code as given.
- Only showing logs or plain text? Use CodeViewer: it doesn't install the grammars.

**In an app:** `pnpm dlx shadcn@latest add @coreloom/highlighted-code-viewer` and import from `@/components/ui/highlighted-code-viewer`.
