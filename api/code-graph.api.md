# @coreloom/code-graph

Stability: experimental. Written by `pnpm api:report` from the code; don't edit it by hand.

## src/components/ui/code-graph.tsx

```ts
function CodeGraph
CodeGraph.nodes: readonly CodeGraphNode[]
CodeGraph.edges: readonly CodeGraphEdge[]
CodeGraph.kinds?: Readonly<Partial<Record<string, CodeGraphKind>>> | undefined
CodeGraph.statuses?: Readonly<Partial<Record<string, CodeGraphStatus>>> | undefined
CodeGraph.previousPositions?: Readonly<Partial<Record<string, CodeGraphPoint>>> | undefined
CodeGraph.selected?: string | null | undefined
CodeGraph.defaultSelected?: string | null | undefined
CodeGraph.onSelect?: ((key: string | null) => void) | undefined
CodeGraph.focus?: string | null | undefined
CodeGraph.defaultFocus?: string | null | undefined
CodeGraph.onFocusChange?: ((key: string | null) => void) | undefined
CodeGraph.path?: readonly [string, string] | null | undefined
CodeGraph.highlighted?: readonly string[] | null | undefined
CodeGraph.frame?: CodeGraphFrame | null | undefined
CodeGraph.filters?: CodeGraphFilters | undefined
CodeGraph.defaultFilters?: CodeGraphFilters | undefined
CodeGraph.onFiltersChange?: ((filters: CodeGraphFilters) => void) | undefined
CodeGraph.expanded?: readonly string[] | undefined
CodeGraph.defaultExpanded?: readonly string[] | undefined
CodeGraph.onExpandedChange?: ((expanded: string[]) => void) | undefined
CodeGraph.view?: CodeGraphView | undefined
CodeGraph.defaultView?: CodeGraphView | undefined
CodeGraph.onViewChange?: ((view: CodeGraphView) => void) | undefined
CodeGraph.onOpen?: ((key: string) => void) | undefined
CodeGraph.onLayout?: ((positions: CodeGraphPositions) => void) | undefined
CodeGraph.height?: number | undefined
CodeGraph.minimap?: boolean | undefined
CodeGraph.label?: string | undefined
CodeGraph.className?: string | undefined
type CodeGraphEdge = {}
CodeGraphEdge.from: string
CodeGraphEdge.to: string
CodeGraphEdge.kind: string
CodeGraphEdge.count?: number | undefined
type CodeGraphFilters = {}
CodeGraphFilters.hiddenKinds?: readonly string[] | undefined
type CodeGraphFrame = {}
CodeGraphFrame.keys: readonly string[]
CodeGraphFrame.id?: string | number | undefined
type CodeGraphKind = {}
CodeGraphKind.label?: string | undefined
CodeGraphKind.icon?: LucideIcon | undefined
CodeGraphKind.shape?: 'frame' | 'box' | 'pill' | undefined
type CodeGraphKinds = { readonly [x: string]: CodeGraphKind | undefined; }
type CodeGraphNode = {}
CodeGraphNode.key: string
CodeGraphNode.label: string
CodeGraphNode.kind: string
CodeGraphNode.parent?: string | undefined
CodeGraphNode.status?: string | undefined
CodeGraphNode.badge?: string | undefined
CodeGraphNode.description?: string | undefined
type CodeGraphPoint = {}
CodeGraphPoint.x: number
CodeGraphPoint.y: number
type CodeGraphPositions = { readonly [x: string]: CodeGraphPoint | undefined; }
type CodeGraphProps = {}
CodeGraphProps.nodes: readonly CodeGraphNode[]
CodeGraphProps.edges: readonly CodeGraphEdge[]
CodeGraphProps.kinds?: Readonly<Partial<Record<string, CodeGraphKind>>> | undefined
CodeGraphProps.statuses?: Readonly<Partial<Record<string, CodeGraphStatus>>> | undefined
CodeGraphProps.previousPositions?: Readonly<Partial<Record<string, CodeGraphPoint>>> | undefined
CodeGraphProps.selected?: string | null | undefined
CodeGraphProps.defaultSelected?: string | null | undefined
CodeGraphProps.onSelect?: ((key: string | null) => void) | undefined
CodeGraphProps.focus?: string | null | undefined
CodeGraphProps.defaultFocus?: string | null | undefined
CodeGraphProps.onFocusChange?: ((key: string | null) => void) | undefined
CodeGraphProps.path?: readonly [string, string] | null | undefined
CodeGraphProps.highlighted?: readonly string[] | null | undefined
CodeGraphProps.frame?: CodeGraphFrame | null | undefined
CodeGraphProps.filters?: CodeGraphFilters | undefined
CodeGraphProps.defaultFilters?: CodeGraphFilters | undefined
CodeGraphProps.onFiltersChange?: ((filters: CodeGraphFilters) => void) | undefined
CodeGraphProps.expanded?: readonly string[] | undefined
CodeGraphProps.defaultExpanded?: readonly string[] | undefined
CodeGraphProps.onExpandedChange?: ((expanded: string[]) => void) | undefined
CodeGraphProps.view?: CodeGraphView | undefined
CodeGraphProps.defaultView?: CodeGraphView | undefined
CodeGraphProps.onViewChange?: ((view: CodeGraphView) => void) | undefined
CodeGraphProps.onOpen?: ((key: string) => void) | undefined
CodeGraphProps.onLayout?: ((positions: CodeGraphPositions) => void) | undefined
CodeGraphProps.height?: number | undefined
CodeGraphProps.minimap?: boolean | undefined
CodeGraphProps.label?: string | undefined
CodeGraphProps.className?: string | undefined
type CodeGraphStatus = {}
CodeGraphStatus.label: string
CodeGraphStatus.tone: CodeGraphTone
type CodeGraphStatuses = { readonly [x: string]: CodeGraphStatus | undefined; }
type CodeGraphTone = 'neutral' | 'success' | 'info' | 'warning' | 'danger'
type CodeGraphView = 'list' | 'graph'
const DEFAULT_CODE_GRAPH_KINDS: {}
DEFAULT_CODE_GRAPH_KINDS.app: {}
DEFAULT_CODE_GRAPH_KINDS.app.icon: LucideIcon
DEFAULT_CODE_GRAPH_KINDS.app.shape: 'frame'
DEFAULT_CODE_GRAPH_KINDS.domain: {}
DEFAULT_CODE_GRAPH_KINDS.domain.icon: LucideIcon
DEFAULT_CODE_GRAPH_KINDS.domain.shape: 'frame'
DEFAULT_CODE_GRAPH_KINDS.module: {}
DEFAULT_CODE_GRAPH_KINDS.module.icon: LucideIcon
DEFAULT_CODE_GRAPH_KINDS.module.shape: 'frame'
DEFAULT_CODE_GRAPH_KINDS.route: {}
DEFAULT_CODE_GRAPH_KINDS.route.icon: LucideIcon
DEFAULT_CODE_GRAPH_KINDS.job: {}
DEFAULT_CODE_GRAPH_KINDS.job.icon: LucideIcon
DEFAULT_CODE_GRAPH_KINDS.entity: {}
DEFAULT_CODE_GRAPH_KINDS.entity.icon: LucideIcon
DEFAULT_CODE_GRAPH_KINDS.model: {}
DEFAULT_CODE_GRAPH_KINDS.model.icon: LucideIcon
DEFAULT_CODE_GRAPH_KINDS.table: {}
DEFAULT_CODE_GRAPH_KINDS.table.icon: LucideIcon
DEFAULT_CODE_GRAPH_KINDS.column: {}
DEFAULT_CODE_GRAPH_KINDS.column.icon: LucideIcon
DEFAULT_CODE_GRAPH_KINDS.store: {}
DEFAULT_CODE_GRAPH_KINDS.store.icon: LucideIcon
DEFAULT_CODE_GRAPH_KINDS.store.shape: 'pill'
DEFAULT_CODE_GRAPH_KINDS.external: {}
DEFAULT_CODE_GRAPH_KINDS.external.icon: LucideIcon
DEFAULT_CODE_GRAPH_KINDS.external.shape: 'pill'
DEFAULT_CODE_GRAPH_KINDS.file: {}
DEFAULT_CODE_GRAPH_KINDS.file.icon: LucideIcon
DEFAULT_CODE_GRAPH_KINDS.function: {}
DEFAULT_CODE_GRAPH_KINDS.function.icon: LucideIcon
```

