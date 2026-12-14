import type { Meta, StoryObj } from '@storybook/react-vite'
import * as React from 'react'

import { type UmlAnnotation, type UmlDeltaMark, UmlDiagram } from '@/components/ui/uml-diagram'
import { umlElementIds, type UmlLayout, type UmlSpec } from '@/lib/uml'
import { addRelation, deleteItems, type UmlSelection } from '@/lib/uml-edit'
import { renameElement } from '@/lib/uml-edit-fields'

import {
  activityText,
  c4BusyText,
  c4ContainerText,
  c4ContextText,
  classAfterText,
  classBeforeText,
  classText,
  componentText,
  deploymentText,
  erText,
  fromMermaid,
  fromPlantUml,
  packageText,
  regionsText,
  sequenceAfterText,
  sequenceBeforeText,
  sequenceText,
  stateAfterText,
  stateBeforeText,
  stateText,
  usecaseText,
} from './uml-data'
import { bankingViewText, linkedIn } from './uml-model-data'

const meta = {
  title: 'Components/Diagrams/UML diagram',
  component: UmlDiagram,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Software diagrams from Coreloom’s UML model: class, state, entity–relationship, C4, use case, activity, deployment, component and package diagrams on a canvas laid out automatically (zoom, fit, focus each element and relation from the keyboard), sequence diagrams as an SVG with the steps as a list for screen readers. Pass a `diagram` read with `parseMermaid` or `parsePlantUml`, or checked with `parseUmlJson`; with `editable`, elements can be dragged and `onLayoutChange` gets their positions to store in `layout`. `selection` / `onSelectionChange`, `onConnect` (drag from an element’s dot to another) and `onDelete` (Delete key) let an app edit the diagram with the functions in `@/lib/uml-edit`. The controls show it full screen (Escape leaves); `preview` draws a still thumbnail for galleries.',
      },
    },
  },
  args: { diagram: fromMermaid(classText), height: 520 },
  argTypes: {
    editable: { control: 'boolean' },
    controls: { control: 'boolean' },
    preview: { control: 'boolean' },
    height: { control: 'number' },
    diagram: { control: 'object' },
  },
} satisfies Meta<typeof UmlDiagram>
export default meta
type Story = StoryObj<typeof meta>

/** Classes with members, stereotypes, inheritance, composition, aggregation, multiplicities and a note. */
export const Class: Story = {}

/** Participants and an actor, numbered calls and replies, an activation, an alt block and a note. */
export const Sequence: Story = { args: { diagram: fromMermaid(sequenceText), height: 640 } }

/** A review workflow: start and end, a choice, a composite state and a note. */
export const State: Story = { args: { diagram: fromMermaid(stateText) } }

/** Tables with keys and types, related in crow's foot notation. */
export const EntityRelationship: Story = { args: { diagram: fromMermaid(erText) } }

/** C4 level 1: the system, the people who use it and the systems around it. */
export const C4Context: Story = { args: { diagram: fromMermaid(c4ContextText) } }

/** C4 level 2: the containers inside the system's boundary, with their technology. */
export const C4Container: Story = { args: { diagram: fromMermaid(c4ContainerText), height: 600 } }

/** Use cases (PlantUML): actors, the system's boundary, «include» and «extend». */
/** Lines go round the boxes, side by side where they share a corridor; labels cover no box. */
export const Busy: Story = { args: { diagram: fromMermaid(c4BusyText), height: 900 } }

export const UseCase: Story = { args: { diagram: fromPlantUml(usecaseText), height: 560 } }

/** An activity (a Mermaid flowchart): start, actions in partitions, a decision with guards, fork and join. */
export const Activity: Story = { args: { diagram: fromMermaid(activityText), height: 760 } }

/** Deployment (PlantUML): a cloud, nodes and an execution environment holding an artifact and a component, a device and a database. */
export const Deployment: Story = { args: { diagram: fromPlantUml(deploymentText), height: 560 } }

/** Component (PlantUML): a subsystem holding parts, with a port that delegates to one; an interface provided as a lollipop and required through a socket; an assembly connector; dependencies. */
export const Component: Story = { args: { diagram: fromPlantUml(componentText), height: 560 } }

/** Package (PlantUML): packages as folders holding classes, an interface and a nested package; «import», «merge» and a plain dependency. */
export const Package: Story = { args: { diagram: fromPlantUml(packageText), height: 640 } }

/** `direction LR`: the same classes laid out left to right. */
export const LeftToRight: Story = {
  args: { diagram: fromMermaid(classText.replace('classDiagram', 'classDiagram\n  direction LR')) },
}

