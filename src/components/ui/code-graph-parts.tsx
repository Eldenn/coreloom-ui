'use client'

// Coreloom UI — CodeGraph parts. What CodeGraph draws on its React Flow canvas: a node (an icon
// and a shape per kind, its status and badge), an open group (a frame with its name and a button
// that closes it) and a link (thicker as it merges more links, its count written on it). The
// default kinds and the status tones live here too.
import {
  BaseEdge,
  type Edge as FlowEdge,
  EdgeLabelRenderer,
  type EdgeProps,
  getBezierPath,
  Handle,
  type Node,
  type NodeProps,
  Position,
} from '@xyflow/react'
import {
  AppWindowIcon,
  BoxesIcon,
  BoxIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  CircleDotIcon,
  Columns3Icon,
  DatabaseIcon,
  FileCodeIcon,
  GlobeIcon,
  type LucideIcon,
  MapPinIcon,
  RouteIcon,
  SquareFunctionIcon,
  TableIcon,
  TimerIcon,
} from 'lucide-react'
import * as React from 'react'

import type { VisibleNode } from '@/components/ui/code-graph-model'
import { useCoreloomI18n } from '@/lib/i18n'
import { cn } from '@/lib/utils'

/** How a kind is drawn: its name (else the locale's, for the default kinds), icon and shape. */
interface CodeGraphKind {
  label?: string
  icon?: LucideIcon
  /** `box` (default), `pill` (things outside the system), `frame` (an app or a module). */
  shape?: 'box' | 'pill' | 'frame'
}

type CodeGraphKinds = Readonly<Partial<Record<string, CodeGraphKind>>>

type CodeGraphTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger'

/** A status of the status layer (a requirement verdict, a test result): its name and tone. */
interface CodeGraphStatus {
  label: string
  tone: CodeGraphTone
}

type CodeGraphStatuses = Readonly<Partial<Record<string, CodeGraphStatus>>>

/** Routes, jobs, modules, entities, tables, columns, outside services, apps, stores, files, functions. */
const DEFAULT_CODE_GRAPH_KINDS = {
  app: { icon: AppWindowIcon, shape: 'frame' },
  domain: { icon: BoxesIcon, shape: 'frame' },
  module: { icon: BoxesIcon, shape: 'frame' },
  route: { icon: RouteIcon },
  job: { icon: TimerIcon },
  entity: { icon: BoxIcon },
  model: { icon: BoxIcon },
  table: { icon: TableIcon },
  column: { icon: Columns3Icon },
  store: { icon: DatabaseIcon, shape: 'pill' },
  external: { icon: GlobeIcon, shape: 'pill' },
  file: { icon: FileCodeIcon },
  function: { icon: SquareFunctionIcon },
} satisfies CodeGraphKinds

/** Worse first: a group takes the worst tone of what it holds. */
const TONE_ORDER: readonly CodeGraphTone[] = ['danger', 'warning', 'info', 'success', 'neutral']

const TONE_NODE: Record<CodeGraphTone, string> = {
  neutral: 'border-border bg-card',
  info: 'border-info/60 bg-info-subtle',
  success: 'border-success/60 bg-success-subtle',
  warning: 'border-warning/70 bg-warning-subtle',
  danger: 'border-destructive/70 bg-destructive-subtle',
}

const TONE_TEXT: Record<CodeGraphTone, string> = {
  neutral: 'text-muted-foreground',
  info: 'text-info',
  success: 'text-success',
  warning: 'text-warning',
  danger: 'text-destructive',
}

/** Why a drawn node is highlighted: itself, or what it holds while it is closed. */
interface CodeGraphHighlight {
  own: boolean
  /** How many highlighted nodes a closed group holds. */
  inside: number
}

/** How a node looks: computed by CodeGraph for each drawn node. */
interface CodeGraphNodeLook {
  kindLabel: string
  icon: LucideIcon
  shape: 'box' | 'pill' | 'frame'
  status?: CodeGraphStatus
  /** The worst status inside a collapsed group (the whole-graph colouring). */
  tone?: CodeGraphTone
  /** The accessible name: label, kind, status, what it holds, its links. */
  name: string
  selected: boolean
  dimmed: boolean
  onPath: boolean
  /** Set when the node is highlighted, or holds highlighted nodes. */
  highlight?: CodeGraphHighlight
}

/** What a node needs to draw itself; the handlers come from the context. */
interface CodeGraphNodeData extends CodeGraphNodeLook {
  visible: VisibleNode
  tabStop: boolean
}

/**
 * What React Flow holds for each node: only what is cheap to compute for thousands of them. The
 * rest of the look (the accessible name above all) is computed when a node is drawn, and on a
 * large graph only the nodes in view are.
 */
