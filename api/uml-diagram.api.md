# @coreloom/uml-diagram

Stability: experimental. Written by `pnpm api:report` from the code; don't edit it by hand.

## src/components/ui/uml-diagram.tsx

```ts
type DiagramContextAction = {}
DiagramContextAction.label: string
DiagramContextAction.icon?: React.ReactNode
DiagramContextAction.destructive?: boolean | undefined
DiagramContextAction.disabled?: boolean | undefined
DiagramContextAction.onSelect: () => void
const UML_MODEL_DRAG_TYPE: 'application/x-coreloom-model-element'
type UmlAnnotation = {}
UmlAnnotation.element: string
UmlAnnotation.status: UmlAnnotationStatus
UmlAnnotation.count?: number | undefined
UmlAnnotation.label?: string | undefined
type UmlAnnotationStatus = 'error' | 'warning' | 'ok' | 'unknown'
type UmlContextActions = (target: UmlContextTarget) => readonly DiagramContextAction[]
type UmlContextPart = { type: 'element'; id: string; label: string; } | { type: 'relation'; index: number; label: string; } | { type: 'member'; element: string; index: number; label: string; } | { type: 'step'; id: string; label: string; }
type UmlContextTarget = UmlContextPart | { type: 'selection'; selection: UmlSelection; targets: readonly UmlContextPart[]; label: string; }
type UmlDeltaChange = 'added' | 'removed' | 'changed' | 'moved' | 'rewired'
type UmlDeltaMark = { element: string; change: UmlDeltaChange; } | { relation: number; change: UmlDeltaChange; }
function UmlDiagram
UmlDiagram.diagram: UmlSpec
UmlDiagram.editable?: boolean | undefined
UmlDiagram.onLayoutChange?: ((layout: UmlLayout) => void) | undefined
UmlDiagram.height?: string | number | undefined
UmlDiagram.controls?: boolean | undefined
UmlDiagram.preview?: boolean | undefined
UmlDiagram.label?: string | undefined
UmlDiagram.selection?: UmlSelection | undefined
UmlDiagram.onSelectionChange?: ((selection: UmlSelection) => void) | undefined
UmlDiagram.highlighted?: readonly string[] | undefined
UmlDiagram.onConnect?: ((from: string, to: string) => void) | undefined
UmlDiagram.onDelete?: ((selection: UmlSelection) => void) | undefined
UmlDiagram.onRename?: ((id: string, name: string) => void) | undefined
UmlDiagram.onElementDrop?: ((type: string, position: UmlPoint) => void) | undefined
UmlDiagram.annotations?: readonly UmlAnnotation[] | undefined
UmlDiagram.onAnnotationSelect?: ((element: string) => void) | undefined
UmlDiagram.delta?: readonly UmlDeltaMark[] | undefined
UmlDiagram.contextActions?: UmlContextActions | undefined
UmlDiagram.onDuplicate?: ((selection: UmlSelection) => void) | undefined
UmlDiagram.onMemberDelete?: ((element: string, index: number) => void) | undefined
UmlDiagram.linked?: readonly string[] | undefined
UmlDiagram.onSheetOpen?: ((id: string) => void) | undefined
UmlDiagram.onRemoveFromView?: ((id: string) => void) | undefined
UmlDiagram.onElementOpen?: ((id: string) => void) | undefined
UmlDiagram.onModelElementDrop?: ((id: string, position: UmlPoint, origin: (frame: string) => UmlPoint | null) => void) | undefined
UmlDiagram.ref?: React.Ref<UmlDiagramHandle> | undefined
UmlDiagram.className?: string | undefined
type UmlDiagramHandle = {}
UmlDiagramHandle.toImage: (format: UmlImageFormat, options?: UmlImageOptions) => Promise<string>
type UmlDiagramProps = {}
UmlDiagramProps.diagram: UmlSpec
UmlDiagramProps.editable?: boolean | undefined
UmlDiagramProps.onLayoutChange?: ((layout: UmlLayout) => void) | undefined
UmlDiagramProps.height?: string | number | undefined
UmlDiagramProps.controls?: boolean | undefined
UmlDiagramProps.preview?: boolean | undefined
UmlDiagramProps.label?: string | undefined
UmlDiagramProps.selection?: UmlSelection | undefined
UmlDiagramProps.onSelectionChange?: ((selection: UmlSelection) => void) | undefined
UmlDiagramProps.highlighted?: readonly string[] | undefined
UmlDiagramProps.onConnect?: ((from: string, to: string) => void) | undefined
UmlDiagramProps.onDelete?: ((selection: UmlSelection) => void) | undefined
UmlDiagramProps.onRename?: ((id: string, name: string) => void) | undefined
UmlDiagramProps.onElementDrop?: ((type: string, position: UmlPoint) => void) | undefined
UmlDiagramProps.annotations?: readonly UmlAnnotation[] | undefined
UmlDiagramProps.onAnnotationSelect?: ((element: string) => void) | undefined
UmlDiagramProps.delta?: readonly UmlDeltaMark[] | undefined
UmlDiagramProps.contextActions?: UmlContextActions | undefined
UmlDiagramProps.onDuplicate?: ((selection: UmlSelection) => void) | undefined
UmlDiagramProps.onMemberDelete?: ((element: string, index: number) => void) | undefined
UmlDiagramProps.linked?: readonly string[] | undefined
UmlDiagramProps.onSheetOpen?: ((id: string) => void) | undefined
UmlDiagramProps.onRemoveFromView?: ((id: string) => void) | undefined
UmlDiagramProps.onElementOpen?: ((id: string) => void) | undefined
UmlDiagramProps.onModelElementDrop?: ((id: string, position: UmlPoint, origin: (frame: string) => UmlPoint | null) => void) | undefined
UmlDiagramProps.ref?: React.Ref<UmlDiagramHandle> | undefined
UmlDiagramProps.className?: string | undefined
```

