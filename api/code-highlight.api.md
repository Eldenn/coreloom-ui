# @coreloom/code-highlight

Stability: experimental. Written by `pnpm api:report` from the code; don't edit it by hand.

## src/lib/code-highlight.ts

```ts
type CodeHighlightLanguage = 'json' | 'html' | 'markdown' | 'javascript' | 'jsx' | 'typescript' | 'tsx' | 'css' | 'python' | 'sql'
function codeHighlightLanguage(name: string | undefined) => CodeHighlightLanguage | null
type CodeToken = {}
CodeToken.text: string
CodeToken.style?: React.CSSProperties | undefined
function highlightLines(code: string, language: string | undefined) => Promise<CodeToken[][] | null>
function normaliseCode(code: string) => string
```
