'use client'

// Coreloom UI — CodeGraph hooks. The state behind CodeGraph, out of its markup: kinds resolved
// against the defaults and the locale, the status layer's tones, the path to light up, and how
// each drawn node looks (its accessible name included).
import * as React from 'react'

import type { NodeLook } from '@/components/ui/code-graph-canvas'
import {
  type CodeGraphEdge,
  type GraphIndex,
  joinKeys,
  pathAsShown,
  pathEdgeIds,
  pathsEdgeIds,
  shortestPath,
  type VisibleGraph,
  type VisibleNode,
} from '@/components/ui/code-graph-model'
import {
  type CodeGraphHighlight,
  type CodeGraphKind,
  type CodeGraphKinds,
  type CodeGraphStatus,
  type CodeGraphStatuses,
  type CodeGraphTone,
  DEFAULT_CODE_GRAPH_KINDS,
  DefaultKindIcon,
  worstTone,
} from '@/components/ui/code-graph-parts'
import { useCoreloomI18n } from '@/lib/i18n'

/** A kind as shown: its name, icon and shape, from `kinds`, the defaults and the locale. */
interface ResolvedKind {
  label: string
  icon: typeof DefaultKindIcon
  shape: NonNullable<CodeGraphKind['shape']>
}

const DEFAULT_KINDS: CodeGraphKinds = DEFAULT_CODE_GRAPH_KINDS

function useKindResolver(kinds: CodeGraphKinds | undefined) {
  const t = useCoreloomI18n().messages.codeGraph
  return React.useCallback(
    (kind: string): ResolvedKind => {
      const own = kinds?.[kind]
      const base = DEFAULT_KINDS[kind]
      const known: Partial<Record<string, string>> = t.kinds
      return {
        label: own?.label ?? base?.label ?? known[kind] ?? kind,
        icon: own?.icon ?? base?.icon ?? DefaultKindIcon,
        shape: own?.shape ?? base?.shape ?? 'box',
      }
    },
    [kinds, t],
  )
}

/** Each node's worst status tone among itself and what it holds (the colour of a closed group). */
function worstTones(
  index: GraphIndex,
  statuses: CodeGraphStatuses | undefined,
): Map<string, CodeGraphTone> {
  const out = new Map<string, CodeGraphTone>()
  if (!statuses) return out
  const visit = (key: string): CodeGraphTone[] => {
    const own = index.byKey.get(key)?.status
    const tones = (index.children.get(key) ?? []).flatMap(visit)
    const status = own === undefined ? undefined : statuses[own]
    if (status) tones.push(status.tone)
    const worst = worstTone(tones)
    if (worst) out.set(key, worst)
    return worst ? [worst] : []
  }
  for (const root of index.roots) visit(root)
  return out
}

interface LitPath {
  edges: ReadonlySet<string>
  nodes: ReadonlySet<string>
  /** The highlighted nodes among them, as drawn. */
  marks: ReadonlyMap<string, CodeGraphHighlight>
  /** The nodes in between, which join the highlighted ones, as drawn. */
  joins: ReadonlyMap<string, CodeGraphHighlight>
  /** The sentence that says the path (or that there is none); empty without a path. */
  text: string
}

const NO_PATH: LitPath = {
  edges: new Set(),
  nodes: new Set(),
  marks: new Map(),
  joins: new Map(),
  text: '',
}

type Messages = ReturnType<typeof useCoreloomI18n>['messages']['codeGraph']

/** The shortest chain of links between two keys, and the sentence that says it. */
function chainBetween(
  edges: readonly CodeGraphEdge[],
  [from, to]: readonly [string, string],
  labelOf: (key: string) => string,
  t: Messages,
): { keys: string[] | null; text: string } {
  const found = shortestPath(edges, from, to)
  if (!found) return { keys: null, text: t.noPath(labelOf(from), labelOf(to)) }
  const names = found.keys.map(labelOf).join(' → ')
  return { keys: found.keys, text: found.directed ? t.path(names) : t.pathAnyDirection(names) }
}

/** The path between the two keys of `path`, as drawn, and the sentence that announces it. */
function usePath(
  path: readonly [string, string] | null | undefined,
  edges: readonly CodeGraphEdge[],
  graph: VisibleGraph,
  labelOf: (key: string) => string,
): LitPath {
  const t = useCoreloomI18n().messages.codeGraph
  return React.useMemo(() => {
    if (!path) return NO_PATH
    const { keys, text } = chainBetween(edges, path, labelOf, t)
    if (!keys) return { ...NO_PATH, text }
    const shown = pathAsShown(keys, graph.shownAs)
    return { ...NO_PATH, edges: pathEdgeIds(shown, graph), nodes: new Set(shown), text }
  }, [path, edges, graph, labelOf, t])
}