interface CodeGraphFlowData extends Record<string, unknown> {
  visible: VisibleNode
  /** The node's colour in the minimap. */
  mapTone: CodeGraphTone
}

interface CodeGraphEdgeData extends Record<string, unknown> {
  count: number
  kinds: readonly string[]
  dimmed: boolean
  onPath: boolean
  highlighted: boolean
}

type CodeGraphFlowNode = Node<CodeGraphFlowData, 'code' | 'group'>
type CodeGraphFlowEdge = FlowEdge<CodeGraphEdgeData, 'merged'>

interface CodeGraphActions {
  /** Selects the node, or clears the selection when it is the selected one (the Space key). */
  select: (key: string) => void
  /** Selects the node and never clears it (a click), so that a double click ends selected. */
  selectOnly: (key: string) => void
  open: (key: string) => void
  toggle: (key: string) => void
  onKeyDown: (event: React.KeyboardEvent, key: string) => void
  onFocus: (key: string) => void
  register: (key: string, element: HTMLButtonElement | null) => void
  /** How a node looks, computed when it is drawn. */
  look: (key: string) => CodeGraphNodeLook
  /**
   * The node that holds the canvas's tab stop. Here and not in React Flow's data: new data for
   * thousands of nodes makes React Flow draw and measure every one of them again, in view or not.
   */
  tabStop: string | undefined
}

const CodeGraphActionsContext = React.createContext<CodeGraphActions | null>(null)

function useActions(): CodeGraphActions {
  const actions = React.use(CodeGraphActionsContext)
  if (!actions) throw new Error('CodeGraph parts must sit inside a CodeGraph.')
  return actions
}

/** A drawn node's whole look: React Flow's data and the look from the context. */
function useNodeData(flow: CodeGraphFlowData): CodeGraphNodeData {
  const { look, tabStop } = useActions()
  const { visible } = flow
  return { ...look(visible.key), visible, tabStop: visible.key === tabStop }
}

/** The worst tone among `tones`, or undefined when there are none. */
function worstTone(tones: Iterable<CodeGraphTone>): CodeGraphTone | undefined {
  const set = new Set(tones)
  return TONE_ORDER.find((tone) => set.has(tone))
}

/**
 * On every button of a node. React Flow gives a node that is neither draggable nor selectable
 * `pointer-events: none`, which its buttons would inherit: clicks would fall through to the canvas.
 */
const TAKES_POINTER = 'pointer-events-auto'

const HANDLE = '!size-1 !min-h-0 !min-w-0 !border-0 !bg-transparent'

function Handles() {
  return (
    <>
      <Handle type="target" position={Position.Left} isConnectable={false} className={HANDLE} />
      <Handle type="source" position={Position.Right} isConnectable={false} className={HANDLE} />
    </>
  )
}

/**
 * How long after a click (ms) a second one may still make it a double click: the slowest setting
 * of Windows (a page can't read the person's own).
 */
const DOUBLE_CLICK_MS = 900

/**
 * Whether the node was just clicked, and a way to say so. React Flow zooms in on a double click or
 * a double tap unless its target has the class `nopan`; that class also stops a drag that starts
 * there from moving the view. So a node has it only while a double click may be on its way.
 */
function useJustClicked(): [boolean, () => void] {
  const [clicked, setClicked] = React.useState(false)
  React.useEffect(() => {
    if (!clicked) return
    const timer = window.setTimeout(() => {
      setClicked(false)
    }, DOUBLE_CLICK_MS)
    return () => {
      window.clearTimeout(timer)
    }
  }, [clicked])
  return [
    clicked,
    () => {
      setClicked(true)
    },
  ]
}

/** The node's button: one tab stop for the whole canvas, arrows move between nodes. */
function NodeButton({
  data,
  className,
  children,
}: {
  data: CodeGraphNodeData
  className?: string
  children: React.ReactNode
}) {
  const actions = useActions()
  const { register } = actions
  const key = data.visible.key
  const [justClicked, markClicked] = useJustClicked()
  const ref = React.useCallback(
    (element: HTMLButtonElement | null) => {
      register(key, element)
    },
    [register, key],
  )
  return (
    <button
      ref={ref}
      type="button"
      data-code-graph-node={key}
      tabIndex={data.tabStop ? 0 : -1}
      aria-pressed={data.selected}
      aria-label={data.name}
      onClick={(event) => {
        // Space, and assistive technology, click without a pointer (detail 0): they toggle.
        if (event.detail === 0) actions.select(key)
        else {
          markClicked()
          actions.selectOnly(key)
        }
      }}
      onDoubleClick={() => {
        actions.open(key)
      }}
      onFocus={() => {
        actions.onFocus(key)
      }}
      onKeyDown={(event) => {
        actions.onKeyDown(event, key)
      }}
      className={cn(
        'nodrag cursor-pointer outline-none focus-visible:ring-[3px] focus-visible:ring-ring',
        TAKES_POINTER,
        justClicked && 'nopan',
        className,
      )}
    >
      {children}
    </button>
  )
}

