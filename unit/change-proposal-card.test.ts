// ChangeProposalCard and FieldDiff: the pure helpers (the state an operation shows, the fields
// that differ between two records), and the promise that every text reaches the page as text —
// an agent's HTML, Markdown or script never becomes markup, and only http(s) links are followed.
import * as React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import {
  type ChangeOperation,
  changeOperationState,
  ChangeProposalCard,
  type ChangeProposalCardProps,
} from '@/components/ui/change-proposal-card'
import { diffFields, FieldDiff } from '@/components/ui/field-diff'
import { CoreloomI18nProvider } from '@/lib/i18n'

const h = React.createElement

const render = (props: ChangeProposalCardProps) =>
  renderToStaticMarkup(h(ChangeProposalCard, props))

const HOSTILE =
  '<script>alert(1)</script> <img src=x onerror="alert(2)"> **bold** [link](https://x.dev) # Title'

describe('changeOperationState', () => {
  it('is pending by default and keeps the status the app gave', () => {
    expect(changeOperationState({})).toBe('pending')
    for (const status of ['pending', 'accepted', 'refused', 'stale', 'failed'] as const)
      expect(changeOperationState({ status })).toBe(status)
  })

  it('shows a pending operation that waits for others as blocked', () => {
    expect(changeOperationState({ blockedBy: ['Add element Refund'] })).toBe('blocked')
    expect(changeOperationState({ status: 'pending', blockedBy: ['A', 'B'] })).toBe('blocked')
    expect(changeOperationState({ blockedBy: [] })).toBe('pending')
  })

  it('never shows a settled operation as blocked', () => {
    expect(changeOperationState({ status: 'accepted', blockedBy: ['A'] })).toBe('accepted')
    expect(changeOperationState({ status: 'stale', blockedBy: ['A'] })).toBe('stale')
  })
})

describe('diffFields', () => {
  it('keeps only the fields that differ, before’s order first, then the new keys', () => {
    expect(
      diffFields(
        { name: 'Order', kind: 'class', note: 'old' },
        { kind: 'interface', name: 'Order', note: 'old', owner: 'Ana' },
      ),
    ).toEqual([
      { name: 'kind', before: 'class', after: 'interface' },
      { name: 'owner', before: undefined, after: 'Ana' },
    ])
  })

  it('treats null, undefined and the empty string as the same empty value', () => {
    expect(diffFields({ a: null, b: '', c: undefined }, { a: '', b: undefined, c: null })).toEqual(
      [],
    )
    expect(diffFields({ a: 'x' }, { a: null })).toEqual([{ name: 'a', before: 'x', after: null }])
    expect(diffFields({}, {})).toEqual([])
  })

  it('names fields with labels, and falls back to the key', () => {
    expect(
      diffFields(
        { visibility: 'public', x: '1' },
        { visibility: 'internal', x: '2' },
        {
          labels: { visibility: 'Visibility' },
        },
      ).map((field) => field.name),
    ).toEqual(['Visibility', 'x'])
  })

  it('reads only the records’ own keys, never what objects inherit', () => {
    expect(diffFields({ constructor: 'b', toString: 'x' }, { toString: 'x' })).toEqual([
      { name: 'constructor', before: 'b', after: undefined },
    ])
    expect(diffFields({}, { valueOf: 'v' })).toEqual([
      { name: 'valueOf', before: undefined, after: 'v' },
    ])
    expect(diffFields({ toString: 'a' }, { toString: 'b' }, { labels: {} })[0]?.name).toBe(
      'toString',
    )
  })
})

describe('FieldDiff renders text, not markup', () => {
  it('escapes HTML and leaves Markdown as typed', () => {
    const html = renderToStaticMarkup(
      h(FieldDiff, { fields: [{ name: '<b>Name</b>', before: HOSTILE, after: '_after_' }] }),
    )
    expect(html).not.toContain('<script')
    expect(html).not.toContain('<img')
    expect(html).not.toContain('<b>')
    expect(html).not.toContain('<strong')
    expect(html).not.toContain('<em')
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;')
    expect(html).toContain('&lt;b&gt;Name&lt;/b&gt;')
    expect(html).toContain('**bold** [link](https://x.dev) # Title')
    expect(html).toContain('_after_')
  })

  it('shows an empty side as empty, and says each side', () => {
    const html = renderToStaticMarkup(
      h(FieldDiff, {
        fields: [
          { name: 'Name', after: 'Refund' },
          { name: 'Kind', before: 'Class', after: '' },
        ],
      }),
    )
    expect(html.match(/data-empty="true"/g)).toHaveLength(2)
    expect(html).toContain('Empty')
    expect(html).toContain('Before: </span>')
    expect(html).toContain('After: </span>')
  })

  it('says when nothing changes, in the locale', () => {
    expect(renderToStaticMarkup(h(FieldDiff, { fields: [] }))).toContain('No field changes.')
    const fr = renderToStaticMarkup(
      h(CoreloomI18nProvider, { locale: 'fr', children: h(FieldDiff, { fields: [] }) }),
    )
    expect(fr).toContain('Aucun champ ne change.')
  })
})

