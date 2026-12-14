# @coreloom/highlighted-code-viewer

Stability: experimental. Written by `pnpm api:report` from the code; don't edit it by hand.

## src/components/ui/highlighted-code-viewer.tsx

```ts
function HighlightedCodeViewer
HighlightedCodeViewer.code: string
HighlightedCodeViewer.language?: string | undefined
HighlightedCodeViewer.title?: React.ReactNode
HighlightedCodeViewer.lineNumbers?: boolean | undefined
HighlightedCodeViewer.startLine?: number | undefined
HighlightedCodeViewer.highlight?: string | readonly number[] | undefined
HighlightedCodeViewer.wrap?: boolean | undefined
HighlightedCodeViewer.defaultWrap?: boolean | undefined
HighlightedCodeViewer.onWrapChange?: ((wrap: boolean) => void) | undefined
HighlightedCodeViewer.copyable?: boolean | undefined
HighlightedCodeViewer.renderLine?: ((line: string, number: number) => React.ReactNode) | undefined
HighlightedCodeViewer.maxHeight?: string | undefined
HighlightedCodeViewer.className?: string | undefined
HighlightedCodeViewer.aria-label?: string | undefined
function useHighlightedLines(code: string, language: string | undefined) => CodeToken[][] | null
```