## src/components/ui/code-graph-canvas.tsx

```ts
function CodeGraphCanvas
CodeGraphCanvas.graph: VisibleGraph
CodeGraphCanvas.boxes: ReadonlyMap<string, Box>
CodeGraphCanvas.look: (key: string) => NodeLook
CodeGraphCanvas.mapTone: (key: string) => CodeGraphTone
CodeGraphCanvas.order: readonly string[]
CodeGraphCanvas.preferred: string | undefined
CodeGraphCanvas.path: ReadonlySet<string>
CodeGraphCanvas.fadeOtherLinks: boolean
CodeGraphCanvas.dim: (key: string) => boolean
CodeGraphCanvas.selected: string | null
CodeGraphCanvas.requests: ViewRequests
CodeGraphCanvas.settled: boolean
CodeGraphCanvas.height: string | number
CodeGraphCanvas.minimap: boolean
CodeGraphCanvas.label: string
CodeGraphCanvas.actions: Omit<CodeGraphActions, 'onFocus' | 'onKeyDown' | 'register' | 'look' | 'tabStop'>
CodeGraphCanvas.onEscape: () => void
CodeGraphCanvas.onExpand: (key: string, open: boolean) => void
const MANY_NODES: 400
type NodeLook = CodeGraphNodeLook
```

