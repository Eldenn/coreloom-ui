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
} from '@xyflow/react'
import * as React from 'react'

import { CanvasButtons } from '@/components/ui/code-graph-controls'
import { graphKeyHandlers, useNodeFocus, useTabStop } from '@/components/ui/code-graph-focus'
import {
  FIT_PADDING,
  type FocusRequest,
  shownKeys,
  useFitBoxes,
  useFrame,
  type ViewRequests,
} from '@/components/ui/code-graph-frame'
import type { Box } from '@/components/ui/code-graph-layout'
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
 * The view and the focus following the graph: `fitTo` (a focus, a search pick, a group opened) is
 * brought into view once laid out (a pick may first open the groups around it); `focusRequest` (a
 * search pick, a group opened or closed from the keyboard, which redraws the node) moves the focus
 * to its node.
 */
function useFollow({
  requests,
  boxes,
  onFocusRequest,
}: {
  requests: ViewRequests
  boxes: ReadonlyMap<string, Box>
  onFocusRequest: (request: FocusRequest) => void
}) {
  const { fitTo, focusRequest, onFocusMoved } = requests
  const fit = useFitBoxes(boxes)
  // What is drawn when the canvas mounts is React Flow's first view (`firstFit`).
  const fitted = React.useRef(fitTo?.every((key) => boxes.has(key)) ? fitTo : null)
  React.useEffect(() => {
    if (!fitTo?.length || fitted.current === fitTo || !fitTo.every((id) => boxes.has(id))) return
    fitted.current = fitTo
    fit(fitTo, false)
  }, [fitTo, boxes, fit])

  const moveFocus = React.useEffectEvent((request: FocusRequest) => {
    onFocusRequest(request)
    onFocusMoved(request.id)
  })
  React.useEffect(() => {
    if (!focusRequest || !boxes.has(focusRequest.key)) return
    // After the current task: a closing dialog hands the focus back first, then we move it.
    const timer = window.setTimeout(() => {
      moveFocus(focusRequest)
    }, 0)
    return () => {
      window.clearTimeout(timer)
    }
  }, [focusRequest, boxes])
}

/**
 * Everything that moves the view: the first one (what was asked for last, else the whole graph),
 * then each request. Returns React Flow's options for the first.
 */
function useCanvasView({
  requests,
  settled,
  large,
  graph,
  boxes,
  order,
  nodeFocus,
  onFramed,
}: {
  requests: ViewRequests
  settled: boolean
  large: boolean
  graph: VisibleGraph
  boxes: ReadonlyMap<string, Box>
  order: readonly string[]
  nodeFocus: Pick<ReturnType<typeof useNodeFocus>, 'focusNode' | 'focusInPlace' | 'movePending'>
  onFramed: (keys: readonly string[]) => void
}): FitViewOptions {
  const { frame, fitTo } = requests
  const { focusNode, focusInPlace, movePending } = nodeFocus
  const framed = React.useMemo(() => shownKeys(frame?.keys, graph, boxes), [frame, graph, boxes])
  /** Where the focus asked for `key` goes: a large graph doesn't draw a node the frame leaves out. */
  const besideFrame = (key: string) =>
    large && framed.length && !framed.includes(key)
      ? (order.find((other) => framed.includes(other)) ?? key)
      : key
  useFrame({
    frame,
    keys: framed,
    settled,
    large,
    boxes,
    onFramed: () => {
      onFramed(framed)
      movePending(besideFrame)
    },
  })
  useFollow({
    requests,
    boxes,
    onFocusRequest: ({ key, still }) => {
      if (still) focusInPlace(besideFrame(key))
      else focusNode(key)
    },
  })
  return React.useMemo(() => {
    const keys = framed.length ? framed : shownKeys(fitTo, graph, boxes)
    if (keys.length) return { nodes: keys.map((id) => ({ id })), padding: FIT_PADDING, maxZoom: 1 }
    return { padding: 0.12, maxZoom: 1, minZoom: large ? LARGE_FIT_ZOOM : undefined }
  }, [framed, fitTo, graph, boxes, large])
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
  requests,
  settled,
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
  /** What to bring into view, and the node to move the focus to. */
  requests: ViewRequests
  /** `graph` and `boxes` are the current state's, not the last ones shown while it is laid out. */
  settled: boolean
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
  const nodeFocus = useNodeFocus({ canvas, boxes, tabStop, onLost: onNodeLost })
  const large = graph.nodes.length > MANY_NODES
  const firstFit = useCanvasView({
    requests,
    settled,
    large,
    graph,
    boxes,
    order,
    nodeFocus,
    onFramed,
  })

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

  const { onKeyDown, onCanvasKeyDown } = graphKeyHandlers({
    graph,
    boxes,
    order,
    tabStop,
    focusNode: nodeFocus.focusNode,
    onOpen: actions.open,
    onEscape,
    onExpand,
  })
  const context: CodeGraphActions = {
    ...actions,
    toggle: (key) => {
      // The chevron pressed goes away with the group it redraws: the node keeps the focus.
      nodeFocus.focusInPlace(key)
      actions.toggle(key)
    },
    onKeyDown,
    onFocus: onNodeFocus,
    register: nodeFocus.register,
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
        tabIndex={nodeFocus.stopDrawn ? -1 : 0}
        onFocus={nodeFocus.onCanvasFocus}
        onBlur={nodeFocus.onCanvasBlur}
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
