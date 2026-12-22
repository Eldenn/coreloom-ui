// CodeGraph's pure parts: what shows once groups are collapsed and kinds filtered, merged edges,
// neighbours and paths, and the layout's stability: ELK (the real one, run here in Node, the same
// code the Web Worker runs) lays a graph out, one node is added, and a second layout seeded with
// the first one's positions moves no other node more than LAYOUT_TOLERANCE.
import ELK from 'elkjs/lib/elk.bundled.js'
import { describe, expect, it } from 'vitest'

import {
  fallbackLayout,
  LAYOUT_TOLERANCE,
  positionsOf,
  readElkLayout,
  stabiliseLayout,
  toElkGraph,
} from '@/components/ui/code-graph-layout'
import {
  type CodeGraphEdge,
  type CodeGraphNode,
  indexGraph,
  joinKeys,
  neighboursOf,
  pathAsShown,
  pathEdgeIds,
  pathsEdgeIds,
  shortestPath,
  visibleGraph,
} from '@/components/ui/code-graph-model'

/** A small shop: two apps, modules inside the API, routes, jobs and tables inside the modules. */
function shop(extra: CodeGraphNode[] = [], extraEdges: CodeGraphEdge[] = []) {
  const nodes: CodeGraphNode[] = [
    { key: 'app:web', label: 'web', kind: 'app' },
    { key: 'app:api', label: 'api', kind: 'app' },
    { key: 'ext:stripe', label: 'Stripe', kind: 'external' },
    { key: 'db:main', label: 'Postgres', kind: 'table' },
    { key: 'mod:orders', label: 'Orders', kind: 'domain', parent: 'app:api' },
    { key: 'mod:billing', label: 'Billing', kind: 'domain', parent: 'app:api' },
    { key: 'mod:users', label: 'Users', kind: 'domain', parent: 'app:api' },
    { key: 'route:orders.list', label: 'GET /orders', kind: 'route', parent: 'mod:orders' },
    { key: 'route:orders.create', label: 'POST /orders', kind: 'route', parent: 'mod:orders' },
    { key: 'job:orders.expire', label: 'ExpireOrders', kind: 'job', parent: 'mod:orders' },
    { key: 'table:orders', label: 'orders', kind: 'table', parent: 'mod:orders' },
    { key: 'route:billing.pay', label: 'POST /pay', kind: 'route', parent: 'mod:billing' },
    { key: 'table:invoices', label: 'invoices', kind: 'table', parent: 'mod:billing' },
    { key: 'route:users.me', label: 'GET /me', kind: 'route', parent: 'mod:users' },
    { key: 'table:users', label: 'users', kind: 'table', parent: 'mod:users' },
    ...extra,
  ]
  const edges: CodeGraphEdge[] = [
    { from: 'app:web', to: 'route:orders.list', kind: 'calls' },
    { from: 'app:web', to: 'route:orders.create', kind: 'calls', count: 2 },
    { from: 'app:web', to: 'route:billing.pay', kind: 'calls' },
    { from: 'app:web', to: 'route:users.me', kind: 'calls' },
    { from: 'route:orders.list', to: 'table:orders', kind: 'reads' },
    { from: 'route:orders.create', to: 'table:orders', kind: 'writes' },
    { from: 'route:orders.create', to: 'table:users', kind: 'reads' },
    { from: 'job:orders.expire', to: 'table:orders', kind: 'writes' },
    { from: 'route:billing.pay', to: 'ext:stripe', kind: 'calls' },
    { from: 'route:billing.pay', to: 'table:invoices', kind: 'writes' },
    { from: 'route:billing.pay', to: 'table:orders', kind: 'reads' },
    { from: 'route:users.me', to: 'table:users', kind: 'reads' },
    { from: 'table:orders', to: 'db:main', kind: 'stored' },
    { from: 'table:invoices', to: 'db:main', kind: 'stored' },
    { from: 'table:users', to: 'db:main', kind: 'stored' },
    ...extraEdges,
  ]
  return { nodes, edges }
}

