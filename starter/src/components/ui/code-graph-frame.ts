'use client'

// Coreloom UI — CodeGraph frame. What brings nodes into view: the `frame` prop, and what people do
// in the graph (a search pick, a focus, a group opened). The last request wins; each is applied
// once, and only after the layout of the state it came with.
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

/** A node to move the keyboard focus to once it is drawn. */
interface FocusRequest {
  key: string
  /** Changes for each request. */
  id: number
  /** A frame came after it: the focus still moves, but the view is the frame's. */
  still: boolean
}

/** What the canvas follows: at most one of `frame` and `fitTo` has something to show. */
interface ViewRequests {
  /** The app's request: a new object is a new request. */
  frame: CodeGraphFrame | null
  /** The nodes the person asked for (a focus, a search pick, a group opened). */
  fitTo: readonly string[] | null
  focusRequest: FocusRequest | null
  /** The focus has moved: a canvas mounted later (back from the list) must not move it again. */
  onFocusMoved: (id: number) => void
}

/** Room around the nodes brought into view, as a share of the canvas. */
const FIT_PADDING = 0.25
const FIT_MS = 300

/** What `frame` asks for: the same text for the same keys, whatever their order, and `id`. */
function askedBy(frame: CodeGraphFrame | null | undefined): string | null {
  return frame ? JSON.stringify([[...new Set(frame.keys)].sort(), frame.id ?? null]) : null
}

function frameOf(asked: string | null): CodeGraphFrame | null {
  if (asked === null) return null
  const [keys] = JSON.parse(asked) as [string[], unknown]
  return { keys }
}

/**
 * What the view should show: the app's frame or what the person asked for (`fitTo`), whichever
 * came last. The other is dropped, applied or not, so that it can't come back when a layout ends.
 * When both change in the same render, the app is answering the person: its frame wins.
 *
 * A frame is new when it asks for something else: an object written inline in JSX is a new one at
 * each render, and must not move the view.
 */
function useViewRequests(prop: CodeGraphFrame | null | undefined, graph: VisibleGraph) {
  const asked = askedBy(prop)
  const [state, setState] = React.useState(() => ({
    asked,
    frame: frameOf(asked),
    fitTo: null as readonly string[] | null,
    focusRequest: null as FocusRequest | null,
    /** How many times the focus was asked for: the next request's id. */
    focusCount: 0,
  }))
  // Adjusted while rendering, as React documents for state that follows a prop.
  if (asked !== state.asked) {
    const frame = frameOf(asked)
    // A frame of which nothing can be drawn moves nothing: it takes nothing's place.
    const counts = frame?.keys.some((key) => graph.shownAs.has(key)) ?? false
    setState((last) => ({
      ...last,
      asked,
      frame,
      fitTo: counts ? null : last.fitTo,
      focusRequest:
        counts && last.focusRequest ? { ...last.focusRequest, still: true } : last.focusRequest,
    }))
  }
  const requests: ViewRequests = {
    frame: state.frame,
    fitTo: state.fitTo,
    focusRequest: state.focusRequest,
    onFocusMoved: (id) => {
      setState((last) => (last.focusRequest?.id === id ? { ...last, focusRequest: null } : last))
    },
  }
  return {
    requests,
    /** Brings nodes into view in the place of the app's frame (null: nothing to bring any more). */
    setFitTo: (fitTo: readonly string[] | null) => {
      setState((last) => ({ ...last, fitTo, frame: fitTo ? null : last.frame }))
    },
    requestFocus: (key: string) => {
      setState((last) => {
        const id = last.focusCount + 1
        return { ...last, focusCount: id, focusRequest: { key, id, still: false } }
      })
    },
  }
}

/** The drawn nodes that stand for `keys`: themselves, or the closed groups that hold them. */
function shownKeys(
  keys: readonly string[] | null | undefined,
  graph: VisibleGraph,
  boxes: ReadonlyMap<string, Box>,
): string[] {
  const shown = new Set(keys?.map((key) => graph.shownAs.get(key)))
  return [...shown].filter((key): key is string => key !== undefined && boxes.has(key))
}

/**
 * Brings drawn nodes into view, in one jump or a short move (always a jump under reduced motion).
 *
 * It fits the layout's boxes and doesn't use React Flow's `fitView`: that one only knows nodes that
 * were drawn and measured, goes through every node again, and moves the view a render later, over
 * whatever was asked for in between.
 */
function useFitBoxes(boxes: ReadonlyMap<string, Box>) {
  const flow = useReactFlow()
  const store = useStoreApi()
  return React.useCallback(
    (keys: readonly string[], jump: boolean) => {
      const list = keys.map((key) => boxes.get(key)).filter((box) => box !== undefined)
      const { width, height, minZoom } = store.getState()
      // Without a size (a hidden tab), React Flow fits the first view itself once it has one.
      if (!list.length || !width || !height) return
      const still = jump || window.matchMedia('(prefers-reduced-motion: reduce)').matches
      void flow.setViewport(
        getViewportForBounds(bounds(list), width, height, minZoom, 1, FIT_PADDING),
        { duration: still ? 0 : FIT_MS },
      )
    },
    [boxes, flow, store],
  )
}

/**
 * Applies `frame` once per request, without touching anything but the view. A request that comes
 * with other changes (groups opened, new nodes) waits until they are laid out (`settled`). One seen
 * when the canvas mounts takes the place of the first view, without animation; nor is there any on
 * a large graph, where each step of an animation would draw the nodes it passes over.
 */
function useFrame({
  frame,
  keys,
  settled,
  large,
  boxes,
  onFramed,
}: {
  frame: CodeGraphFrame | null
  /** The drawn nodes that stand for the frame's. */
  keys: readonly string[]
  settled: boolean
  large: boolean
  boxes: ReadonlyMap<string, Box>
  onFramed: () => void
}) {
  const fit = useFitBoxes(boxes)
  const applied = React.useRef<CodeGraphFrame | null>(null)
  const mounted = React.useRef(false)
  const framed = React.useEffectEvent(onFramed)
  React.useEffect(() => {
    const first = !mounted.current
    mounted.current = true
    if (!frame || !settled || applied.current === frame) return
    applied.current = frame
    // Nothing of it is drawn (unknown keys, or filtered out): the view stays where it is.
    if (!keys.length) return
    fit(keys, first || large)
    framed()
  }, [frame, keys, settled, large, fit])
}

export {
  type CodeGraphFrame,
  FIT_PADDING,
  type FocusRequest,
  shownKeys,
  useFitBoxes,
  useFrame,
  useViewRequests,
  type ViewRequests,
}