/** The chevron that opens or closes a group. The keyboard has plus and minus on the node itself. */
function GroupToggle({ visible, className }: { visible: VisibleNode; className?: string }) {
  const actions = useActions()
  const t = useCoreloomI18n().messages.codeGraph
  const { label } = visible.node
  return (
    <button
      type="button"
      tabIndex={-1}
      aria-label={visible.expanded ? t.collapse(label) : t.expand(label)}
      onClick={(event) => {
        // The second click of a double click would undo the first.
        if (event.detail < 2) actions.toggle(visible.key)
      }}
      className={cn(
        'nodrag nopan flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring',
        TAKES_POINTER,
        className,
      )}
    >
      <ExpandIcon open={visible.expanded} className="size-4" />
    </button>
  )
}

function leafClass(data: CodeGraphNodeData): string {
  const tone = data.dimmed ? 'neutral' : (data.status?.tone ?? data.tone ?? 'neutral')
  // Faded without opacity on the text: a faded node must stay readable (and pass contrast).
  return cn(
    'flex h-full w-full items-center gap-2.5 border px-3 text-left transition-[border-color,box-shadow,background-color] duration-base hover:border-border-strong',
    data.shape === 'pill' ? 'rounded-full' : 'rounded-lg',
    // Room on the right for the chevron that opens it.
    data.visible.group && 'border-dashed pr-9',
    TONE_NODE[tone],
    data.dimmed ? 'border-border-subtle bg-inset shadow-none' : 'shadow-xs',
    data.selected && 'border-primary ring-2 ring-primary/40',
    data.onPath && !data.selected && 'border-primary',
    data.highlight && !data.selected && 'ring-1 ring-primary',
  )
}

/** The node's name, then its kind (or what a closed group holds) and its status. */
function LeafText({ data }: { data: CodeGraphNodeData }) {
  const t = useCoreloomI18n().messages.codeGraph
  const { visible, status } = data
  return (
    <span className="flex min-w-0 flex-1 flex-col">
      <span
        className={cn(
          'truncate text-[13px] leading-5 font-semibold',
          data.dimmed ? 'text-muted-foreground' : 'text-foreground',
        )}
      >
        {visible.node.label}
      </span>
      <span aria-hidden className="flex min-w-0 items-center gap-1.5 text-[11.5px] leading-4">
        <span className="truncate text-fg-secondary">
          {visible.group && !visible.expanded ? t.holds(visible.hidden) : data.kindLabel}
        </span>
        {status ? (
          <span className={cn('shrink-0 truncate font-medium', TONE_TEXT[status.tone])}>
            · {status.label}
          </span>
        ) : null}
      </span>
    </span>
  )
}

/**
 * The pin on a highlighted node: a shape, so that it isn't told by colour alone. A closed group
 * also says how many highlighted nodes it holds. (The accessible name says both in words.)
 */
function HighlightPin({
  highlight,
  className,
}: {
  highlight: CodeGraphHighlight
  className?: string
}) {
  return (
    <span
      aria-hidden
      className={cn(
        'pointer-events-none flex h-5 min-w-5 shrink-0 items-center justify-center gap-0.5 rounded-full border border-primary bg-background px-1 font-mono text-[10.5px] leading-none font-semibold text-primary-text',
        className,
      )}
    >
      <MapPinIcon className="size-3" />
      {highlight.inside > 0 ? highlight.inside : null}
    </span>
  )
}

function CodeGraphLeaf({ data: flow }: NodeProps<CodeGraphFlowNode>) {
  const data = useNodeData(flow)
  const { visible, icon: Icon } = data
  // An opaque base under the tinted surface: links pass behind nodes, never through them.
  return (
    <div
      className={cn(
        'relative h-full w-full bg-card',
        data.shape === 'pill' ? 'rounded-full' : 'rounded-lg',
      )}
    >
      <Handles />
      <NodeButton data={data} className={leafClass(data)}>
        <span
          aria-hidden
          className={cn(
            'flex size-7 shrink-0 items-center justify-center rounded-md',
            data.dimmed ? 'text-muted-foreground' : 'bg-secondary text-fg-secondary',
          )}
        >
          <Icon className="size-4" />
        </span>
        <LeafText data={data} />
        {visible.node.badge ? (
          <span
            aria-hidden
            className="max-w-20 shrink-0 truncate rounded-full border border-border bg-background px-1.5 font-mono text-[10.5px] leading-4 text-fg-secondary"
          >
            {visible.node.badge}
          </span>
        ) : null}
      </NodeButton>
      {data.highlight ? (
        <HighlightPin highlight={data.highlight} className="absolute -top-2.5 -left-2" />
      ) : null}
      {visible.group ? (
        <GroupToggle visible={visible} className="absolute top-1/2 right-2 -translate-y-1/2" />
      ) : null}
    </div>
  )
}