## src/components/ui/uml-diagram-context.tsx

```ts
function canvasMenu(input: DrawingMenuInput & { graph: DiagramGraph | null; rename: { start: (id: string) => void; }; }) => { enabled: boolean; resolve: (element: Element) => UmlContextTarget | null; lists: (target: UmlContextTarget) => { own: DiagramContextAction[]; app: readonly DiagramContextAction[]; }; onOpen: (target: UmlContextTarget) => void; }
type DiagramContextAction = {}
DiagramContextAction.label: string
DiagramContextAction.icon?: React.ReactNode
DiagramContextAction.destructive?: boolean | undefined
DiagramContextAction.disabled?: boolean | undefined
DiagramContextAction.onSelect: () => void
type DiagramContextLists = {}
DiagramContextLists.own: readonly DiagramContextAction[]
DiagramContextLists.app: readonly DiagramContextAction[]
function DiagramContextMenu
DiagramContextMenu.enabled: boolean
DiagramContextMenu.resolve: (element: Element) => T | null
DiagramContextMenu.lists: (target: T) => DiagramContextLists
DiagramContextMenu.onOpen?: ((target: T) => void) | undefined
DiagramContextMenu.children: React.ReactElement<unknown, string | React.JSXElementConstructor<any>>
function drawingActions(diagram: UmlSpec, target: UmlContextTarget, edits: DrawingEdits, t: Messages['diagramTools']) => DiagramContextAction[]
type DrawingEdits = {}
DrawingEdits.rename?: ((id: string) => void) | undefined
DrawingEdits.onDuplicate?: ((selection: UmlSelection) => void) | undefined
DrawingEdits.onDelete?: ((selection: UmlSelection) => void) | undefined
DrawingEdits.onMemberDelete?: ((element: string, index: number) => void) | undefined
function sequenceMenu(input: DrawingMenuInput & { diagram: SequenceDiagram; }) => { enabled: boolean; resolve: (element: Element) => UmlContextTarget | null; lists: (target: UmlContextTarget) => { own: DiagramContextAction[]; app: readonly DiagramContextAction[]; }; onOpen: (target: UmlContextTarget) => void; }
type UmlContextActions = (target: UmlContextTarget) => readonly DiagramContextAction[]
type UmlContextPart = { type: 'element'; id: string; label: string; } | { type: 'relation'; index: number; label: string; } | { type: 'member'; element: string; index: number; label: string; } | { type: 'step'; id: string; label: string; }
type UmlContextTarget = UmlContextPart | { type: 'selection'; selection: UmlSelection; targets: readonly UmlContextPart[]; label: string; }
```

