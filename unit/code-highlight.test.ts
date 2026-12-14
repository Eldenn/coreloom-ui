// highlightLines: one parse of the whole text, split back into CodeViewer's lines, so tokens that
// span lines (block comments, template strings) keep their colour on every line.
import { describe, expect, it } from 'vitest'

import { codeHighlightLanguage, type CodeToken, highlightLines } from '@/lib/code-highlight'

const COMMENT = 'color-mix(in oklab, var(--color-muted-foreground) 80%, var(--color-foreground))'
const STRING = 'color-mix(in oklab, var(--color-success) 85%, var(--color-foreground))'
const KEYWORD = 'color-mix(in oklab, var(--color-chart-2) 85%, var(--color-foreground))'

/** The line's text, back from its tokens. */
const text = (line: CodeToken[] | undefined) => (line ?? []).map((token) => token.text).join('')
/** The colour of the token holding `piece` on the line. */
const colourOf = (line: CodeToken[] | undefined, piece: string) =>
  line?.find((token) => token.text.includes(piece))?.style?.color

async function lines(code: string, language: string) {
  const result = await highlightLines(code, language)
  if (!result) throw new Error(`no highlighting for ${language}`)
  return result
}

describe('highlightLines', () => {
  it('keeps a block comment coloured on every line it spans', async () => {
    const code = 'const a = 1\n/* first\n   second\n   third */\nconst b = 2\n'
    const out = await lines(code, 'ts')
    expect(out).toHaveLength(5)
    expect(colourOf(out[1], 'first')).toBe(COMMENT)
    expect(colourOf(out[2], 'second')).toBe(COMMENT)
    expect(colourOf(out[3], 'third')).toBe(COMMENT)
    expect(colourOf(out[4], 'const')).toBe(KEYWORD)
    expect(out.map(text)).toEqual(code.replace(/\n$/, '').split('\n'))
  })

  it('keeps a template string coloured across lines, and its expression not', async () => {
    const code = 'const sql = `\n  select *\n  from ${table}\n`'
    const out = await lines(code, 'tsx')
    expect(colourOf(out[1], 'select')).toBe(STRING)
    expect(colourOf(out[2], 'from')).toBe(STRING)
    expect(colourOf(out[2], 'table')).not.toBe(STRING)
  })

  it('splits lines as CodeViewer does (CRLF, one trailing newline dropped, empty lines kept)', async () => {
    const out = await lines('a = 1\r\n\r\nb = "x"\r\n', 'python')
    expect(out.map(text)).toEqual(['a = 1', '', 'b = "x"'])
    expect(out[1]).toEqual([])
    expect(colourOf(out[2], '"x"')).toBe(STRING)
  })

  it('colours every supported language', async () => {
    const samples: [string, string, string, string][] = [
      ['json', '{"name": "app"}', '"app"', STRING],
      ['css', '/* note */ a { color: red }', 'note', COMMENT],
      ['html', '<!-- note -->\n<p class="x">hi</p>', 'note', COMMENT],
      ['markdown', '# Title\n\ntext', 'Title', 'var(--color-primary-text)'],
      ['python', '# note\nx = 1', 'note', COMMENT],
      ['sql', "SELECT name FROM users WHERE id = 'a'", 'SELECT', KEYWORD],
      ['jsx', 'const a = <div>hi</div>', 'const', KEYWORD],
      ['javascript', 'return "x"', '"x"', STRING],
    ]
    for (const [language, code, piece, colour] of samples) {
      const out = await lines(code, language)
      const found = out.map((line) => colourOf(line, piece)).find(Boolean)
      expect(found, language).toBe(colour)
    }
  })

  it('answers null for an unknown language or none', async () => {
    expect(await highlightLines('a: 1', 'yaml')).toBeNull()
    expect(await highlightLines('a: 1', 'server.log')).toBeNull()
    expect(await highlightLines('a: 1', undefined)).toBeNull()
  })

  it('never loses text, even in broken code', async () => {
    const code = 'function (( {\n  "unterminated\n}}} /* open'
    const out = await lines(code, 'ts')
    expect(out.map(text)).toEqual(code.split('\n'))
  })
})

describe('codeHighlightLanguage', () => {
  it('reads names and extensions in any case', () => {
    expect(codeHighlightLanguage('TS')).toBe('typescript')
    expect(codeHighlightLanguage('.tsx')).toBe('tsx')
    expect(codeHighlightLanguage('Python')).toBe('python')
    expect(codeHighlightLanguage('md')).toBe('markdown')
    expect(codeHighlightLanguage('sql')).toBe('sql')
    expect(codeHighlightLanguage('bash')).toBeNull()
    expect(codeHighlightLanguage('')).toBeNull()
  })
})