/** `editable`: drag elements (or select one and use the arrow keys); "Arrange" lays them out again. */
export const Editable: Story = {
  render: function Render(args) {
    const [layout, setLayout] = React.useState<UmlLayout>({})
    const diagram = { ...fromMermaid(stateText), layout }
    if (diagram.kind === 'sequence') return <UmlDiagram {...args} diagram={diagram} />
    return (
      <UmlDiagram {...args} diagram={{ ...diagram, layout }} editable onLayoutChange={setLayout} />
    )
  },
}

/**
 * Drag the dot under a class onto another to connect them; select and press Delete to remove.
 * The app keeps the diagram and changes it with `addRelation` and `deleteItems`.
 */
export const Connecting: Story = {
  render: function Render(args) {
    const [diagram, setDiagram] = React.useState<UmlSpec>(() => fromMermaid(classText))
    const [selection, setSelection] = React.useState<UmlSelection>({ elements: [], relations: [] })
    return (
      <UmlDiagram
        {...args}
        diagram={diagram}
        editable
        selection={selection}
        onSelectionChange={setSelection}
        onConnect={(from, to) => {
          setDiagram((d) => addRelation(d, { type: 'association', from, to }))
        }}
        onDelete={(picked) => {
          setDiagram((d) => deleteItems(d, picked))
          setSelection({ elements: [], relations: [] })
        }}
      />
    )
  },
}

/**
 * Editing on the canvas: F2 or a double-click renames the selected class, "Select an area" (or
 * Shift-drag) picks several, and the bar at the bottom lines them up or spaces them evenly.
 */
export const EditingOnCanvas: Story = {
  render: function Render(args) {
    const [diagram, setDiagram] = React.useState<UmlSpec>(() => fromMermaid(classText))
    const [selection, setSelection] = React.useState<UmlSelection>({
      elements: ['Payment', 'CardPayment', 'BankTransfer'],
      relations: [],
    })
    return (
      <UmlDiagram
        {...args}
        diagram={diagram}
        editable
        selection={selection}
        onSelectionChange={setSelection}
        onLayoutChange={(layout) => {
          setDiagram((d) => (d.kind === 'sequence' ? d : { ...d, layout }))
        }}
        onRename={(id, name) => {
          const renamed = renameElement(diagram, id, name)
          setDiagram(renamed.diagram)
          setSelection({ elements: [renamed.id], relations: [] })
        }}
      />
    )
  },
}

/** A sequence diagram with a step selected: a click picks a participant, message, note or block. */
export const SequenceSelection: Story = {
  args: { height: 640 },
  render: function Render(args) {
    const [selection, setSelection] = React.useState<UmlSelection>({
      elements: ['step:1'],
      relations: [],
    })
    return (
      <UmlDiagram
        {...args}
        diagram={fromMermaid(sequenceText)}
        selection={selection}
        onSelectionChange={setSelection}
      />
    )
  },
}

/**
 * `preview`: still thumbnails fitted to their box, as in a gallery. Nothing inside takes focus or
 * moves; each one is a single image named by `label`.
 */
export const Preview: Story = {
  render: function Render() {
    const thumbnails: { label: string; diagram: UmlSpec }[] = [
      { label: 'Orders: classes', diagram: fromMermaid(classText) },
      { label: 'Checkout: sequence', diagram: fromMermaid(sequenceText) },
      { label: 'Review: states', diagram: fromMermaid(stateText) },
      { label: 'Shop: deployment', diagram: fromPlantUml(deploymentText) },
    ]
    return (
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {thumbnails.map(({ label, diagram }) => (
          <li key={label} className="grid gap-2">
            <UmlDiagram diagram={diagram} preview label={label} height={160} />
            <p className="text-[13px] text-fg-secondary">{label}</p>
          </li>
        ))}
      </ul>
    )
  },
}

/** Nothing to draw. */
export const Empty: Story = {
  args: { diagram: { kind: 'class', classes: [], relations: [] }, height: 240 },
}

export const French: Story = {
  args: { diagram: fromMermaid(c4ContainerText) },
  globals: { locale: 'fr' },
}

export const FrenchSequence: Story = {
  args: { diagram: fromMermaid(sequenceText), height: 640 },
  globals: { locale: 'fr' },
}

/** A thumbnail in French: its accessible name is the kind of diagram when there's no `label`. */
export const FrenchPreview: Story = {
  args: { diagram: fromMermaid(classText), preview: true, height: 200 },
  globals: { locale: 'fr' },
}

export const FrenchUseCase: Story = {
  args: { diagram: fromPlantUml(usecaseText), height: 560 },
  globals: { locale: 'fr' },
}

export const FrenchComponent: Story = {
  args: { diagram: fromPlantUml(componentText), height: 560 },
  globals: { locale: 'fr' },
}

/** Findings of a review against the code, as an app would pass them. */
const CLASS_FINDINGS: UmlAnnotation[] = [
  { element: 'Order', status: 'warning', count: 2, label: 'Differs from the code' },
  { element: 'Payment', status: 'ok' },
  { element: 'OrderRepository', status: 'error', label: 'Missing from the code' },
  { element: 'LineItem', status: 'unknown' },
]