/** `keys` without repeats, the same array for as long as they say the same thing. */
function useSameKeys(keys: readonly string[] | null | undefined): readonly string[] {
  const id = JSON.stringify([...new Set(keys ?? [])])
  return React.useMemo(() => JSON.parse(id) as string[], [id])
}

/** A sentence names this many nodes, then counts the rest. */
const NAMED = 6

/** The first names of `keys`, and how many are left out. */
function someNames(
  keys: readonly string[],
  labelOf: (key: string) => string,
): [names: string, more: number] {
  return [keys.slice(0, NAMED).map(labelOf).join(', '), Math.max(0, keys.length - NAMED)]
}

/** Each drawn node that stands for some of `keys`: itself, or a closed group and how many it holds. */
function marksOf(
  keys: Iterable<string>,
  shownAs: ReadonlyMap<string, string>,
): Map<string, CodeGraphHighlight> {
  const marks = new Map<string, CodeGraphHighlight>()
  for (const key of keys) {
    const shown = shownAs.get(key) ?? key
    const { own, inside } = marks.get(shown) ?? { own: false, inside: 0 }
    marks.set(shown, shown === key ? { own: true, inside } : { own, inside: inside + 1 })
  }
  return marks
}

/** The links between highlighted nodes: `path`'s for two of them, a tree of short ones for more. */
function linksBetween(
  edges: readonly CodeGraphEdge[],
  keys: readonly string[],
  labelOf: (key: string) => string,
  t: Messages,
): { paths: readonly (readonly string[])[]; through: ReadonlySet<string>; text: string } {
  const [first, second] = keys
  if (keys.length < 2) return { paths: [], through: new Set(), text: '' }
  const ends = new Set(keys)
  const between = (paths: readonly (readonly string[])[]) =>
    new Set(paths.flat().filter((key) => !ends.has(key)))
  if (keys.length === 2) {
    const chain = chainBetween(edges, [first, second], labelOf, t)
    const paths = chain.keys ? [chain.keys] : []
    return { paths, through: between(paths), text: chain.text }
  }
  const { paths, sets } = joinKeys(edges, keys)
  const through = between(paths)
  const joined = sets === 1 ? t.highlightedJoined : t.highlightedApart(sets, keys.length)
  const text = through.size
    ? `${joined} ${t.highlightedThrough(...someNames([...through], labelOf))}`
    : joined
  return { paths, through, text }
}

/**
 * The highlighted nodes as drawn (a closed group stands for those it holds), the links that join
 * them, the nodes in between, and the sentence that says it all. What the filters hide is left out
 * first, as are keys that aren't in the graph: neither highlighted, nor a way from one to another.
 */
function useHighlight(
  highlighted: readonly string[] | null | undefined,
  edges: readonly CodeGraphEdge[],
  graph: VisibleGraph,
  labelOf: (key: string) => string,
): LitPath & { keys: ReadonlySet<string>; through: ReadonlySet<string> } {
  const t = useCoreloomI18n().messages.codeGraph
  const asked = useSameKeys(highlighted)
  return React.useMemo(() => {
    const { shownAs } = graph
    const keys = asked.filter((key) => shownAs.has(key))
    if (!keys.length) return { ...NO_PATH, keys: new Set(), through: new Set() }
    const marks = marksOf(keys, shownAs)
    const shownEdges = edges.filter((e) => shownAs.has(e.from) && shownAs.has(e.to))
    const links = linksBetween(shownEdges, keys, labelOf, t)
    const paths = links.paths.map((path) => pathAsShown(path, shownAs))
    const list = t.highlightedNodes(...someNames(keys, labelOf))
    return {
      keys: new Set(keys),
      through: links.through,
      marks,
      joins: marksOf(links.through, shownAs),
      nodes: new Set([...marks.keys(), ...paths.flat()]),
      edges: pathsEdgeIds(paths, graph),
      text: links.text ? `${list} ${links.text}` : list,
    }
  }, [asked, edges, graph, labelOf, t])
}