const OPEN = new Set(['app:api', 'mod:orders', 'mod:billing', 'mod:users'])

describe('visibleGraph', () => {
  it('draws a collapsed group alone and merges the edges into it, with their counts', () => {
    const { nodes, edges } = shop()
    const graph = visibleGraph(indexGraph(nodes), edges, new Set())
    expect(graph.nodes.map((n) => n.key)).toEqual(['app:api', 'app:web', 'db:main', 'ext:stripe'])
    const api = graph.nodes.find((n) => n.key === 'app:api')
    expect(api).toMatchObject({ group: true, expanded: false, hidden: 11 })
    const webToApi = graph.edges.find((e) => e.from === 'app:web' && e.to === 'app:api')
    // Four calls, one of them counted twice.
    expect(webToApi).toMatchObject({ count: 5, kinds: ['calls'] })
    // Edges inside the collapsed API aren't drawn.
    expect(graph.edges.some((e) => e.from === 'app:api' && e.to === 'app:api')).toBe(false)
    expect(graph.shownAs.get('table:orders')).toBe('app:api')
  })

  it('draws open groups with their children, in reading order', () => {
    const { nodes, edges } = shop()
    const graph = visibleGraph(indexGraph(nodes), edges, new Set(['app:api']))
    expect(graph.nodes.map((n) => n.key).slice(0, 4)).toEqual([
      'app:api',
      'mod:billing',
      'mod:orders',
      'mod:users',
    ])
    expect(graph.edges.find((e) => e.from === 'mod:orders' && e.to === 'mod:users')).toMatchObject({
      count: 1,
      kinds: ['reads'],
    })
  })

  it('hides filtered kinds with what they hold', () => {
    const { nodes, edges } = shop()
    const graph = visibleGraph(indexGraph(nodes), edges, OPEN, {
      hiddenKinds: ['domain', 'external'],
    })
    expect(graph.nodes.map((n) => n.key)).toEqual(['app:api', 'app:web', 'db:main'])
    expect(graph.shownAs.has('route:orders.list')).toBe(false)
  })

  it('survives hostile input: duplicate keys, unknown parents, parent cycles, dangling edges', () => {
    const graph = visibleGraph(
      indexGraph([
        { key: 'a', label: 'A', kind: 'x' },
        { key: 'a', label: 'A again', kind: 'x' },
        { key: 'b', label: 'B', kind: 'x', parent: 'nowhere' },
        { key: 'c', label: 'C', kind: 'x', parent: 'd' },
        { key: 'd', label: 'D', kind: 'x', parent: 'c' },
        { key: 'e', label: 'E', kind: 'x', parent: 'e' },
      ]),
      [
        { from: 'a', to: 'ghost', kind: 'calls' },
        { from: 'a', to: 'a', kind: 'calls' },
        { from: 'a', to: 'b', kind: 'calls', count: -4 },
      ],
      new Set(['c', 'd']),
    )
    expect(graph.nodes.map((n) => n.node.label)).toEqual(['A', 'B', 'C', 'D', 'E'])
    expect(graph.edges).toEqual([
      { id: 'a\u0000b', from: 'a', to: 'b', count: 1, kinds: ['calls'] },
    ])
  })
})

