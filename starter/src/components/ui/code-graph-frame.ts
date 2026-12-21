'use client'

// Coreloom UI — CodeGraph frame. The `frame` prop of CodeGraph: a set of nodes brought into view,
// once per request, and only after the layout of the state the request came with.
import { getViewportForBounds, useReactFlow, useStoreApi } from '@xyflow/react'
import * as React from 'react'

import { bounds, type Box } from '@/components/ui/code-graph-layout'
import type { VisibleGraph } from '@/components/ui/code-graph-model'

/** A request to bring nodes into view. */
interface CodeGraphFrame {
  /** The nodes to bring into view, by key, in any order. */
  keys: readonly string[]
  /** Change it to ask for the same nodes again once the view has moved: a counter, say. */
  id?: string | number
}

/** Room around the framed nodes, as a share of the canvas. */
const FRAME_PADDING = 0.25
const FRAME_MS = 300

/**
 * The same object for as long as `frame` asks for the same thing (the same keys, whatever their
 * order, and the same `id`): an object written inline in JSX is a new one at each render, and only
 * a new request may move the view.
 */
function useFrameRequest(frame: CodeGraphFrame | null | undefined): CodeGraphFrame | null {
  const asked = frame ? JSON.stringify([[...new Set(frame.keys)].sort(), frame.id ?? null]) : null
  return React.useMemo(() => {
    if (asked === null) return null
    const [keys] = JSON.parse(asked) as [string[], unknown]
    return { keys }
  }, [asked])
}

/** The drawn nodes that stand for the keys of `frame`: themselves, or the closed groups around. */
function framedKeys(
  frame: CodeGraphFrame | null,
  graph: VisibleGraph,
  boxes: ReadonlyMap<string, Box>,
): string[] {
  const shown = new Set(frame?.keys.map((key) => graph.shownAs.get(key)))
  return [...shown].filter((key): key is string => key !== undefined && boxes.has(key))
}

/**
 * Applies `frame` once per request, without touching anything but the view. A request that comes
 * with other changes (groups opened, new nodes) waits until they are laid out (`settled`). One seen
 * when the canvas mounts takes the place of the first view, without animation; so does one on a
 * large graph, where each step of an animation would draw the nodes it passes over, or for people
 * who asked for reduced motion. `onFramed` gets the framed nodes, as drawn.
 *
 * It fits the layout's boxes and doesn't use React Flow's `fitView`, which only knows nodes that
 * were drawn and measured, and goes through every node again.
 */
function useFrame({
  frame,
  settled,
  large,
  graph,
  boxes,
  onFramed,
}: {
  frame: CodeGraphFrame | null
  settled: boolean
  large: boolean
  graph: VisibleGraph
  boxes: ReadonlyMap<string, Box>
  onFramed: (keys: readonly string[]) => void
}) {
  const flow = useReactFlow()
  const store = useStoreApi()
  const applied = React.useRef<CodeGraphFrame | null>(null)
  const mounted = React.useRef(false)
  const framed = React.useEffectEvent(onFramed)
  React.useEffect(() => {
    const first = !mounted.current
    mounted.current = true
    if (!frame || !settled || applied.current === frame) return
    applied.current = frame
    const keys = framedKeys(frame, graph, boxes)
    const list = keys.map((key) => boxes.get(key)).filter((box) => box !== undefined)
    // Nothing of it is drawn (unknown keys, or filtered out): the view stays where it is.
    if (!list.length) return
    const { width, height, minZoom } = store.getState()
    const still = first || large || window.matchMedia('(prefers-reduced-motion: reduce)').matches
    // Without a size (a hidden tab), React Flow fits the first view itself once it has one.
    if (width && height)
      void flow.setViewport(
        getViewportForBounds(bounds(list), width, height, minZoom, 1, FRAME_PADDING),
        { duration: still ? 0 : FRAME_MS },
      )
    framed(keys)
  }, [frame, settled, large, graph, boxes, flow, store])
}

export { type CodeGraphFrame, FRAME_PADDING, framedKeys, useFrame, useFrameRequest }