## src/components/ui/uml-diagram-labels.ts

```ts
function elementLabel(node: DiagramNode, role: string) => string
type GraphHit = {}
GraphHit.edge?: string | undefined
GraphHit.node?: string | undefined
GraphHit.member?: number | undefined
function graphTarget(graph: DiagramGraph, hit: GraphHit, role: (node: DiagramNode) => string) => UmlContextPart | null
function memberLabel(node: DiagramNode, row: DiagramRow, role: string) => string
function relationLabel(edge: DiagramEdge, name: (id: string) => string) => string
function sequenceTarget(diagram: SequenceDiagram, id: string) => UmlContextPart | null
function stepLabel(step: SequenceStep, name: (id: string) => string) => string
type UmlContextPart = { type: 'element'; id: string; label: string; } | { type: 'relation'; index: number; label: string; } | { type: 'member'; element: string; index: number; label: string; } | { type: 'step'; id: string; label: string; }
type UmlContextTarget = UmlContextPart | { type: 'selection'; selection: UmlSelection; targets: readonly UmlContextPart[]; label: string; }
```

## src/components/ui/uml-diagram-parts.tsx

```ts
function BoxShape
BoxShape.node: DiagramNode
type DiagramFlowEdge = import(".pnpm/@xyflow+system@0.0.83/node_modules/@xyflow/system").EdgeBase<{ edge: DiagramEdge; markers: string; route?: Route; delta?: UmlDeltaChange | undefined; }, 'uml'> & import("@xyflow/react").EdgeLabelOptions & { style?: React.CSSProperties; className?: string; reconnectable?: boolean | import("@xyflow/react").HandleType; focusable?: boolean; ariaRole?: React.AriaRole; domAttributes?: Omit<React.SVGAttributes<SVGGElement>, 'id' | 'style' | 'className' | 'role' | 'aria-label' | 'dangerouslySetInnerHTML'>; }
type DiagramFlowNode = BoxNodeType | PseudoNodeType | FrameNodeType | Node<NodeData, 'actor'> | Node<NodeData, 'ellipse'> | Node<NodeData, 'decision'> | Node<NodeData, 'lollipop'> | Node<NodeData, 'port'> | Node<NodeData, 'folder'>
function DiagramMarkers
DiagramMarkers.prefix: string
const EDGE_TYPES: {}
EDGE_TYPES.uml: ({ source, target, data, selected }: EdgeProps<DiagramFlowEdge>) => React.JSX.Element | null
function edgeText(edge: DiagramEdge) => string
function eyebrow(node: DiagramNode, t: DiagramText) => string | null
const FOLDER_TAB: 23
const NODE_TYPES: {}
NODE_TYPES.box: (props: NodeProps<BoxNodeType>) => React.JSX.Element
NODE_TYPES.pseudo: (props: NodeProps<PseudoNodeType>) => React.JSX.Element
NODE_TYPES.frame: (props: NodeProps<FrameNodeType>) => React.JSX.Element
NODE_TYPES.actor: (props: NodeProps<{ id: string; position: import("@xyflow/react").XYPosition; data: NodeData; sourcePosition?: import("@xyflow/react").Position; targetPosition?: import("@xyflow/react").Position; hidden?: boolean; selected?: boolean; dragging?: boolean; draggable?: boolean; selectable?: boolean; connectable?: boolean; deletable?: boolean; dragHandle?: string; width?: number; height?: number; initialWidth?: number; initialHeight?: number; parentId?: string; zIndex?: number; extent?: 'parent' | import("@xyflow/react").CoordinateExtent | null; expandParent?: boolean; ariaLabel?: string; origin?: import("@xyflow/react").NodeOrigin; handles?: import("@xyflow/react").NodeHandle[]; measured?: { width?: number; height?: number; }; } & { type: 'actor'; } & { style?: React.CSSProperties; className?: string; resizing?: boolean; focusable?: boolean; ariaRole?: React.AriaRole; domAttributes?: Omit<React.HTMLAttributes<HTMLDivElement>, 'id' | 'style' | 'className' | 'draggable' | 'role' | 'aria-label' | 'defaultValue' | 'dangerouslySetInnerHTML' | keyof React.DOMAttributes<HTMLDivElement>>; }>) => React.JSX.Element
NODE_TYPES.ellipse: (props: NodeProps<{ id: string; position: import("@xyflow/react").XYPosition; data: NodeData; sourcePosition?: import("@xyflow/react").Position; targetPosition?: import("@xyflow/react").Position; hidden?: boolean; selected?: boolean; dragging?: boolean; draggable?: boolean; selectable?: boolean; connectable?: boolean; deletable?: boolean; dragHandle?: string; width?: number; height?: number; initialWidth?: number; initialHeight?: number; parentId?: string; zIndex?: number; extent?: 'parent' | import("@xyflow/react").CoordinateExtent | null; expandParent?: boolean; ariaLabel?: string; origin?: import("@xyflow/react").NodeOrigin; handles?: import("@xyflow/react").NodeHandle[]; measured?: { width?: number; height?: number; }; } & { type: 'ellipse'; } & { style?: React.CSSProperties; className?: string; resizing?: boolean; focusable?: boolean; ariaRole?: React.AriaRole; domAttributes?: Omit<React.HTMLAttributes<HTMLDivElement>, 'id' | 'style' | 'className' | 'draggable' | 'role' | 'aria-label' | 'defaultValue' | 'dangerouslySetInnerHTML' | keyof React.DOMAttributes<HTMLDivElement>>; }>) => React.JSX.Element
NODE_TYPES.decision: (props: NodeProps<{ id: string; position: import("@xyflow/react").XYPosition; data: NodeData; sourcePosition?: import("@xyflow/react").Position; targetPosition?: import("@xyflow/react").Position; hidden?: boolean; selected?: boolean; dragging?: boolean; draggable?: boolean; selectable?: boolean; connectable?: boolean; deletable?: boolean; dragHandle?: string; width?: number; height?: number; initialWidth?: number; initialHeight?: number; parentId?: string; zIndex?: number; extent?: 'parent' | import("@xyflow/react").CoordinateExtent | null; expandParent?: boolean; ariaLabel?: string; origin?: import("@xyflow/react").NodeOrigin; handles?: import("@xyflow/react").NodeHandle[]; measured?: { width?: number; height?: number; }; } & { type: 'decision'; } & { style?: React.CSSProperties; className?: string; resizing?: boolean; focusable?: boolean; ariaRole?: React.AriaRole; domAttributes?: Omit<React.HTMLAttributes<HTMLDivElement>, 'id' | 'style' | 'className' | 'draggable' | 'role' | 'aria-label' | 'defaultValue' | 'dangerouslySetInnerHTML' | keyof React.DOMAttributes<HTMLDivElement>>; }>) => React.JSX.Element
NODE_TYPES.lollipop: (props: NodeProps<{ id: string; position: import("@xyflow/react").XYPosition; data: NodeData; sourcePosition?: import("@xyflow/react").Position; targetPosition?: import("@xyflow/react").Position; hidden?: boolean; selected?: boolean; dragging?: boolean; draggable?: boolean; selectable?: boolean; connectable?: boolean; deletable?: boolean; dragHandle?: string; width?: number; height?: number; initialWidth?: number; initialHeight?: number; parentId?: string; zIndex?: number; extent?: 'parent' | import("@xyflow/react").CoordinateExtent | null; expandParent?: boolean; ariaLabel?: string; origin?: import("@xyflow/react").NodeOrigin; handles?: import("@xyflow/react").NodeHandle[]; measured?: { width?: number; height?: number; }; } & { type: 'lollipop'; } & { style?: React.CSSProperties; className?: string; resizing?: boolean; focusable?: boolean; ariaRole?: React.AriaRole; domAttributes?: Omit<React.HTMLAttributes<HTMLDivElement>, 'id' | 'style' | 'className' | 'draggable' | 'role' | 'aria-label' | 'defaultValue' | 'dangerouslySetInnerHTML' | keyof React.DOMAttributes<HTMLDivElement>>; }>) => React.JSX.Element
NODE_TYPES.port: (props: NodeProps<{ id: string; position: import("@xyflow/react").XYPosition; data: NodeData; sourcePosition?: import("@xyflow/react").Position; targetPosition?: import("@xyflow/react").Position; hidden?: boolean; selected?: boolean; dragging?: boolean; draggable?: boolean; selectable?: boolean; connectable?: boolean; deletable?: boolean; dragHandle?: string; width?: number; height?: number; initialWidth?: number; initialHeight?: number; parentId?: string; zIndex?: number; extent?: 'parent' | import("@xyflow/react").CoordinateExtent | null; expandParent?: boolean; ariaLabel?: string; origin?: import("@xyflow/react").NodeOrigin; handles?: import("@xyflow/react").NodeHandle[]; measured?: { width?: number; height?: number; }; } & { type: 'port'; } & { style?: React.CSSProperties; className?: string; resizing?: boolean; focusable?: boolean; ariaRole?: React.AriaRole; domAttributes?: Omit<React.HTMLAttributes<HTMLDivElement>, 'id' | 'style' | 'className' | 'draggable' | 'role' | 'aria-label' | 'defaultValue' | 'dangerouslySetInnerHTML' | keyof React.DOMAttributes<HTMLDivElement>>; }>) => React.JSX.Element
NODE_TYPES.folder: (props: NodeProps<{ id: string; position: import("@xyflow/react").XYPosition; data: NodeData; sourcePosition?: import("@xyflow/react").Position; targetPosition?: import("@xyflow/react").Position; hidden?: boolean; selected?: boolean; dragging?: boolean; draggable?: boolean; selectable?: boolean; connectable?: boolean; deletable?: boolean; dragHandle?: string; width?: number; height?: number; initialWidth?: number; initialHeight?: number; parentId?: string; zIndex?: number; extent?: 'parent' | import("@xyflow/react").CoordinateExtent | null; expandParent?: boolean; ariaLabel?: string; origin?: import("@xyflow/react").NodeOrigin; handles?: import("@xyflow/react").NodeHandle[]; measured?: { width?: number; height?: number; }; } & { type: 'folder'; } & { style?: React.CSSProperties; className?: string; resizing?: boolean; focusable?: boolean; ariaRole?: React.AriaRole; domAttributes?: Omit<React.HTMLAttributes<HTMLDivElement>, 'id' | 'style' | 'className' | 'draggable' | 'role' | 'aria-label' | 'defaultValue' | 'dangerouslySetInnerHTML' | keyof React.DOMAttributes<HTMLDivElement>>; }>) => React.JSX.Element
function nodeLabel(node: DiagramNode, t: DiagramText) => string
```

