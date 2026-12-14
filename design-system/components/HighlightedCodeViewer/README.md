# HighlightedCodeViewer

CodeViewer with syntax colours, in CodeEditor's colours from the theme tokens: TypeScript, TSX, JavaScript, JSX, JSON, CSS, HTML, Markdown, Python and SQL.

**The consumer provides** `code` and a `language` (name or extension: `"tsx"`, `"py"`, `"sql"`…), and any CodeViewer prop (`title`, `highlight`, `startLine`, `wrap`, `maxHeight`, `copyable`). A `renderLine` you pass wins over the colours. `highlightLines(code, language)` answers each line's coloured tokens, or null for an unknown language.

- One parse of the whole text: comments and strings that span lines stay coloured on each line.
- Each grammar loads on first use; until then, and for other languages, the code is plain text.
- Only logs or plain text? CodeViewer installs no grammar.

_On `window.CoreloomUIDesignSystem_ff5f32`; in an app, `pnpm dlx shadcn@latest add @coreloom/highlighted-code-viewer` and import from `@/components/ui/highlighted-code-viewer`._