## src/components/ui/code-graph-controls.tsx

```ts
function CanvasButtons() => React.JSX.Element
function CodeGraphToolbar
CodeGraphToolbar.view: CodeGraphView
CodeGraphToolbar.onViewChange: (view: CodeGraphView) => void
CodeGraphToolbar.onSearch: () => void
CodeGraphToolbar.kinds: readonly KindOption[]
CodeGraphToolbar.hiddenKinds: ReadonlySet<string>
CodeGraphToolbar.onHiddenKindsChange: (hidden: string[]) => void
CodeGraphToolbar.statusLayer: boolean
CodeGraphToolbar.onStatusLayerChange: (on: boolean) => void
CodeGraphToolbar.hasStatuses: boolean
CodeGraphToolbar.fullscreen: Fullscreen
type CodeGraphView = 'list' | 'graph'
type Fullscreen = {}
Fullscreen.supported: boolean
Fullscreen.active: boolean
Fullscreen.toggle: () => void
type KindOption = {}
KindOption.kind: string
KindOption.label: string
function SelectionBar
SelectionBar.node: CodeGraphNode
SelectionBar.kindLabel: string
SelectionBar.status: {}
SelectionBar.status.label: string
SelectionBar.status.tone: CodeGraphTone
SelectionBar.group: boolean
SelectionBar.expanded: boolean
SelectionBar.focused: boolean
SelectionBar.onOpen: ((key: string) => void) | undefined
SelectionBar.onFocus: (key: string) => void
SelectionBar.onToggle: (key: string) => void
SelectionBar.onClear: () => void
function StatusLegend
StatusLegend.statuses: Readonly<Partial<Record<string, import("@/components/ui/code-graph-parts").CodeGraphStatus>>>
StatusLegend.counts: ReadonlyMap<string, number>
function useFullscreen(target: React.RefObject<HTMLElement | null>) => Fullscreen
```

## src/components/ui/code-graph-hooks.ts

