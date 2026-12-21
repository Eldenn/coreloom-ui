'use client'

// Coreloom UI — CodeGraph canvas. The React Flow canvas of CodeGraph: groups as frames, nodes as
// buttons with one tab stop for the whole canvas (arrow keys move between nodes by where they sit,
// Home and End go to the first and last, Enter opens, Space selects, + and − expand and collapse,
// Escape clears), links drawn by count, a minimap, and the view following the selected node.
import '@xyflow/react/dist/base.css'

import {
  type FitViewOptions,
  MarkerType,
  MiniMap,
  type MiniMapNodeProps,
  Position,
  ReactFlow,
  useReactFlow,
} from '@xyflow/react'
import * as React from 'react'

import { CanvasButtons } from '@/components/ui/code-graph-controls'
import {
  type CodeGraphFrame,
  FRAME_PADDING,
  framedKeys,
  useFrame,
} from '@/components/ui/code-graph-frame'
import { type Box, nextInDirection } from '@/components/ui/code-graph-layout'
import type { VisibleGraph } from '@/components/ui/code-graph-model'
import {
  type CodeGraphActions,
  CodeGraphActionsContext,
  type CodeGraphFlowEdge,
  type CodeGraphFlowNode,
  type CodeGraphNodeLook,
  type CodeGraphTone,
  EDGE_TYPES,
  NODE_TYPES,
} from '@/components/ui/code-graph-parts'
import { useCoreloomI18n } from '@/lib/i18n'

/** What each drawn node looks like, computed by CodeGraph. */
type NodeLook = CodeGraphNodeLook

const TONE_COLOUR: Record<CodeGraphTone, string> = {
  neutral: 'var(--color-border-strong)',
  info: 'var(--color-info)',
  success: 'var(--color-success)',
  warning: 'var(--color-warning)',
  danger: 'var(--color-destructive)',
}

/** Painting order (zIndexMode manual): group frames, then links, then the nodes on top. */
const EDGE_Z = 50
const LEAF_Z = 100

/** On a large graph, the keys the minimap draws (its groups and top-level nodes); null: all. */
const MinimapKeysContext = React.createContext<ReadonlySet<string> | null>(null)

/**
 * One node in the minimap. On a large graph only groups and top-level nodes are drawn: thousands
 * of leaves would cost as much to render (and to check) as the canvas, for dots too small to see.
 */
function MinimapNode({
  id,
  x,
  y,
  width,
  height,
  borderRadius,
  color,
  strokeColor,
}: MiniMapNodeProps) {
  const keys = React.use(MinimapKeysContext)
  if (keys && !keys.has(id)) return null
  return (
    <rect
      x={x}
      y={y}
      width={width}
      height={height}
      rx={borderRadius}
      ry={borderRadius}
      fill={color}
      stroke={strokeColor}
      strokeWidth={2}
    />
  )
}

/** The overview in the corner of the canvas, for the pointer: drag it or zoom in it to move the view. */
function GraphMinimap({ graph, large }: { graph: VisibleGraph; large: boolean }) {
  const keys = React.useMemo(
    () =>
      large
        ? new Set(graph.nodes.filter((n) => n.group || n.parent === undefined).map((n) => n.key))
        : null,
    [graph, large],
  )
  return (
    <MinimapKeysContext value={keys}>
      <MiniMap<CodeGraphFlowNode>
        className="!m-2 overflow-hidden rounded-md border border-border max-sm:hidden"
        style={{ width: 150, height: 100 }}
        bgColor="var(--color-card)"
        maskColor="color-mix(in oklab, var(--color-background) 72%, transparent)"
        nodeColor={(node) =>
          node.data.visible.expanded ? 'transparent' : TONE_COLOUR[node.data.mapTone]
        }
        nodeStrokeColor={(node) =>
          node.data.visible.expanded ? 'var(--color-border-strong)' : 'transparent'
        }
        pannable
        zoomable
        nodeComponent={MinimapNode}
      />
    </MinimapKeysContext>
  )
}