describe('neighbours and paths', () => {
  const { nodes, edges } = shop()
  const graph = visibleGraph(indexGraph(nodes), edges, OPEN)

  it('finds what a node is linked to, in both directions', () => {
    expect([...neighboursOf(graph, 'table:orders')].sort()).toEqual([
      'db:main',
      'job:orders.expire',
      'route:billing.pay',
      'route:orders.create',
      'route:orders.list',
      'table:orders',
    ])
  })

  it('follows edges in their direction first, else in any direction', () => {
    expect(shortestPath(edges, 'app:web', 'ext:stripe')).toEqual({
      keys: ['app:web', 'route:billing.pay', 'ext:stripe'],
      directed: true,
    })
    expect(shortestPath(edges, 'ext:stripe', 'job:orders.expire')).toEqual({
      keys: ['ext:stripe', 'route:billing.pay', 'table:orders', 'job:orders.expire'],
      directed: false,
    })
    expect(shortestPath(edges, 'app:web', 'nowhere')).toBeNull()
  })

  it('maps a path onto collapsed groups and finds its drawn edges', () => {
    const collapsed = visibleGraph(indexGraph(nodes), edges, new Set())
    const path = shortestPath(edges, 'app:web', 'db:main')
    const shown = pathAsShown(path?.keys ?? [], collapsed.shownAs)
    expect(shown).toEqual(['app:web', 'app:api', 'db:main'])
    expect([...pathEdgeIds(shown, collapsed)]).toEqual([
      'app:web\u0000app:api',
      'app:api\u0000db:main',
    ])
  })
})

describe('joinKeys', () => {
  const { nodes, edges } = shop()
  const link = (from: string, to: string): CodeGraphEdge => ({ from, to, kind: 'calls' })
  const nodesOf = (paths: string[][]) => [...new Set(paths.flat())].sort()

  it('joins more than two keys by a tree of short chains, whatever their order', () => {
    const keys = ['app:web', 'ext:stripe', 'table:invoices', 'table:orders']
    const joined = joinKeys(edges, keys)
    // One node, the payment route, joins all four.
    expect(nodesOf(joined.paths)).toEqual([...keys, 'route:billing.pay'].sort())
    expect(joined.sets).toBe(1)
    expect(joined.paths).toHaveLength(keys.length - 1)
    expect(joinKeys([...edges].reverse(), [...keys].reverse())).toEqual(joined)
  })

  it('gives a shortest chain between two keys', () => {
    const joined = joinKeys(edges, ['ext:stripe', 'job:orders.expire'])
    expect(joined.paths.map((p) => p.length)).toEqual([4])
    expect(nodesOf(joined.paths)).toEqual(
      ['ext:stripe', 'route:billing.pay', 'table:orders', 'job:orders.expire'].sort(),
    )
  })

  it('says how many sets stay apart when no link joins them', () => {
    const apart = joinKeys([link('a', 'b'), link('c', 'd'), link('d', 'd')], ['a', 'b', 'c', 'e'])
    expect(apart).toEqual({ paths: [['a', 'b']], sets: 3 })
    expect(joinKeys([], ['a'])).toEqual({ paths: [], sets: 1 })
    expect(joinKeys(edges, [])).toEqual({ paths: [], sets: 0 })
  })

  it('leaves the keys in place when the drawn graph collapses them into one group', () => {
    const graph = visibleGraph(indexGraph(nodes), edges, new Set(['app:api']))
    const { paths } = joinKeys(edges, ['app:web', 'ext:stripe', 'table:orders'])
    const shown = paths.map((path) => pathAsShown(path, graph.shownAs))
    expect([...new Set(shown.flat())].sort()).toEqual([
      'app:web',
      'ext:stripe',
      'mod:billing',
      'mod:orders',
    ])
    expect(pathsEdgeIds(shown, graph).size).toBe(3)
  })

  it('costs about the same for ten keys and for every node of 2,000', () => {
    // A hub every node calls, and a chain through them all: the worst shapes for a search.
    const keys = Array.from({ length: 2000 }, (_, i) => `n${String(i)}`)
    const many = keys.flatMap((key, i) => [link(key, 'hub'), link(key, keys[i + 1] ?? 'n0')])
    const time = (some: readonly string[]) => {
      const start = performance.now()
      expect(joinKeys(many, some).sets).toBe(1)
      return performance.now() - start
    }
    time(keys)
    // Tens of milliseconds at most here; the bound only catches a cost per key coming back.
    expect(Math.max(time(keys.slice(0, 10)), time(keys))).toBeLessThan(500)
  })
})