```ts
type LitPath = {}
LitPath.edges: ReadonlySet<string>
LitPath.nodes: ReadonlySet<string>
LitPath.marks: ReadonlyMap<string, CodeGraphHighlight>
LitPath.joins: ReadonlyMap<string, CodeGraphHighlight>
LitPath.text: string
type ResolvedKind = {}
ResolvedKind.label: string
ResolvedKind.icon: import("lucide-react").LucideIcon
ResolvedKind.shape: NonNullable<'frame' | 'box' | 'pill' | undefined>
function useDim(neighbours: ReadonlySet<string> | null, lit: LitPath) => (key: string) => boolean
function useHighlight(highlighted: readonly string[] | null | undefined, edges: readonly CodeGraphEdge[], graph: VisibleGraph, labelOf: (key: string) => string) => LitPath & { keys: ReadonlySet<string>; through: ReadonlySet<string>; }
function useKindResolver(kinds: CodeGraphKinds | undefined) => (kind: string) => ResolvedKind
function useLit(path: LitPath, highlight: LitPath) => LitPath
function useNodeLook({ graph, index, kindOf, statusOf, statuses, tones, selected, dim, lit, }: LookInput) => (key: string) => NodeLook
function usePath(path: readonly [string, string] | null | undefined, edges: readonly CodeGraphEdge[], graph: VisibleGraph, labelOf: (key: string) => string) => LitPath
function useSameKeys(keys: readonly string[] | null | undefined) => readonly string[]
function worstTones(index: GraphIndex, statuses: CodeGraphStatuses | undefined) => Map<string, CodeGraphTone>
```

## src/components/ui/code-graph-list.tsx

```ts
function CodeGraphList
CodeGraphList.index: GraphIndex
CodeGraphList.edges: readonly CodeGraphEdge[]
CodeGraphList.hiddenKinds: ReadonlySet<string>
CodeGraphList.kindOf: (kind: string) => ResolvedKind
CodeGraphList.statuses: Readonly<Partial<Record<string, CodeGraphStatus>>> | undefined
CodeGraphList.highlighted: ReadonlySet<string>
CodeGraphList.joining: ReadonlySet<string>
CodeGraphList.selected: string | null
CodeGraphList.onSelect: (key: string) => void
CodeGraphList.onOpen: ((key: string) => void) | undefined
CodeGraphList.maxHeight: number
function CodeGraphSearch
CodeGraphSearch.open: boolean
CodeGraphSearch.onOpenChange: (open: boolean) => void
CodeGraphSearch.index: GraphIndex
CodeGraphSearch.hiddenKinds: ReadonlySet<string>
CodeGraphSearch.kindOf: (kind: string) => ResolvedKind
CodeGraphSearch.onPick: (key: string) => void
```

## src/components/ui/code-graph-parts.tsx