/**
 * Above this many drawn nodes, only those in view are rendered, and the first view stops zooming
 * out at LARGE_FIT_ZOOM, where labels can still be read (the minimap shows the whole graph): a
 * page with thousands of node buttons gets slow to render, to scroll and for screen readers.
 */
const MANY_NODES = 400
const LARGE_FIT_ZOOM = 0.75

/** A node's handles are this wide and high (px), centred on its left and right edges. */
const HANDLE_SIZE = 4

/**
 * The size and handles of a node as React Flow would measure them. Given both, it draws only the
 * nodes in view of a large graph; without them it first draws every node to measure it.
 */
function measuresOf(box: Box, group: boolean): Pick<CodeGraphFlowNode, 'measured' | 'handles'> {
  // An open group has a border, inside which its handles are placed.
  const border = group ? 1 : 0
  const handle = { y: box.height / 2 - HANDLE_SIZE / 2, width: HANDLE_SIZE, height: HANDLE_SIZE }
  const left = border - HANDLE_SIZE / 2
  return {
    measured: { width: box.width, height: box.height },
    handles: [
      { ...handle, type: 'target', position: Position.Left, x: left },
      { ...handle, type: 'source', position: Position.Right, x: box.width - HANDLE_SIZE - left },
    ],
  }
}

function flowNodes(
  graph: VisibleGraph,
  boxes: ReadonlyMap<string, Box>,
  mapTone: (key: string) => CodeGraphTone,
  measured: boolean,
): CodeGraphFlowNode[] {
  const out: CodeGraphFlowNode[] = []
  for (const visible of graph.nodes) {
    const box = boxes.get(visible.key)
    if (!box) continue
    const parent = visible.parent === undefined ? undefined : boxes.get(visible.parent)
    out.push({
      id: visible.key,
      type: visible.expanded ? 'group' : 'code',
      position: parent ? { x: box.x - parent.x, y: box.y - parent.y } : { x: box.x, y: box.y },
      ...(visible.parent !== undefined && parent ? { parentId: visible.parent } : {}),
      width: box.width,
      height: box.height,
      ...(measured ? measuresOf(box, visible.expanded) : {}),
      style: { width: box.width, height: box.height },
      data: { visible, mapTone: mapTone(visible.key) },
      draggable: false,
      selectable: false,
      focusable: false,
      zIndex: visible.expanded ? visible.depth : LEAF_Z + visible.depth,
    })
  }
  return out
}

function flowEdges(
  graph: VisibleGraph,
  state: {
    dim: (key: string) => boolean
    path: ReadonlySet<string>
    /** Links off the path fade even when they touch a lit node. */
    fadeOtherLinks: boolean
    selected: string | null
  },
): CodeGraphFlowEdge[] {
  return graph.edges.map((e) => {
    const onPath = state.path.has(e.id)
    const highlighted =
      state.selected !== null && (e.from === state.selected || e.to === state.selected)
    return {
      id: e.id,
      source: e.from,
      target: e.to,
      type: 'merged',
      focusable: false,
      selectable: false,
      zIndex: EDGE_Z,
      markerEnd: {
        type: MarkerType.ArrowClosed,
        width: 12,
        height: 12,
        // In pixels, not in stroke widths: a thick merged link keeps a small arrowhead.
        markerUnits: 'userSpaceOnUse',
        color: onPath ? 'var(--color-primary)' : 'var(--color-border-strong)',
      },
      data: {
        count: e.count,
        kinds: e.kinds,
        onPath,
        highlighted,
        dimmed: (state.fadeOtherLinks && !onPath) || (state.dim(e.from) && state.dim(e.to)),
      },
    }
  })
}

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
    if (button) button.focus({ preventScroll: true })
    else pending.current = key
  }
  /** Focuses a drawn node where it is, without moving the view. */
  const focusInPlace = (key: string) => {
    buttons.current.get(key)?.focus({ preventScroll: true })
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
  // not move the view.
  const onCanvasFocus = (event: React.FocusEvent) => {
    if (event.target !== event.currentTarget || lost.current !== null) return
    if (tabStop !== undefined && event.currentTarget.matches(':focus-visible')) focusNode(tabStop)
  }
  const onCanvasBlur = (event: React.FocusEvent) => {
    if (event.target === event.currentTarget) lost.current = null
  }
  return { focusNode, focusInPlace, register, stopDrawn, onCanvasFocus, onCanvasBlur }
}

