'use client'

// Coreloom UI — CodeGraph focus. The keyboard side of the canvas: one tab stop, the keys that move
// between nodes, and a focus that is never lost when its node goes away (a group redrawn, or a
// large graph moved so far that the node is no longer drawn).
import { useReactFlow } from '@xyflow/react'
import * as React from 'react'

import { type Box, nextInDirection } from '@/components/ui/code-graph-layout'
import type { VisibleGraph } from '@/components/ui/code-graph-model'

/**
 * Where a key moves the focus from `key`: the node that way for an arrow, the first or last for
 * Home and End (undefined when there is none that way); null for keys that don't move it.
 */
function moveTarget(
  pressed: string,
  key: string,
  boxes: ReadonlyMap<string, Box>,
  order: readonly string[],
): string | undefined | null {
  switch (pressed) {
    case 'ArrowUp':
    case 'ArrowDown':
    case 'ArrowLeft':
    case 'ArrowRight':
      return nextInDirection(boxes, key, pressed)
    case 'Home':
      return order[0]
    case 'End':
      return order.at(-1)
    default:
      return null
  }
}

/**
 * The node buttons, the one that holds the focus, and a way to move it (the view follows). On a
 * large graph only the nodes in view are drawn, so a node out of view gets the focus once the view
 * has moved to it and its button exists. The focus is never lost with a node that goes away: a node
 * drawn again (its group opened or closed) takes it back; else the canvas holds it, until the tab
 * stop's node is drawn or an arrow key goes to it.
 */
function useNodeFocus({
  canvas,
  boxes,
  tabStop,
  onLost,
}: {
  canvas: React.RefObject<HTMLDivElement | null>
  boxes: ReadonlyMap<string, Box>
  tabStop: string | undefined
  /** The focused node went away for good and the canvas holds the focus. */
  onLost: () => void
}) {
  const flow = useReactFlow()
  const buttons = React.useRef(new Map<string, HTMLButtonElement>())
  const pending = React.useRef<string | null>(null)
  // The node that had the focus when its button went away, while nothing else took the focus.
  const lost = React.useRef<string | null>(null)
  const stop = React.useRef(tabStop)
  // Whether the tab stop's button exists; a boolean, so re-checking it doesn't re-render.
  const [stopDrawn, setStopDrawn] = React.useState(true)
  const sync = React.useCallback(() => {
    queueMicrotask(() => {
      setStopDrawn(stop.current === undefined || buttons.current.has(stop.current))
    })
  }, [])
  React.useEffect(() => {
    stop.current = tabStop
    sync()
    // The canvas holds the focus of a node that went away: the new tab stop takes it.
    if (tabStop !== undefined && lost.current !== null && document.activeElement === canvas.current)
      buttons.current.get(tabStop)?.focus({ preventScroll: true })
  }, [tabStop, canvas, sync])
  const reportLost = React.useRef(onLost)
  React.useEffect(() => {
    reportLost.current = onLost
  })
  const focusNode = (key: string) => {
    const button = buttons.current.get(key)
    const box = boxes.get(key)
    const area = canvas.current?.getBoundingClientRect()
    const r = button?.getBoundingClientRect()
    const inSight =
      area !== undefined &&
      r !== undefined &&
      r.left >= area.left &&
      r.right <= area.right &&
      r.top >= area.top &&
      r.bottom <= area.bottom
    // The view moves only when the node is out of sight.
    if (box && !inSight)
      void flow.setCenter(box.x + box.width / 2, box.y + box.height / 2, {
        zoom: Math.max(flow.getZoom(), 0.6),
        duration: 0,
      })
    pending.current = button ? null : key
    button?.focus({ preventScroll: true })
  }
  /** Focuses a node where it is, without moving the view: now, or once it is drawn. */
  const focusInPlace = (key: string) => {
    const button = buttons.current.get(key)
    pending.current = button ? null : key
    button?.focus({ preventScroll: true })
  }
  /** The view is going elsewhere: a node still to be drawn may never be, another takes the focus. */
  const movePending = (instead: (key: string) => string) => {
    if (pending.current !== null) focusInPlace(instead(pending.current))
  }
  const register = React.useCallback(
    (key: string, element: HTMLButtonElement | null) => {
      if (element) buttons.current.set(key, element)
      else {
        if (document.activeElement === buttons.current.get(key)) {
          lost.current = key
          // Once React has finished: the same node may be drawn again in the same go.
          queueMicrotask(() => {
            if (lost.current !== key) return
            if (document.activeElement === document.body) {
              canvas.current?.focus({ preventScroll: true })
              reportLost.current()
            } else lost.current = null
          })
        }
        buttons.current.delete(key)
      }
      if (key === stop.current) sync()
      if (!element) return
      const held =
        lost.current !== null && key === stop.current && document.activeElement === canvas.current
      if (pending.current === key || lost.current === key || held) {
        pending.current = null
        lost.current = null
        element.focus({ preventScroll: true })
      }
    },
    [canvas, sync],
  )
  // Without a drawn tab stop (it is out of view on a large graph), the canvas itself takes the Tab
  // and hands the focus to that node. A press on the background focuses the canvas too: it must
  // not move the view. Nor must the window coming back to the front: the browser then sends the
  // blur and the focus again, and the canvas is the document's active element all along.
  const away = React.useRef(false)
  const onCanvasFocus = (event: React.FocusEvent) => {
    if (event.target !== event.currentTarget) return
    const back = away.current
    away.current = false
    if (back || lost.current !== null) return
    if (tabStop !== undefined && event.currentTarget.matches(':focus-visible')) focusNode(tabStop)
  }
  const onCanvasBlur = (event: React.FocusEvent) => {
    if (event.target !== event.currentTarget) return
    away.current = document.activeElement === event.currentTarget
    if (!away.current) lost.current = null
  }
  return {
    focusNode,
    focusInPlace,
    movePending,
    register,
    stopDrawn,
    onCanvasFocus,
    onCanvasBlur,
  }
}