```ts
type CodeGraphActions = {}
CodeGraphActions.select: (key: string) => void
CodeGraphActions.selectOnly: (key: string) => void
CodeGraphActions.open: (key: string) => void
CodeGraphActions.toggle: (key: string) => void
CodeGraphActions.onKeyDown: (event: React.KeyboardEvent, key: string) => void
CodeGraphActions.onFocus: (key: string) => void
CodeGraphActions.register: (key: string, element: HTMLButtonElement | null) => void
CodeGraphActions.look: (key: string) => CodeGraphNodeLook
CodeGraphActions.tabStop: string | undefined
function CodeGraphActionsContext
CodeGraphActionsContext.*: react
type CodeGraphEdgeData = {}
CodeGraphEdgeData.count: number
CodeGraphEdgeData.kinds: readonly string[]
CodeGraphEdgeData.dimmed: boolean
CodeGraphEdgeData.onPath: boolean
CodeGraphEdgeData.highlighted: boolean
type CodeGraphFlowData = {}
CodeGraphFlowData.visible: VisibleNode
CodeGraphFlowData.mapTone: CodeGraphTone
type CodeGraphFlowEdge = import(".pnpm/@xyflow+system@0.0.83/node_modules/@xyflow/system").EdgeBase<CodeGraphEdgeData, 'merged'> & import("@xyflow/react").EdgeLabelOptions & { style?: React.CSSProperties; className?: string; reconnectable?: boolean | import("@xyflow/react").HandleType; focusable?: boolean; ariaRole?: React.AriaRole; domAttributes?: Omit<React.SVGAttributes<SVGGElement>, 'id' | 'style' | 'className' | 'role' | 'aria-label' | 'dangerouslySetInnerHTML'>; }
type CodeGraphFlowNode = { id: string; position: import("@xyflow/react").XYPosition; data: CodeGraphFlowData; sourcePosition?: Position; targetPosition?: Position; hidden?: boolean; selected?: boolean; dragging?: boolean; draggable?: boolean; selectable?: boolean; connectable?: boolean; deletable?: boolean; dragHandle?: string; width?: number; height?: number; initialWidth?: number; initialHeight?: number; parentId?: string; zIndex?: number; extent?: 'parent' | import("@xyflow/react").CoordinateExtent | null; expandParent?: boolean; ariaLabel?: string; origin?: import("@xyflow/react").NodeOrigin; handles?: import("@xyflow/react").NodeHandle[]; measured?: { width?: number; height?: number; }; } & { type: 'code' | 'group'; } & { style?: React.CSSProperties; className?: string; resizing?: boolean; focusable?: boolean; ariaRole?: React.AriaRole; domAttributes?: Omit<React.HTMLAttributes<HTMLDivElement>, 'id' | 'style' | 'className' | 'draggable' | 'role' | 'aria-label' | 'defaultValue' | 'dangerouslySetInnerHTML' | keyof React.DOMAttributes<HTMLDivElement>>; }
type CodeGraphHighlight = {}
CodeGraphHighlight.own: boolean
CodeGraphHighlight.inside: number
type CodeGraphKind = {}
CodeGraphKind.label?: string | undefined
CodeGraphKind.icon?: LucideIcon | undefined
CodeGraphKind.shape?: 'frame' | 'box' | 'pill' | undefined
type CodeGraphKinds = { readonly [x: string]: CodeGraphKind | undefined; }
type CodeGraphNodeData = {}
CodeGraphNodeData.visible: VisibleNode
CodeGraphNodeData.tabStop: boolean
CodeGraphNodeData.kindLabel: string
CodeGraphNodeData.icon: LucideIcon
CodeGraphNodeData.shape: 'frame' | 'box' | 'pill'
CodeGraphNodeData.status?: CodeGraphStatus | undefined
CodeGraphNodeData.tone?: CodeGraphTone | undefined
CodeGraphNodeData.name: string
CodeGraphNodeData.selected: boolean
CodeGraphNodeData.dimmed: boolean
CodeGraphNodeData.onPath: boolean
CodeGraphNodeData.highlight?: CodeGraphHighlight | undefined
type CodeGraphNodeLook = {}
CodeGraphNodeLook.kindLabel: string
CodeGraphNodeLook.icon: LucideIcon
CodeGraphNodeLook.shape: 'frame' | 'box' | 'pill'
CodeGraphNodeLook.status?: CodeGraphStatus | undefined
CodeGraphNodeLook.tone?: CodeGraphTone | undefined
CodeGraphNodeLook.name: string
CodeGraphNodeLook.selected: boolean
CodeGraphNodeLook.dimmed: boolean
CodeGraphNodeLook.onPath: boolean
CodeGraphNodeLook.highlight?: CodeGraphHighlight | undefined
type CodeGraphStatus = {}
CodeGraphStatus.label: string
CodeGraphStatus.tone: CodeGraphTone
type CodeGraphStatuses = { readonly [x: string]: CodeGraphStatus | undefined; }
type CodeGraphTone = 'neutral' | 'success' | 'info' | 'warning' | 'danger'
const DEFAULT_CODE_GRAPH_KINDS: {}
DEFAULT_CODE_GRAPH_KINDS.app: {}
DEFAULT_CODE_GRAPH_KINDS.app.icon: LucideIcon
DEFAULT_CODE_GRAPH_KINDS.app.shape: 'frame'
DEFAULT_CODE_GRAPH_KINDS.domain: {}
DEFAULT_CODE_GRAPH_KINDS.domain.icon: LucideIcon
DEFAULT_CODE_GRAPH_KINDS.domain.shape: 'frame'
DEFAULT_CODE_GRAPH_KINDS.module: {}
DEFAULT_CODE_GRAPH_KINDS.module.icon: LucideIcon
DEFAULT_CODE_GRAPH_KINDS.module.shape: 'frame'
DEFAULT_CODE_GRAPH_KINDS.route: {}
DEFAULT_CODE_GRAPH_KINDS.route.icon: LucideIcon
DEFAULT_CODE_GRAPH_KINDS.job: {}
DEFAULT_CODE_GRAPH_KINDS.job.icon: LucideIcon
DEFAULT_CODE_GRAPH_KINDS.entity: {}
DEFAULT_CODE_GRAPH_KINDS.entity.icon: LucideIcon
DEFAULT_CODE_GRAPH_KINDS.model: {}
DEFAULT_CODE_GRAPH_KINDS.model.icon: LucideIcon
DEFAULT_CODE_GRAPH_KINDS.table: {}
DEFAULT_CODE_GRAPH_KINDS.table.icon: LucideIcon
DEFAULT_CODE_GRAPH_KINDS.column: {}
DEFAULT_CODE_GRAPH_KINDS.column.icon: LucideIcon
DEFAULT_CODE_GRAPH_KINDS.store: {}
DEFAULT_CODE_GRAPH_KINDS.store.icon: LucideIcon
DEFAULT_CODE_GRAPH_KINDS.store.shape: 'pill'
DEFAULT_CODE_GRAPH_KINDS.external: {}
DEFAULT_CODE_GRAPH_KINDS.external.icon: LucideIcon
DEFAULT_CODE_GRAPH_KINDS.external.shape: 'pill'
DEFAULT_CODE_GRAPH_KINDS.file: {}
DEFAULT_CODE_GRAPH_KINDS.file.icon: LucideIcon
DEFAULT_CODE_GRAPH_KINDS.function: {}
DEFAULT_CODE_GRAPH_KINDS.function.icon: LucideIcon
function DefaultKindIcon
DefaultKindIcon.*: lucide-react | react
const EDGE_TYPES: {}
EDGE_TYPES.merged: ({ id, sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, data, markerEnd, }: EdgeProps<CodeGraphFlowEdge>) => React.JSX.Element
function ExpandIcon
ExpandIcon.open: boolean
ExpandIcon.className?: string | undefined
const NODE_TYPES: {}
NODE_TYPES.code: ({ data: flow }: NodeProps<CodeGraphFlowNode>) => React.JSX.Element
NODE_TYPES.group: ({ data: flow }: NodeProps<CodeGraphFlowNode>) => React.JSX.Element
function strokeFor(count: number) => number
const TONE_NODE: Record<CodeGraphTone, string>
const TONE_TEXT: Record<CodeGraphTone, string>
function worstTone(tones: Iterable<CodeGraphTone>) => CodeGraphTone | undefined
```