/**
 * The view and the focus following the graph: `fitTo` (a focus, a search pick) is brought into
 * view once laid out (a pick may first open the groups around it), without animation under reduced
 * motion; `focusRequest` (a search pick, a group opened or closed from the keyboard, which redraws
 * the node) moves the focus to its node.
 */
function useFollow({
  fitTo,
  fittedFirst,
  focusRequest,
  boxes,
  focusNode,
}: {
  fitTo: readonly string[] | null
  /** The first view already shows something else: only a later `fitTo` counts. */
  fittedFirst: boolean
  focusRequest: { key: string; id: number } | null
  boxes: ReadonlyMap<string, Box>
  focusNode: (key: string) => void
}) {
  const flow = useReactFlow()
  const fitted = React.useRef<readonly string[] | null>(fittedFirst ? fitTo : null)
  React.useEffect(() => {
    if (!fitTo?.length || fitted.current === fitTo || !fitTo.every((id) => boxes.has(id))) return
    fitted.current = fitTo
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    void flow.fitView({
      nodes: fitTo.map((id) => ({ id })),
      padding: 0.25,
      maxZoom: 1,
      duration: reduce ? 0 : 300,
    })
  }, [fitTo, boxes, flow])

  const focusLatest = React.useRef(focusNode)
  React.useEffect(() => {
    focusLatest.current = focusNode
  })
  const focused = React.useRef(0)
  React.useEffect(() => {
    if (!focusRequest || focused.current === focusRequest.id || !boxes.has(focusRequest.key)) return
    // After the current task: a closing dialog hands the focus back first, then we move it.
    const timer = window.setTimeout(() => {
      focused.current = focusRequest.id
      focusLatest.current(focusRequest.key)
    }, 0)
    return () => {
      window.clearTimeout(timer)
    }
  }, [focusRequest, boxes])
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

function CodeGraphCanvas({
  graph,
  boxes,
  look,
  mapTone,
  order,
  preferred,
  path,
  fadeOtherLinks,
  dim,
  selected,
  fitTo,
  frame,
  settled,
  focusRequest,
  height,
  minimap,
  label,
  actions,
  onEscape,
  onExpand,
}: {
  graph: VisibleGraph
  boxes: ReadonlyMap<string, Box>
  look: (key: string) => NodeLook
  /** A node's colour in the minimap: cheap, it is asked for every node. */
  mapTone: (key: string) => CodeGraphTone
  /** Drawn keys in reading order. */
  order: readonly string[]
  /** The node that should hold the canvas's tab stop. */
  preferred: string | undefined
  path: ReadonlySet<string>
  /** Links off the path fade even when they touch a lit node (highlighted nodes and their tree). */
  fadeOtherLinks: boolean
  dim: (key: string) => boolean
  selected: string | null
  /** Nodes to bring into view when they change (a focus, a search pick). */
  fitTo: readonly string[] | null
  /** The app's request to bring nodes into view: a new object is a new request. */
  frame: CodeGraphFrame | null
  /** `graph` and `boxes` are the current state's, not the last ones shown while it is laid out. */
  settled: boolean
  /** A node to move the focus to once it is drawn (`id` changes for each request). */
  focusRequest: { key: string; id: number } | null
  height: number | string
  minimap: boolean
  label: string
  actions: Omit<CodeGraphActions, 'onKeyDown' | 'onFocus' | 'register' | 'look' | 'tabStop'>
  onEscape: () => void
  onExpand: (key: string, open: boolean) => void
}) {
  const t = useCoreloomI18n().messages.codeGraph
  const keysId = React.useId()
  const canvas = React.useRef<HTMLDivElement>(null)
  const { tabStop, onNodeFocus, onNodeLost, onFramed } = useTabStop({
    canvas,
    boxes,
    order,
    preferred,
  })
  const { focusNode, focusInPlace, register, stopDrawn, onCanvasFocus, onCanvasBlur } =
    useNodeFocus({ canvas, boxes, tabStop, onLost: onNodeLost })
  const large = graph.nodes.length > MANY_NODES

  // React Flow fits its first view once it has measured the first graph; it needs no measure of a
  // later one (a group opened), which on a large graph would draw every node again.
  const [firstGraph] = React.useState(graph)
  const measured = large && graph !== firstGraph
  const nodes = React.useMemo(
    () => flowNodes(graph, boxes, mapTone, measured),
    [graph, boxes, mapTone, measured],
  )
  const edges = React.useMemo(
    () => flowEdges(graph, { dim, path, fadeOtherLinks, selected }),
    [graph, dim, path, fadeOtherLinks, selected],
  )

  // The first view: the framed nodes, else the whole graph.
  const firstFit = React.useMemo((): FitViewOptions => {
    const framed = framedKeys(frame, graph, boxes)
    if (framed.length)
      return { nodes: framed.map((id) => ({ id })), padding: FRAME_PADDING, maxZoom: 1 }
    return { padding: 0.12, maxZoom: 1, minZoom: large ? LARGE_FIT_ZOOM : undefined }
  }, [frame, graph, boxes, large])
  // A focus or a search pick brings its nodes into view; a focus asked for by the graph lands.
  useFollow({ fitTo, fittedFirst: firstFit.nodes !== undefined, focusRequest, boxes, focusNode })
  useFrame({ frame, settled, large, graph, boxes, onFramed })

  const { onKeyDown, onCanvasKeyDown } = graphKeyHandlers({
    graph,
    boxes,
    order,
    tabStop,
    focusNode,
    onOpen: actions.open,
    onEscape,
    onExpand,
  })
  const context: CodeGraphActions = {
    ...actions,
    toggle: (key) => {
      // The chevron pressed goes away with the group it redraws: the node keeps the focus.
      focusInPlace(key)
      actions.toggle(key)
    },
    onKeyDown,
    onFocus: onNodeFocus,
    register,
    look,
    tabStop,
  }

  return (
    <CodeGraphActionsContext value={context}>
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- it holds the focus when the focused node is out of view; keys then go back to the nodes */}
      <div
        ref={canvas}
        role="group"
        aria-label={label}
        aria-describedby={keysId}
        tabIndex={stopDrawn ? -1 : 0}
        onFocus={onCanvasFocus}
        onBlur={onCanvasBlur}
        onKeyDown={onCanvasKeyDown}
        className="relative min-h-0 bg-inset/40 outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
        style={{ height }}
      >
        <p id={keysId} hidden>
          {t.keys}
        </p>
        <ReactFlow<CodeGraphFlowNode, CodeGraphFlowEdge>
          nodes={nodes}
          edges={edges}
          nodeTypes={NODE_TYPES}
          edgeTypes={EDGE_TYPES}
          nodesDraggable={false}
          nodesConnectable={false}
          nodesFocusable={false}
          edgesFocusable={false}
          elementsSelectable={false}
          onlyRenderVisibleElements={large}
          fitView
          fitViewOptions={firstFit}
          minZoom={0.02}
          zIndexMode="manual"
          // A click may slip a few pixels, on a touch screen above all: still a click.
          paneClickDistance={4}
          maxZoom={2}
          proOptions={{ hideAttribution: true }}
          deleteKeyCode={null}
          ariaLabelConfig={{ 'minimap.ariaLabel': t.minimap }}
        >
          <CanvasButtons />
          {minimap ? <GraphMinimap graph={graph} large={large} /> : null}
        </ReactFlow>
      </div>
    </CodeGraphActionsContext>
  )
}

export { CodeGraphCanvas, MANY_NODES, type NodeLook }