## src/components/ui/uml-diagram-nodes.tsx

```ts
function ActorNode
ActorNode.*: @xyflow/system
function DecisionNode
DecisionNode.*: @xyflow/system
function EllipseNode
EllipseNode.*: @xyflow/system
function Ends
Ends.connectable?: boolean | undefined
function FolderNode
FolderNode.*: @xyflow/system
function LollipopNode
LollipopNode.*: @xyflow/system
function PortNode
PortNode.*: @xyflow/system
```

## src/components/ui/uml-diagram-markers.tsx

```ts
function DiagramMarkers
DiagramMarkers.prefix: string
function SequenceMarkers
SequenceMarkers.prefix: string
```

## src/components/ui/uml-diagram-flow.ts

```ts
function flowEdges(input: { graph: DiagramGraph; boxes: Map<string, LayoutBox>; markers: string; selected: ReadonlySet<number>; delta?: DeltaLayer; t: DiagramText; }) => DiagramFlowEdge[]
function flowNodes(input: { graph: DiagramGraph; boxes: Map<string, LayoutBox>; editable: boolean; connectable: boolean; selected: ReadonlySet<string>; highlighted?: readonly string[] | undefined; exporting?: boolean; layer?: AnnotationLayer; delta?: DeltaLayer; linked?: readonly string[] | undefined; t: DiagramText; }) => DiagramFlowNode[]
function movedLayout(changes: NodeChange<DiagramFlowNode>[], current: UmlLayout) => UmlLayout | null
function nextSelection(current: UmlSelection, changes: (NodeChange<DiagramFlowNode> | EdgeChange<DiagramFlowEdge>)[], kind: 'elements' | 'relations') => UmlSelection | null
```