describe('ChangeProposalCard renders text, not markup', () => {
  const operation: ChangeOperation = {
    id: 'op',
    type: `<i>Rename</i> ${HOSTILE}`,
    target: '# OrderStore <svg onload="alert(3)">',
    rationale: HOSTILE,
    reason: '<a href="javascript:alert(4)">why</a>',
    blockedBy: ['<b>Add element</b> Refund'],
    evidence: [
      { path: 'app/a.ts', line: 3, href: 'javascript:alert(5)' },
      { path: 'app/b.ts', line: 9, href: 'data:text/html,<b>x</b>' },
      { path: 'app/c.ts', href: 'https://github.com/acme/shop/blob/main/app/c.ts' },
    ],
  }
  const html = render({ author: '<b>bot</b> via MCP', summary: HOSTILE, operations: [operation] })

  it('escapes every text the app passes', () => {
    expect(html).not.toContain('<script')
    expect(html).not.toContain('<img')
    expect(html).not.toContain('<svg onload')
    expect(html).not.toContain('<i>')
    expect(html).not.toContain('<b>')
    expect(html).not.toContain('<strong')
    expect(html).not.toContain('<h1')
    expect(html).toContain('&lt;b&gt;bot&lt;/b&gt; via MCP')
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;')
    expect(html).toContain('**bold** [link](https://x.dev) # Title')
    expect(html).toContain('# OrderStore &lt;svg onload=&quot;alert(3)&quot;&gt;')
    expect(html).toContain('&lt;b&gt;Add element&lt;/b&gt; Refund')
  })

  it('follows only http and https evidence links; the others stay text', () => {
    const hrefs = [...html.matchAll(/href="([^"]*)"/g)].map((match) => match[1])
    expect(hrefs).toEqual(['https://github.com/acme/shop/blob/main/app/c.ts'])
    expect(html).toContain('app/a.ts</bdi>:3')
    expect(html).toContain('app/b.ts</bdi>:9')
    expect(html).toContain('rel="noreferrer noopener"')
  })
})

describe('direction controls in the app’s text stay inside that text', () => {
  const RLO = '\u202E'
  const PDF = '\u202C'
  const FSI = '\u2068'
  const PDI = '\u2069'
  const count = (text: string, chars: string) =>
    (text.match(new RegExp(`[${chars}]`, 'gu')) ?? []).length
  /** Every embedding and override is closed, every isolate too: nothing leaks past its text. */
  const expectBalanced = (html: string) => {
    expect(count(html, '\u202A\u202B\u202D\u202E')).toBe(count(html, PDF))
    expect(count(html, '\u2066\u2067\u2068')).toBe(count(html, PDI))
  }
  const evil = `${RLO}evil`

  it('isolates and closes every text of the card', () => {
    const html = render({
      author: `${evil} via MCP`,
      summary: `${PDI}${evil}`,
      operations: [
        {
          id: 'op',
          type: evil,
          target: `${evil}.ts`,
          reason: evil,
          rationale: evil,
          evidence: [
            { path: `app/${evil}.ts`, line: 3 },
            { path: `app/${evil}.ts`, href: 'https://x.dev/a' },
          ],
          blockedBy: [`${PDI}${evil}`, 'Rename Order'],
        },
      ],
    })
    expectBalanced(html)
    expect(html).toContain(`<bdi>${RLO}evil via MCP${PDF}</bdi>`)
    expect(html).toContain(`<bdi>${RLO}evil${PDF}</bdi>`)
    expect(html).toContain(`<bdi>${RLO}evil.ts${PDF}</bdi>`)
    // The path is isolated apart from its line number, which stays outside its direction.
    expect(html).toContain(`<bdi dir="ltr"><bdi>app/${RLO}evil.ts${PDF}</bdi>:3</bdi>`)
    // The names sit in the locale's sentence: each is isolated, a stray closer is dropped.
    expect(html).toContain(
      `Blocked by ${FSI}${RLO}evil${PDF}${PDI} and ${FSI}Rename Order${PDI}: accept them first.`,
    )
    // Paragraphs take their direction from their own text.
    expect(html).toMatch(new RegExp(`dir="auto"[^>]*>${RLO}evil${PDF}</p>`))
  })

  it('isolates FieldDiff’s names and values', () => {
    const html = renderToStaticMarkup(
      h(FieldDiff, { fields: [{ name: evil, before: `a${PDI}`, after: evil }] }),
    )
    expectBalanced(html)
    expect(html).toContain(`<dt`)
    expect(html).toContain(`<bdi>${RLO}evil${PDF}</bdi></dt>`)
    expect(html).toContain('<bdi>a</bdi>')
  })
})