/** What `path` and the highlighted nodes light up together. */
function useLit(path: LitPath, highlight: LitPath): LitPath {
  return React.useMemo(() => {
    if (!highlight.nodes.size) return path
    return {
      edges: new Set([...path.edges, ...highlight.edges]),
      nodes: new Set([...path.nodes, ...highlight.nodes]),
      marks: highlight.marks,
      joins: highlight.joins,
      text: [path.text, highlight.text].filter(Boolean).join(' '),
    }
  }, [path, highlight])
}

/** Whether a drawn node fades: outside the focus, or off the lit path and the highlighted nodes. */
function useDim(neighbours: ReadonlySet<string> | null, lit: LitPath) {
  return React.useCallback(
    (key: string) =>
      (neighbours !== null && !neighbours.has(key)) || (lit.nodes.size > 0 && !lit.nodes.has(key)),
    [neighbours, lit],
  )
}

interface LookInput {
  graph: VisibleGraph
  index: GraphIndex
  kindOf: (kind: string) => ResolvedKind
  statusOf: (key: string) => CodeGraphStatus | undefined
  statuses: CodeGraphStatuses | undefined
  /** Tones of closed groups, when the status layer is on. */
  tones: ReadonlyMap<string, CodeGraphTone> | null
  selected: string | null
  dim: (key: string) => boolean
  lit: LitPath
}

/** The name of the first status with `tone` (what a closed group's colour stands for). */
function labelOfTone(statuses: CodeGraphStatuses | undefined, tone: CodeGraphTone) {
  return Object.values(statuses ?? {}).find((s) => s?.tone === tone)?.label
}

/** How many nodes a closed group holds; null for a node that isn't a closed group. */
function hiddenInside(visible: VisibleNode | undefined): number | null {
  return visible?.group && !visible.expanded ? visible.hidden : null
}

/** The parts of an accessible name that are there, joined by commas. */
function joinName(parts: readonly (string | false | undefined)[]): string {
  return parts.filter((part): part is string => Boolean(part)).join(', ')
}

/**
 * What an accessible name says of a highlight: that the node is highlighted or joins those that
 * are, and how many of each a closed group holds.
 */
function highlightWords(lit: LitPath, key: string, t: Messages): (string | false)[] {
  const none = { own: false, inside: 0 }
  const mark = lit.marks.get(key) ?? none
  const join = lit.joins.get(key) ?? none
  return [
    mark.own && t.highlighted,
    mark.inside > 0 && t.highlightedInside(mark.inside),
    join.own && t.joins,
    join.inside > 0 && t.joinsInside(join.inside),
  ]
}

/** How each drawn node looks, and the name screen readers read for it. */
function useNodeLook({
  graph,
  index,
  kindOf,
  statusOf,
  statuses,
  tones,
  selected,
  dim,
  lit,
}: LookInput) {
  const t = useCoreloomI18n().messages.codeGraph
  const byKey = React.useMemo(() => new Map(graph.nodes.map((n) => [n.key, n])), [graph])
  const links = React.useMemo(() => {
    const counts = new Map<string, number>()
    for (const e of graph.edges) {
      counts.set(e.from, (counts.get(e.from) ?? 0) + 1)
      counts.set(e.to, (counts.get(e.to) ?? 0) + 1)
    }
    return counts
  }, [graph])
  return React.useCallback(
    (key: string): NodeLook => {
      const node = index.byKey.get(key)
      const kind = kindOf(node?.kind ?? '')
      const status = statusOf(key)
      const hidden = hiddenInside(byKey.get(key))
      const tone = hidden === null ? undefined : tones?.get(key)
      const name = joinName([
        node?.label ?? key,
        kind.label,
        ...highlightWords(lit, key, t),
        status && t.status(status.label),
        !status && tone && t.worst(labelOfTone(statuses, tone) ?? tone),
        hidden !== null && t.holds(hidden),
        node?.badge,
        t.links(links.get(key) ?? 0),
      ])
      return {
        kindLabel: kind.label,
        icon: kind.icon,
        shape: kind.shape,
        status,
        tone,
        name,
        selected: selected === key,
        dimmed: dim(key),
        onPath: lit.nodes.has(key),
        highlight: lit.marks.get(key),
      }
    },
    [byKey, index, kindOf, statusOf, statuses, tones, selected, dim, lit, links, t],
  )
}

export {
  type LitPath,
  type ResolvedKind,
  useDim,
  useHighlight,
  useKindResolver,
  useLit,
  useNodeLook,
  usePath,
  useSameKeys,
  worstTones,
}