## src/components/ui/uml-diagram-tools.tsx

```ts
function alignable(ids: readonly string[], boxes: Map<string, LayoutBox>, graph: DiagramGraph | null) => { width: number; height: number; x: number; y: number; id: string; }[]
function AlignBar
AlignBar.count: number
AlignBar.onAlign: (how: UmlAlignment) => void
function CanvasControls
CanvasControls.editable: boolean
CanvasControls.selecting: boolean
CanvasControls.onSelecting: (on: boolean) => void
CanvasControls.onArrange: () => void
CanvasControls.fullscreen: Fullscreen | null
function dropHandlers(onDrop: ((type: string, position: UmlPoint) => void) | undefined, toFlow: (p: UmlPoint) => UmlPoint, onModelDrop?: (id: string, position: UmlPoint) => void) => { onDragOver?: undefined; onDrop?: undefined; } | { onDragOver: (event: React.DragEvent) => void; onDrop: (event: React.DragEvent) => void; }
type Fullscreen = {}
Fullscreen.supported: boolean
Fullscreen.active: boolean
Fullscreen.toggle: () => void
function FullscreenButton
FullscreenButton.fullscreen: Fullscreen
FullscreenButton.className?: string | undefined
function RenameField
RenameField.target: RenameTarget
RenameField.label: string
RenameField.onDone: (value: string | null) => void
type RenameTarget = {}
RenameTarget.id: string
RenameTarget.value: string
RenameTarget.left: number
RenameTarget.top: number
RenameTarget.width: number
function useFitDiagram() => (padding?: number) => void
function useFitView(canvas: React.RefObject<HTMLElement | null>, ids: string, refit: boolean) => void
function useFullscreen(target: React.RefObject<HTMLElement | null>) => Fullscreen
function useRename(input: { canvas: React.RefObject<HTMLDivElement | null>; graph: DiagramGraph | null; onRename: ((id: string, name: string) => void) | undefined; diagram: UmlSpec; }) => { target: RenameTarget | null; start: (id: string) => void; done: (value: string | null) => void; onKeyDown: (event: React.KeyboardEvent) => void; }
function useViewAcrossFullscreen(fullscreen: Fullscreen | null) => void
```