## src/components/ui/code-graph-model.ts

```ts
function ancestorsOf(index: GraphIndex, key: string) => string[]
type CodeGraphEdge = {}
CodeGraphEdge.from: string
CodeGraphEdge.to: string
CodeGraphEdge.kind: string
CodeGraphEdge.count?: number | undefined
type CodeGraphFilters = {}
CodeGraphFilters.hiddenKinds?: readonly string[] | undefined
type CodeGraphNode = {}
CodeGraphNode.key: string
CodeGraphNode.label: string
CodeGraphNode.kind: string
CodeGraphNode.parent?: string | undefined
CodeGraphNode.status?: string | undefined
CodeGraphNode.badge?: string | undefined
CodeGraphNode.description?: string | undefined
type GraphIndex = {}
GraphIndex.byKey: ReadonlyMap<string, CodeGraphNode>
GraphIndex.children: ReadonlyMap<string, readonly string[]>
GraphIndex.roots: readonly string[]
function indexGraph(nodes: readonly CodeGraphNode[]) => GraphIndex
type JoinedKeys = {}
JoinedKeys.paths: string[][]
JoinedKeys.sets: number
function joinKeys(edges: readonly CodeGraphEdge[], keys: readonly string[]) => JoinedKeys
function mergeEdges(edges: readonly CodeGraphEdge[], shownAs: ReadonlyMap<string, string>, nodes: readonly VisibleNode[]) => VisibleEdge[]
function neighboursOf(graph: VisibleGraph, key: string) => Set<string>
function pathAsShown(keys: readonly string[], shownAs: ReadonlyMap<string, string>) => string[]
function pathEdgeIds(path: readonly string[], graph: VisibleGraph) => Set<string>
function pathsEdgeIds(paths: readonly (readonly string[])[], graph: VisibleGraph) => Set<string>
function shortestPath(edges: readonly CodeGraphEdge[], from: string, to: string) => { keys: string[]; directed: boolean; } | null
type VisibleEdge = {}
VisibleEdge.id: string
VisibleEdge.from: string
VisibleEdge.to: string
VisibleEdge.count: number
VisibleEdge.kinds: readonly string[]
type VisibleGraph = {}
VisibleGraph.nodes: readonly VisibleNode[]
VisibleGraph.edges: readonly VisibleEdge[]
VisibleGraph.shownAs: ReadonlyMap<string, string>
function visibleGraph(index: GraphIndex, edges: readonly CodeGraphEdge[], expanded: ReadonlySet<string>, filters?: CodeGraphFilters) => VisibleGraph
type VisibleNode = {}
VisibleNode.key: string
VisibleNode.node: CodeGraphNode
VisibleNode.parent: string | undefined
VisibleNode.depth: number
VisibleNode.group: boolean
VisibleNode.expanded: boolean
VisibleNode.hidden: number
```