describe('ChangeProposalCard states and actions', () => {
  const base: ChangeOperation = { id: 'a', type: 'Rename', target: 'OrderRepository' }
  const handlers = { onAccept: () => undefined, onRefuse: () => undefined }

  it('says each state in words', () => {
    const html = render({
      author: 'bot',
      operations: [
        { ...base, id: '1', status: 'accepted' },
        { ...base, id: '2', status: 'refused' },
        { ...base, id: '3', status: 'stale' },
        { ...base, id: '4', status: 'failed' },
        { ...base, id: '5', blockedBy: ['Add element Refund', 'Rename Order'] },
        { ...base, id: '6' },
      ],
    })
    for (const word of ['Accepted', 'Refused', 'Stale', 'Failed', 'Blocked', 'Pending'])
      expect(html).toContain(`${word}</span>`)
    expect(html).toContain('What it changes has changed since it was proposed.')
    expect(html).toContain('Couldn’t apply this change.')
    expect(html).toContain(
      'Blocked by \u2068Add element Refund\u2069 and \u2068Rename Order\u2069: accept them first.',
    )
  })

  it('turns Accept off while blocked, and offers buttons only on pending operations', () => {
    const blocked = render({
      author: 'bot',
      operations: [{ ...base, blockedBy: ['Add element Refund'] }],
      ...handlers,
    })
    expect(blocked).toMatch(/<button[^>]*data-action="accept"[^>]*disabled=""/)
    expect(blocked).not.toMatch(/<button[^>]*data-action="refuse"[^>]*disabled=""/)
    const settled = render({
      author: 'bot',
      operations: [{ ...base, status: 'accepted' }],
      ...handlers,
    })
    expect(settled).not.toContain('<button')
  })

  it('offers Propose again on refused operations only, and only when wired', () => {
    const settled: ChangeOperation[] = (['refused', 'stale', 'failed', 'accepted'] as const).map(
      (status) => ({ ...base, id: status, status }),
    )
    const wired = render({ author: 'bot', operations: settled, onProposeAgain: () => undefined })
    expect(wired.match(/data-action="propose"/g)).toHaveLength(1)
    expect(wired).toContain('aria-label="Propose again: OrderRepository"')
    expect(render({ author: 'bot', operations: settled, ...handlers })).not.toContain('<button')
  })

  it('offers no Propose again on a refused operation that is not resendable', () => {
    const refused = (id: string, resendable?: boolean): ChangeOperation => ({
      ...base,
      id,
      target: id,
      status: 'refused',
      ...(resendable === undefined ? {} : { resendable }),
    })
    const html = render({
      author: 'bot',
      operations: [refused('Kept'), refused('Lifted', false), refused('Again', true)],
      onProposeAgain: () => undefined,
    })
    expect(html.match(/data-action="propose"/g)).toHaveLength(2)
    expect(html).toContain('aria-label="Propose again: Kept"')
    expect(html).toContain('aria-label="Propose again: Again"')
    expect(html).not.toContain('aria-label="Propose again: Lifted"')
    // It still reads as refused: only the button goes.
    expect(html.match(/Refused<\/span>/g)).toHaveLength(3)
  })

  it('shows only the buttons the app wires, and Refuse the rest from two pending operations', () => {
    const readOnly = render({ author: 'bot', operations: [base, { ...base, id: 'b' }] })
    expect(readOnly).not.toContain('<button')
    const one = render({ author: 'bot', operations: [base], onRefuseRest: () => undefined })
    expect(one).not.toContain('Refuse the rest')
    const two = render({
      author: 'bot',
      operations: [base, { ...base, id: 'b' }],
      onRefuseRest: () => undefined,
    })
    expect(two).toContain('Refuse the rest')
    expect(two).toContain('2 of 2 to review')
  })

  it('writes the date in the locale, and skips one it can’t read', () => {
    const date = new Date('2026-10-13T14:42:00Z')
    const en = render({ author: 'bot', date, operations: [base] })
    expect(en).toContain('dateTime="2026-10-13T14:42:00.000Z"')
    expect(en).toContain('Oct 13, 2026')
    const fr = renderToStaticMarkup(
      h(CoreloomI18nProvider, {
        locale: 'fr',
        children: h(ChangeProposalCard, { author: 'bot', date, operations: [base] }),
      }),
    )
    expect(fr).toContain('13 oct. 2026')
    expect(render({ author: 'bot', date: 'not a date', operations: [base] })).not.toContain('<time')
  })
})