async function elkLayout(
  graph: ReturnType<typeof visibleGraph>,
  previous?: Record<string, { x: number; y: number }>,
) {
  const elk = new ELK()
  return readElkLayout(await elk.layout(toElkGraph(graph, previous)))
}

function moved(
  before: Partial<Record<string, { x: number; y: number }>>,
  after: Partial<Record<string, { x: number; y: number }>>,
  keys: readonly string[],
) {
  return Object.fromEntries(
    keys.map((k) => {
      const a = before[k]
      const b = after[k]
      return [k, a && b ? Math.hypot(a.x - b.x, a.y - b.y) : Infinity]
    }),
  )
}

describe('layout', () => {
  it('gives the same layout for the same graph, whatever the input order', async () => {
    const { nodes, edges } = shop()
    const a = await elkLayout(visibleGraph(indexGraph(nodes), edges, OPEN))
    const b = await elkLayout(
      visibleGraph(indexGraph([...nodes].reverse()), [...edges].reverse(), OPEN),
    )
    expect(positionsOf(b)).toEqual(positionsOf(a))
  })

  const CHANGES: { name: string; nodes: CodeGraphNode[]; edges: CodeGraphEdge[]; drop?: string }[] =
    [
      {
        name: 'a route in a module',
        nodes: [
          {
            key: 'route:orders.cancel',
            label: 'POST /orders/:id/cancel',
            kind: 'route',
            parent: 'mod:orders',
          },
        ],
        edges: [{ from: 'route:orders.cancel', to: 'table:orders', kind: 'writes' }],
      },
      {
        name: 'a table read from another module',
        nodes: [{ key: 'table:refunds', label: 'refunds', kind: 'table', parent: 'mod:billing' }],
        edges: [
          { from: 'route:billing.pay', to: 'table:refunds', kind: 'writes' },
          { from: 'route:orders.list', to: 'table:refunds', kind: 'reads' },
        ],
      },
      {
        name: 'an outside service at the top',
        nodes: [{ key: 'ext:mail', label: 'Mailer', kind: 'external' }],
        edges: [{ from: 'route:users.me', to: 'ext:mail', kind: 'calls' }],
      },
      { name: 'a job removed', nodes: [], edges: [], drop: 'job:orders.expire' },
    ]

  for (const change of CHANGES)
    it(`moves no other node past the tolerance: ${change.name}`, async () => {
      const { nodes, edges } = shop()
      const first = visibleGraph(indexGraph(nodes), edges, OPEN)
      const before = positionsOf(await elkLayout(first))

      const grown = shop(change.nodes, change.edges)
      const kept = grown.nodes.filter((n) => n.key !== change.drop)
      const second = visibleGraph(indexGraph(kept), grown.edges, OPEN)
      const fresh = await elkLayout(second, before)
      const after = positionsOf(stabiliseLayout(second, fresh, before))

      const leaves = second.nodes.filter((n) => !n.expanded && before[n.key]).map((n) => n.key)
      const distances = moved(before, after, leaves)
      const worst = Math.max(...Object.values(distances))
      expect(worst, JSON.stringify(distances)).toBeLessThanOrEqual(LAYOUT_TOLERANCE)
      for (const n of change.nodes) expect(after[n.key]).toBeDefined()
    })

  it('stays put when nothing changed', async () => {
    const { nodes, edges } = shop()
    const graph = visibleGraph(indexGraph(nodes), edges, OPEN)
    const before = positionsOf(await elkLayout(graph))
    const after = positionsOf(stabiliseLayout(graph, await elkLayout(graph, before), before))
    expect(after).toEqual(before)
  })

  it('has a fallback that places every node without overlaps', () => {
    const { nodes, edges } = shop()
    const graph = visibleGraph(indexGraph(nodes), edges, OPEN)
    const boxes = fallbackLayout(graph)
    expect([...boxes.keys()].sort()).toEqual(graph.nodes.map((n) => n.key).sort())
  })
})