## src/components/ui/uml-diagram-annotations.tsx

```ts
const ANNOTATION_RING: Record<UmlAnnotationStatus, string>
const ANNOTATION_STROKE: Record<UmlAnnotationStatus, string>
function AnnotationContext
AnnotationContext.*: react
type AnnotationLayer = {}
AnnotationLayer.marks: ReadonlyMap<string, UmlAnnotation>
AnnotationLayer.scope: AnnotationScope
AnnotationLayer.t: {}
AnnotationLayer.t.status: {}
AnnotationLayer.t.status.ok: string
AnnotationLayer.t.status.warning: string
AnnotationLayer.t.status.error: string
AnnotationLayer.t.status.unknown: string
AnnotationLayer.t.withCount: (what: string, count: number) => string
AnnotationLayer.t.show: (name: string, what: string) => string
AnnotationLayer.t.described: (label: string, what: string) => string
function annotationMap(annotations: readonly UmlAnnotation[] | undefined) => ReadonlyMap<string, UmlAnnotation>
function annotationText(annotation: UmlAnnotation, t: AnnotationText) => string
const BADGE_LOOK: 'h-6 min-w-6 gap-1 px-1.5 py-0 shadow-sm ring-2 ring-background'
const BADGE_SPOT: 'absolute z-10 rounded-pill bg-card'
function SequenceAnnotations
SequenceAnnotations.layout: SequenceLayout
SequenceAnnotations.annotations: ReadonlyMap<string, UmlAnnotation>
SequenceAnnotations.top?: number | undefined
function sequenceSpots(layout: SequenceLayout, top: number, blocks: BlockNames) => Map<string, { x: number; y: number; name: string; }>
type UmlAnnotation = {}
UmlAnnotation.element: string
UmlAnnotation.status: UmlAnnotationStatus
UmlAnnotation.count?: number | undefined
UmlAnnotation.label?: string | undefined
type UmlAnnotationStatus = 'error' | 'warning' | 'ok' | 'unknown'
function useAnnotationLayer({ annotations, onAnnotationSelect, exporting, preview, }: { annotations: readonly UmlAnnotation[] | undefined; onAnnotationSelect: ((element: string) => void) | undefined; exporting: boolean; preview: boolean; }) => AnnotationLayer
function useBadgeScale(origin: 'top right' | 'bottom right' | 'top left') => React.CSSProperties | undefined
function withAnnotation<P extends AnnotatedProps>(Shape: React.ComponentType<P>) => (props: P) => React.JSX.Element
```