/**
 * A composite state with concurrent regions (`--` in Mermaid and PlantUML): each region is laid
 * out on its own, with its own start, and a dashed line parts them.
 */
export const ConcurrentRegions: Story = { args: { diagram: fromMermaid(regionsText) } }

/**
 * `highlighted`: elements pointed out without being selected, here the active state of each
 * region while an app simulates the machine. The outline sits outside the selection ring.
 */
export const Highlighted: Story = {
  args: { diagram: fromMermaid(regionsText), highlighted: ['Playing', 'Muted'] },
}

/**
 * `annotations`: a status on some elements, drawn as a ring in its colour and a badge on the
 * corner. With `onAnnotationSelect`, each badge is a button that hands the element's id back.
 */
export const Annotated: Story = {
  render: function Render(args) {
    const [picked, setPicked] = React.useState<string | null>(null)
    return (
      <div className="grid gap-3">
        <UmlDiagram
          {...args}
          annotations={CLASS_FINDINGS}
          onAnnotationSelect={(element) => {
            setPicked(element)
          }}
        />
        <p role="status" className="text-[13px] text-fg-secondary">
          {picked ? `Showing the findings for ${picked}` : 'Press a badge to see its findings.'}
        </p>
      </div>
    )
  },
}

/** Participants and messages (`step:…` ids) annotated in a sequence diagram. */
export const AnnotatedSequence: Story = {
  args: {
    diagram: fromMermaid(sequenceText),
    annotations: [
      { element: 'API', status: 'warning', label: 'Calls a service that isn’t drawn' },
      { element: 'P', status: 'ok' },
      { element: 'step:1', status: 'error', count: 3, label: 'No such route' },
      { element: 'step:0', status: 'ok' },
    ],
    onAnnotationSelect: () => {
      // The app shows the findings of that participant or step.
    },
  },
}

/**
 * `contextActions` on a drawing to read: a right-click on an element, a member, a relation (or the
 * context-menu key on a focused one) opens a menu with the app's entries only, since nothing can
 * be edited. The target's `label` is one line made from the diagram.
 */
export const ContextMenu: Story = {
  render: function Render(args) {
    const [said, setSaid] = React.useState<string | null>(null)
    return (
      <div className="grid gap-3">
        <UmlDiagram
          {...args}
          contextActions={(target) => [
            {
              label: 'Show its label',
              onSelect: () => {
                setSaid(`${target.type}: ${target.label}`)
              },
            },
          ]}
        />
        <p role="status" className="text-[13px] text-fg-secondary">
          {said ?? 'Right-click an element, a member or a relation.'}
        </p>
      </div>
    )
  },
}

/** A thumbnail keeps the rings and badges, as marks only. */
export const AnnotatedPreview: Story = {
  args: { preview: true, height: 220, label: 'Orders', annotations: CLASS_FINDINGS },
}

export const FrenchAnnotated: Story = {
  args: {
    annotations: [
      { element: 'Order', status: 'warning', count: 2, label: 'Diffère du code' },
      { element: 'OrderRepository', status: 'error', label: 'Absent du code' },
    ],
    onAnnotationSelect: () => {
      // L’app affiche les constats de l’élément.
    },
  },
  globals: { locale: 'fr' },
}

/**
 * What changed between two versions, as an app computes it: each side marks its own parts (a
 * removed one on the before side, an added one on the after side), by element id and by relation
 * index in that version's list.
 */
const CLASS_BEFORE: UmlDeltaMark[] = [
  { element: 'Order', change: 'changed' },
  { element: 'Invoice', change: 'removed' },
  { relation: 1, change: 'rewired' },
  { relation: 2, change: 'removed' },
]
const CLASS_AFTER: UmlDeltaMark[] = [
  { element: 'Order', change: 'changed' },
  { element: 'Refund', change: 'added' },
  { relation: 1, change: 'rewired' },
  { relation: 2, change: 'added' },
]

/** Two versions of a diagram side by side (stacked on a phone), each with its own marks. */
function BeforeAfter({
  before,
  after,
  height,
  names = ['Before', 'After'],
}: {
  before: { diagram: UmlSpec; delta: readonly UmlDeltaMark[] }
  after: { diagram: UmlSpec; delta: readonly UmlDeltaMark[] }
  height: number | string
  names?: [string, string]
}) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {[before, after].map((side, i) => (
        <div key={names[i]} className="flex min-w-0 flex-col gap-2">
          <p className="font-mono text-[11px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
            {names[i]}
          </p>
          <UmlDiagram
            diagram={side.diagram}
            delta={side.delta}
            height={height}
            label={names[i]}
            controls={false}
          />
        </div>
      ))}
    </div>
  )
}