/**
 * The node that holds the canvas's tab stop: the last one focused, else `preferred`. Once the app
 * has framed nodes, the Tab key comes in at the first of them, so that it doesn't undo the frame;
 * a node that has the focus keeps it, unless the frame leaves it out of view and it goes away.
 */
function useTabStop({
  canvas,
  boxes,
  order,
  preferred,
}: {
  canvas: React.RefObject<HTMLDivElement | null>
  boxes: ReadonlyMap<string, Box>
  order: readonly string[]
  preferred: string | undefined
}) {
  const [last, setLast] = React.useState<string | null>(null)
  // The first framed node, until a node takes the focus.
  const framed = React.useRef<string | null>(null)
  const onNodeFocus = (key: string) => {
    framed.current = null
    setLast(key)
  }
  const onNodeLost = () => {
    if (framed.current !== null) setLast(framed.current)
  }
  const onFramed = (keys: readonly string[]) => {
    const shown = new Set(keys)
    framed.current = order.find((key) => shown.has(key)) ?? null
    const active = document.activeElement
    const onNode = active?.hasAttribute('data-code-graph-node') && canvas.current?.contains(active)
    if (!onNode) onNodeLost()
  }
  const tabStop = last !== null && boxes.has(last) ? last : preferred
  return { tabStop, onNodeFocus, onNodeLost, onFramed }
}

/** The keys of a node, and those of the canvas while it holds the focus itself. */
function graphKeyHandlers({
  graph,
  boxes,
  order,
  tabStop,
  focusNode,
  onOpen,
  onEscape,
  onExpand,
}: {
  graph: VisibleGraph
  boxes: ReadonlyMap<string, Box>
  order: readonly string[]
  tabStop: string | undefined
  focusNode: (key: string) => void
  onOpen: (key: string) => void
  onEscape: () => void
  onExpand: (key: string, open: boolean) => void
}) {
  const onKeyDown = (event: React.KeyboardEvent, key: string) => {
    const target = moveTarget(event.key, key, boxes, order)
    if (target !== null) {
      event.preventDefault()
      if (target !== undefined) focusNode(target)
      return
    }
    const entry = graph.nodes.find((n) => n.key === key)
    if (event.key === 'Enter') {
      event.preventDefault()
      onOpen(key)
    } else if ((event.key === '+' || event.key === '=') && entry?.group) onExpand(key, true)
    else if (event.key === '-' && entry) onExpand(entry.group ? key : (entry.parent ?? key), false)
    else if (event.key === 'Escape') onEscape()
  }
  // While the canvas itself has the focus, a key that moves it goes back to the nodes.
  const onCanvasKeyDown = (event: React.KeyboardEvent) => {
    if (event.target !== event.currentTarget || tabStop === undefined) return
    if (event.key === 'Escape') onEscape()
    else if (moveTarget(event.key, tabStop, boxes, order) !== null) {
      event.preventDefault()
      focusNode(tabStop)
    }
  }
  return { onKeyDown, onCanvasKeyDown }
}

export { graphKeyHandlers, useNodeFocus, useTabStop }