function CodeGraphGroup({ data: flow }: NodeProps<CodeGraphFlowNode>) {
  const data = useNodeData(flow)
  const { visible, icon: Icon, status } = data
  return (
    <div
      className={cn(
        'relative h-full w-full rounded-xl border transition-colors duration-fast',
        data.selected || data.highlight ? 'border-primary' : 'border-border',
        data.dimmed && 'border-border-subtle bg-transparent',
        !data.dimmed && 'bg-card/60',
      )}
    >
      <Handles />
      <div className="absolute inset-x-2 top-2 flex items-center gap-1">
        <GroupToggle visible={visible} />
        {data.highlight ? <HighlightPin highlight={data.highlight} /> : null}
        <NodeButton
          data={data}
          className="flex min-w-0 items-center gap-1.5 rounded-md px-1 py-0.5 text-left hover:bg-accent/60"
        >
          <Icon aria-hidden className="size-3.5 shrink-0 text-muted-foreground" />
          <span className="truncate font-mono text-[11px] font-semibold tracking-[0.08em] text-fg-secondary uppercase">
            {visible.node.label}
          </span>
          {status ? (
            <span
              aria-hidden
              className={cn('shrink-0 text-[11.5px] font-medium', TONE_TEXT[status.tone])}
            >
              · {status.label}
            </span>
          ) : null}
        </NodeButton>
      </div>
    </div>
  )
}

/** Stroke width for a link that merges `count` links: 1.5 for one, up to 6. */
function strokeFor(count: number): number {
  return Math.min(6, 1.5 + Math.log2(Math.max(1, count)))
}

/** A link on the lit path is in the accent; one touching the selected node stands out. */
function edgeTone(data: CodeGraphEdgeData | undefined): string {
  if (data?.onPath) return 'stroke-primary'
  return data?.highlighted ? 'stroke-foreground' : 'stroke-border-strong'
}

function CodeGraphMergedEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
  markerEnd,
}: EdgeProps<CodeGraphFlowEdge>) {
  const [path, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
  })
  const count = data?.count ?? 1
  const tone = edgeTone(data)
  return (
    <>
      <BaseEdge
        id={id}
        path={path}
        markerEnd={markerEnd}
        className={cn(tone, 'transition-opacity duration-fast', data?.dimmed && 'opacity-20')}
        style={{
          strokeWidth: data?.onPath ? strokeFor(count) + 1 : strokeFor(count),
          // Inline: React Flow's own stylesheet is outside the cascade layers, so it wins over the
          // stroke classes, and a lit link must be told from the others.
          ...(data?.onPath ? { stroke: 'var(--color-primary)' } : {}),
        }}
      />
      {count > 1 && !data?.dimmed ? (
        <EdgeLabelRenderer>
          <span
            aria-hidden
            className="nodrag nopan pointer-events-none absolute rounded-full border border-border bg-background px-1.5 font-mono text-[10.5px] leading-4 text-fg-secondary tabular-nums"
            style={{
              transform: `translate(-50%, -50%) translate(${String(labelX)}px, ${String(labelY)}px)`,
            }}
          >
            {count}
          </span>
        </EdgeLabelRenderer>
      ) : null}
    </>
  )
}

const NODE_TYPES = { code: CodeGraphLeaf, group: CodeGraphGroup }
const EDGE_TYPES = { merged: CodeGraphMergedEdge }

/** The icon of a group's toggle (closed: chevron right). */
function ExpandIcon({ open, className }: { open: boolean; className?: string }) {
  const Icon = open ? ChevronDownIcon : ChevronRightIcon
  return <Icon aria-hidden className={className} />
}

export {
  type CodeGraphActions,
  CodeGraphActionsContext,
  type CodeGraphEdgeData,
  type CodeGraphFlowData,
  type CodeGraphFlowEdge,
  type CodeGraphFlowNode,
  type CodeGraphHighlight,
  type CodeGraphKind,
  type CodeGraphKinds,
  type CodeGraphNodeData,
  type CodeGraphNodeLook,
  type CodeGraphStatus,
  type CodeGraphStatuses,
  type CodeGraphTone,
  DEFAULT_CODE_GRAPH_KINDS,
  CircleDotIcon as DefaultKindIcon,
  EDGE_TYPES,
  ExpandIcon,
  NODE_TYPES,
  strokeFor,
  TONE_NODE,
  TONE_TEXT,
  worstTone,
}