## src/components/ui/code-graph-layout.ts

```ts
function bounds(list: readonly Box[]) => Box
type Box = {}
Box.x: number
Box.y: number
Box.width: number
Box.height: number
type CodeGraphLayoutRequest = {}
CodeGraphLayoutRequest.id: number
CodeGraphLayoutRequest.graph: LayoutGraph
CodeGraphLayoutRequest.previous?: Readonly<Partial<Record<string, CodeGraphPoint>>> | undefined
type CodeGraphLayoutResponse = { id: number; boxes: Record<string, Box>; error?: undefined; } | { id: number; error: string; boxes?: undefined; }
type CodeGraphPoint = {}
CodeGraphPoint.x: number
CodeGraphPoint.y: number
type CodeGraphPositions = { readonly [x: string]: CodeGraphPoint | undefined; }
type ElkEngine = {}
ElkEngine.layout: (graph: ElkNode) => Promise<ElkNode>
function fallbackLayout(graph: LayoutGraph) => Map<string, Box>
const GROUP_PADDING: {}
GROUP_PADDING.top: number
GROUP_PADDING.left: number
GROUP_PADDING.bottom: number
GROUP_PADDING.right: number
const LAYOUT_TOLERANCE: 24
type LayoutGraph = { nodes: readonly VisibleNode[]; edges: readonly import("@/components/ui/code-graph-model").VisibleEdge[]; }
function layoutWithElk(elk: ElkEngine, { graph, previous }: Pick<CodeGraphLayoutRequest, 'graph' | 'previous'>) => Promise<Record<string, Box>>
function nextInDirection(boxes: ReadonlyMap<string, Box>, from: string, direction: Direction, among?: Iterable<string>) => string | undefined
const NODE_HEIGHT: 60
const NODE_WIDTH: 216
function positionsOf(boxes: ReadonlyMap<string, Box>) => Record<string, CodeGraphPoint>
function readElkLayout(root: ElkNode) => Map<string, Box>
function stabiliseLayout(graph: LayoutGraph, fresh: ReadonlyMap<string, Box>, previous: CodeGraphPositions | undefined) => Map<string, Box>
function toElkGraph(graph: LayoutGraph, previous?: CodeGraphPositions) => ElkNode
```