/**
 * `delta`: what changed between two versions. An element gets a ring in the change’s colour and a
 * badge whose icon says the change (+ added, − removed and dashed, a delta for changed, arrows for
 * moved, a route for rewired); a relation gets its stroke and the same badge. Each part’s
 * accessible name ends with the change.
 */
export const Delta: Story = {
  args: { height: 380 },
  render: (args) => (
    <BeforeAfter
      height={args.height ?? 380}
      before={{ diagram: fromMermaid(classBeforeText), delta: CLASS_BEFORE }}
      after={{ diagram: fromMermaid(classAfterText), delta: CLASS_AFTER }}
    />
  ),
}

/** A state moved into a composite state, transitions rewired, a state added and one removed. */
export const DeltaState: Story = {
  args: { height: 460 },
  render: (args) => (
    <BeforeAfter
      height={args.height ?? 380}
      before={{
        diagram: fromMermaid(stateBeforeText),
        delta: [
          { element: 'Archived', change: 'moved' },
          { element: 'Withdrawn', change: 'removed' },
          { relation: 3, change: 'rewired' },
          { relation: 5, change: 'rewired' },
          { relation: 6, change: 'removed' },
        ],
      }}
      after={{
        diagram: fromMermaid(stateAfterText),
        delta: [
          { element: 'Archived', change: 'moved' },
          { element: 'Rejected', change: 'added' },
          { relation: 3, change: 'rewired' },
          { relation: 5, change: 'rewired' },
          { relation: 6, change: 'added' },
        ],
      }}
    />
  ),
}

/** Participants and steps (`step:<path>`) marked; the steps list says each change in words. */
export const DeltaSequence: Story = {
  args: { height: 520 },
  render: (args) => (
    <BeforeAfter
      height={args.height ?? 380}
      before={{
        diagram: fromMermaid(sequenceBeforeText),
        delta: [
          { element: 'step:1', change: 'changed' },
          { element: 'step:3', change: 'removed' },
        ],
      }}
      after={{
        diagram: fromMermaid(sequenceAfterText),
        delta: [
          { element: 'P', change: 'added' },
          { element: 'step:1', change: 'changed' },
          { element: 'step:2', change: 'added' },
          { element: 'step:3', change: 'added' },
          { element: 'step:5', change: 'added' },
        ],
      }}
    />
  ),
}

/** A thumbnail keeps the rings, strokes and badges; an image made with `toImage` leaves them out. */
export const DeltaPreview: Story = {
  args: {
    diagram: fromMermaid(classAfterText),
    delta: CLASS_AFTER,
    preview: true,
    height: 220,
    label: 'Orders, after',
  },
}

export const FrenchDelta: Story = {
  args: { height: 380 },
  render: (args) => (
    <BeforeAfter
      height={args.height ?? 380}
      names={['Avant', 'Après']}
      before={{ diagram: fromMermaid(classBeforeText), delta: CLASS_BEFORE }}
      after={{ diagram: fromMermaid(classAfterText), delta: CLASS_AFTER }}
    />
  ),
  globals: { locale: 'fr' },
}

/**
 * `linked`: the elements that belong to a model the app shares between views carry a small mark
 * in their bottom right corner, with a tooltip, and say “In the shared model” in their name.
 */
export const LinkedElements: Story = {
  args: {
    diagram: fromMermaid(bankingViewText),
    height: 560,
    linked: linkedIn(umlElementIds(fromMermaid(bankingViewText))),
  },
}

export const FrenchLinkedElements: Story = {
  ...LinkedElements,
  globals: { locale: 'fr' },
}

/**
 * What an app wires for a linked view: Open sheet (the menu, or the mark as a button), Remove
 * from view in Delete's place (the app removes the box and keeps it in its model), and Open
 * detailed view on a system or a container (the menu, or a double click). The context-menu key
 * or Shift+F10 on a focused element opens the menu.
 */
export const ModelActions: Story = {
  render: function Render(args) {
    const [diagram, setDiagram] = React.useState<UmlSpec>(() => fromMermaid(bankingViewText))
    const [said, setSaid] = React.useState<string | null>(null)
    return (
      <div className="grid gap-3">
        <UmlDiagram
          {...args}
          diagram={diagram}
          height={560}
          editable
          linked={linkedIn(umlElementIds(diagram))}
          onSheetOpen={(id) => {
            setSaid(`Open the sheet of ${id}`)
          }}
          onRemoveFromView={(id) => {
            setDiagram((d) => deleteItems(d, { elements: [id], relations: [] }))
            setSaid(`Removed ${id} from the view`)
          }}
          onElementOpen={(id) => {
            setSaid(`Open the view inside ${id}`)
          }}
        />
        <p role="status" className="text-[13px] text-fg-secondary">
          {said ?? 'Right-click a box, or double-click a container.'}
        </p>
      </div>
    )
  },
}