## src/components/ui/uml-diagram-delta.tsx

```ts
function DeltaBadge
DeltaBadge.change: UmlDeltaChange
DeltaBadge.className?: string | undefined
DeltaBadge.style?: React.CSSProperties | undefined
type DeltaLayer = {}
DeltaLayer.t: {}
DeltaLayer.t.change: {}
DeltaLayer.t.change.added: string
DeltaLayer.t.change.removed: string
DeltaLayer.t.change.changed: string
DeltaLayer.t.change.moved: string
DeltaLayer.t.change.rewired: string
DeltaLayer.t.described: (label: string, change: string) => string
DeltaLayer.t.step: (change: string) => string
DeltaLayer.t.participants: string
DeltaLayer.t.participant: (name: string, change: string) => string
DeltaLayer.elements: ReadonlyMap<string, UmlDeltaChange>
DeltaLayer.relations: ReadonlyMap<number, UmlDeltaChange>
type DeltaMarks = {}
DeltaMarks.elements: ReadonlyMap<string, UmlDeltaChange>
DeltaMarks.relations: ReadonlyMap<number, UmlDeltaChange>
function deltaMarks(delta: readonly UmlDeltaMark[] | undefined) => DeltaMarks
function deltaStroke(change: UmlDeltaChange | undefined) => React.CSSProperties | undefined
function EdgeDeltaBadge
EdgeDeltaBadge.change: UmlDeltaChange
EdgeDeltaBadge.at: {}
EdgeDeltaBadge.at.x: number
EdgeDeltaBadge.at.y: number
EdgeDeltaBadge.label: number | null
function ParticipantChanges
ParticipantChanges.names: ReadonlyMap<string, string>
ParticipantChanges.marks: ReadonlyMap<string, UmlDeltaChange>
ParticipantChanges.t: {}
ParticipantChanges.t.change: {}
ParticipantChanges.t.change.added: string
ParticipantChanges.t.change.removed: string
ParticipantChanges.t.change.changed: string
ParticipantChanges.t.change.moved: string
ParticipantChanges.t.change.rewired: string
ParticipantChanges.t.described: (label: string, change: string) => string
ParticipantChanges.t.step: (change: string) => string
ParticipantChanges.t.participants: string
ParticipantChanges.t.participant: (name: string, change: string) => string
function SequenceDelta
SequenceDelta.layout: SequenceLayout
SequenceDelta.marks: ReadonlyMap<string, UmlDeltaChange>
SequenceDelta.top?: number | undefined
type UmlDeltaChange = 'added' | 'removed' | 'changed' | 'moved' | 'rewired'
type UmlDeltaMark = { element: string; change: UmlDeltaChange; } | { relation: number; change: UmlDeltaChange; }
function useDeltaLayer(delta: readonly UmlDeltaMark[] | undefined, exporting: boolean) => DeltaLayer
function withDelta<P extends ChangedProps>(Shape: React.ComponentType<P>) => (props: P) => React.JSX.Element
```