## src/components/ui/code-graph-engine.ts

```ts
function createLayoutEngine() => LayoutEngine
type LayoutEngine = {}
LayoutEngine.layout: (graph: LayoutGraph, previous: CodeGraphPositions | undefined) => Promise<Map<string, Box>>
LayoutEngine.dispose: () => void
function useCodeGraphLayout<G extends LayoutGraph>(graph: G, previous: CodeGraphPositions | undefined, onLayout: ((positions: CodeGraphPositions) => void) | undefined) => { layout: { status: 'ready'; graph: G; boxes: ReadonlyMap<string, Box>; } | null; busy: boolean; }
```

## src/components/ui/code-graph-focus.ts

```ts
function graphKeyHandlers({ graph, boxes, order, tabStop, focusNode, onOpen, onEscape, onExpand, }: { graph: VisibleGraph; boxes: ReadonlyMap<string, Box>; order: readonly string[]; tabStop: string | undefined; focusNode: (key: string) => void; onOpen: (key: string) => void; onEscape: () => void; onExpand: (key: string, open: boolean) => void; }) => { onKeyDown: (event: React.KeyboardEvent, key: string) => void; onCanvasKeyDown: (event: React.KeyboardEvent) => void; }
function useNodeFocus({ canvas, boxes, tabStop, onLost, }: { canvas: React.RefObject<HTMLDivElement | null>; boxes: ReadonlyMap<string, Box>; tabStop: string | undefined; onLost: () => void; }) => { focusNode: (key: string) => void; focusInPlace: (key: string) => void; movePending: (instead: (key: string) => string) => void; register: (key: string, element: HTMLButtonElement | null) => void; stopDrawn: boolean; onCanvasFocus: (event: React.FocusEvent) => void; onCanvasBlur: (event: React.FocusEvent) => void; }
function useTabStop({ canvas, boxes, order, preferred, }: { canvas: React.RefObject<HTMLDivElement | null>; boxes: ReadonlyMap<string, Box>; order: readonly string[]; preferred: string | undefined; }) => { tabStop: string | undefined; onNodeFocus: (key: string) => void; onNodeLost: () => void; onFramed: (keys: readonly string[]) => void; }
```

## src/components/ui/code-graph-frame.ts

```ts
type CodeGraphFrame = {}
CodeGraphFrame.keys: readonly string[]
CodeGraphFrame.id?: string | number | undefined
const FIT_PADDING: 0.25
type FocusRequest = {}
FocusRequest.key: string
FocusRequest.id: number
FocusRequest.still: boolean
function shownKeys(keys: readonly string[] | null | undefined, graph: VisibleGraph, boxes: ReadonlyMap<string, Box>) => string[]
function useFitBoxes(boxes: ReadonlyMap<string, Box>) => (keys: readonly string[], jump: boolean) => void
function useFrame({ frame, keys, settled, large, boxes, onFramed, }: { frame: CodeGraphFrame | null; keys: readonly string[]; settled: boolean; large: boolean; boxes: ReadonlyMap<string, Box>; onFramed: () => void; }) => void
function useViewRequests(prop: CodeGraphFrame | null | undefined, graph: VisibleGraph) => { requests: ViewRequests; setFitTo: (fitTo: readonly string[] | null) => void; requestFocus: (key: string) => void; }
type ViewRequests = {}
ViewRequests.frame: CodeGraphFrame | null
ViewRequests.fitTo: readonly string[] | null
ViewRequests.focusRequest: FocusRequest | null
ViewRequests.onFocusMoved: (id: number) => void
```