## src/components/ui/uml-diagram-model.tsx

```ts
function LinkedMark
LinkedMark.name: string
LinkedMark.id: string
LinkedMark.className?: string | undefined
LinkedMark.style?: React.CSSProperties | undefined
function MarksScope
MarksScope.annotations: AnnotationScope
MarksScope.model: ModelScope
MarksScope.children: React.ReactNode
function modelCanvas(input: { diagram: UmlSpec; preview: boolean; linked?: readonly string[] | undefined; onSheetOpen?: ((id: string) => void) | undefined; onElementOpen?: ((id: string) => void) | undefined; onModelElementDrop?: ((id: string, position: UmlPoint, origin: (frame: string) => UmlPoint | null) => void) | undefined; rename: (id: string) => void; renames: boolean; positionOf: (id: string) => UmlPoint | null; }) => { linked: readonly string[] | undefined; scope: { onSheetOpen: ((id: string) => void) | undefined; }; onNodeDoubleClick: (_: unknown, node: { id: string; }) => void; zoomOnDoubleClick: boolean; onDrop: ((id: string, position: UmlPoint) => void) | undefined; }
function ModelContext
ModelContext.*: react
type ModelScope = {}
ModelScope.onSheetOpen: ((id: string) => void) | undefined
function opensView(diagram: UmlSpec, id: string) => boolean
const UML_MODEL_DRAG_TYPE: 'application/x-coreloom-model-element'
function withLinked<P extends LinkedProps>(Shape: React.ComponentType<P>) => (props: P) => React.JSX.Element
```

## src/components/ui/sequence-diagram.tsx

```ts
function SequenceDiagramView
SequenceDiagramView.diagram: SequenceDiagram
SequenceDiagramView.maxHeight?: string | number | undefined
SequenceDiagramView.label?: string | undefined
SequenceDiagramView.selected?: readonly string[] | undefined
SequenceDiagramView.onSelect?: ((id: string | null, additive: boolean) => void) | undefined
SequenceDiagramView.annotations?: readonly UmlAnnotation[] | undefined
SequenceDiagramView.onAnnotationSelect?: ((element: string) => void) | undefined
SequenceDiagramView.delta?: readonly UmlDeltaMark[] | undefined
SequenceDiagramView.fit?: boolean | undefined
SequenceDiagramView.contextActions?: UmlContextActions | undefined
SequenceDiagramView.ref?: React.Ref<HTMLDivElement> | undefined
SequenceDiagramView.className?: string | undefined
type SequenceDiagramViewProps = {}
SequenceDiagramViewProps.diagram: SequenceDiagram
SequenceDiagramViewProps.maxHeight?: string | number | undefined
SequenceDiagramViewProps.label?: string | undefined
SequenceDiagramViewProps.selected?: readonly string[] | undefined
SequenceDiagramViewProps.onSelect?: ((id: string | null, additive: boolean) => void) | undefined
SequenceDiagramViewProps.annotations?: readonly UmlAnnotation[] | undefined
SequenceDiagramViewProps.onAnnotationSelect?: ((element: string) => void) | undefined
SequenceDiagramViewProps.delta?: readonly UmlDeltaMark[] | undefined
SequenceDiagramViewProps.fit?: boolean | undefined
SequenceDiagramViewProps.contextActions?: UmlContextActions | undefined
SequenceDiagramViewProps.ref?: React.Ref<HTMLDivElement> | undefined
SequenceDiagramViewProps.className?: string | undefined
```

## src/lib/uml-image.ts

```ts
function canvasImage(root: HTMLElement | null, { format, light }: { format: UmlImageFormat; light?: boolean; }) => Promise<string>
function elementImage(node: HTMLElement, format: UmlImageFormat, area: ImageArea) => Promise<string>
type ImageArea = {}
ImageArea.width: number
ImageArea.height: number
ImageArea.style?: Partial<CSSStyleDeclaration> | undefined
ImageArea.light?: boolean | undefined
function printImage(url: string, title: string) => Promise<void>
type UmlDownloadFormat = UmlImageFormat | 'pdf'
type UmlImageFormat = 'svg' | 'png'
```
