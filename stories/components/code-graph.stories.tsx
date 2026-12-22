import type { Meta, StoryObj } from '@storybook/react-vite'
import * as React from 'react'

import { Button } from '@/components/ui/button'
import { CodeGraph, type CodeGraphPositions } from '@/components/ui/code-graph'

import { largeCodeGraph, shopEdges, shopKinds, shopNodes, shopStatuses } from './code-graph-data'

/** Apps and modules of a generated graph: open, every node of it is drawn. */
function openGroups(graph: ReturnType<typeof largeCodeGraph>) {
  return [
    ...new Set(
      graph.nodes.filter((n) => n.parent === undefined || n.kind === 'domain').map((n) => n.key),
    ),
  ]
}

const large = largeCodeGraph(2000)
const largeOpen = openGroups(large)
// 500 drawn nodes: CodeGraph's large-graph layout starts there (LARGE_GRAPH).
const medium = largeCodeGraph(500)
const mediumOpen = openGroups(medium)

const meta = {
  title: 'Components/Data display/Code graph',
  component: CodeGraph,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'An architecture graph made from code, at three levels: apps, stores and outside services; the modules of an app and their links; what a module holds. The consumer provides `nodes` (`key`, `label`, `kind`, `parent` to nest, `status`, `badge`, `description`) and `edges` (`from`, `to`, `kind`, `count`), and optionally `kinds`, `statuses` (the status layer), `previousPositions` from an earlier `onLayout`, `selected`, `focus`, `path`, `highlighted`, `frame`, `filters` and `expanded`. It answers with `onSelect`, `onOpen` (show the code in a side panel), `onLayout`, `onFocusChange`, `onFiltersChange` and `onExpandedChange`. Laid out by ELK in a Web Worker.',
      },
    },
  },
  args: { nodes: shopNodes, edges: shopEdges, kinds: shopKinds },
  argTypes: {
    defaultView: { control: 'inline-radio', options: ['graph', 'list'] },
    height: { control: 'number' },
    minimap: { control: 'boolean' },
    nodes: { control: 'object' },
    edges: { control: 'object' },
    statuses: { control: 'object' },
  },
} satisfies Meta<typeof CodeGraph>
export default meta
type Story = StoryObj<typeof meta>

/** Nothing mapped yet. */
export const Empty: Story = { args: { nodes: [], edges: [] } }

/** The system level: three apps, two stores and two outside services; the API's modules are merged into it. */
export const System: Story = {}

/** One app opened: its business modules and how they link to each other and to the outside. */
export const OneApp: Story = { args: { defaultExpanded: ['app:api'] } }

/** Three levels opened: the API, its modules and what each module holds. */
export const ThreeLevels: Story = {
  args: {
    defaultExpanded: ['app:api', 'mod:orders', 'mod:billing', 'mod:accounts', 'mod:catalog'],
  },
}

/** The status layer: requirement verdicts as colours, a badge per node, closed groups take their worst status. */
export const StatusLayer: Story = {
  args: { statuses: shopStatuses, defaultExpanded: ['app:api'] },
}

/** Focus on the orders entity: only its links stand out. */
export const Focus: Story = {
  args: {
    defaultExpanded: ['app:api', 'mod:orders', 'mod:billing', 'mod:accounts', 'mod:catalog'],
    defaultSelected: 'entity:order',
    defaultFocus: 'entity:order',
  },
}

/** The path from the storefront to Stripe lights up; the rest fades. */
export const Path: Story = {
  args: {
    defaultExpanded: ['app:api', 'mod:billing'],
    path: ['app:web', 'ext:stripe'],
  },
}

/**
 * Nodes that stand out, whatever is open: a pin on each, the links that join them, a sentence that
 * says so. The order and its table are in a closed module, which stands for both.
 */
export const Highlighted: Story = {
  args: {
    defaultExpanded: ['app:api', 'mod:billing'],
    highlighted: ['route:billing.pay', 'ext:stripe', 'entity:order', 'table:orders'],
  },
}

/**
 * Three nodes that no link joins directly: the sentence names the nodes in between, which say so
 * too in their accessible names and in the list view. One is in a closed module.
 */
export const HighlightedThrough: Story = {
  args: {
    defaultExpanded: ['app:api', 'mod:billing'],
    highlighted: ['app:web', 'store:redis', 'ext:stripe'],
  },
}

/** The nodes of `Highlighted` in the list view, which says "highlighted" on each. */
export const HighlightedList: Story = {
  args: { ...Highlighted.args, defaultView: 'list' },
}

/** Highlighted nodes in French, two of them: the path between the two is written out. */
export const HighlightedFrench: Story = {
  globals: { locale: 'fr' },
  args: { defaultExpanded: ['app:api', 'mod:billing'], highlighted: ['app:web', 'ext:stripe'] },
}

/** What the app shows on the graph: a business rule and the code that carries it. */
const RULES = [
  {
    id: 'paid-once',
    label: 'An order is paid once',
    keys: ['route:billing.pay', 'table:invoices', 'ext:stripe'],
    groups: ['app:api', 'mod:billing'],
  },
  {
    id: 'cancel-open',
    label: 'Only an open order can be cancelled',
    keys: ['route:orders.cancel', 'entity:order', 'table:orders'],
    groups: ['app:api', 'mod:orders'],
  },
]

/**
 * The app shows a rule on the graph: it opens the groups around its nodes, highlights them and
 * brings them into view. The same button again brings the view back after the person has moved it.
 */
export const Framed: Story = {
  render: function Framed(args) {
    const [expanded, setExpanded] = React.useState<readonly string[]>(RULES[0].groups)
    const [shown, setShown] = React.useState({ rule: RULES[0], id: 0 })
    return (
      <div className="flex flex-col gap-3">
        <div role="group" aria-label="Rules" className="flex flex-wrap gap-2">
          {RULES.map((rule) => (
            <Button
              key={rule.id}
              variant={rule === shown.rule ? 'secondary' : 'outline'}
              size="sm"
              aria-pressed={rule === shown.rule}
              onClick={() => {
                setExpanded((open) => [...new Set([...open, ...rule.groups])])
                setShown((last) => ({ rule, id: last.id + 1 }))
              }}
            >
              {rule.label}
            </Button>
          ))}
        </div>
        <CodeGraph
          {...args}
          expanded={expanded}
          onExpandedChange={setExpanded}
          highlighted={shown.rule.keys}
          frame={{ keys: shown.rule.keys, id: shown.id }}
        />
      </div>
    )
  },
}

/** Kinds filtered out: no tables, no outside services. */
export const Filters: Story = {
  args: {
    defaultExpanded: ['app:api', 'mod:orders', 'mod:billing', 'mod:accounts', 'mod:catalog'],
    defaultFilters: { hiddenKinds: ['external', 'table'] },
  },
}

/** Search (⌘K or Ctrl+K): finds a node inside a closed group, opens the groups around it and selects it. */
export const Search: Story = {
  play: ({ canvasElement }) => {
    const button = [...canvasElement.querySelectorAll('button')].find((b) =>
      /search|rechercher|buscar|suchen/i.test(b.textContent),
    )
    button?.click()
  },
}

/** `onOpen` (Enter, a double click, or Open in the panel): the app shows the node's code in a side panel; here a line says which. */
export const OpenNode: Story = {
  render: function OpenNode(args) {
    const [opened, setOpened] = React.useState<string | null>(null)
    const label = args.nodes.find((n) => n.key === opened)?.label
    return (
      <div className="flex flex-col gap-3">
        <CodeGraph {...args} onOpen={setOpened} />
        <p className="m-0 text-[13px] text-fg-secondary" data-testid="opened">
          {label ? `Opened ${label}` : 'Nothing opened yet'}
        </p>
      </div>
    )
  },
  args: { defaultExpanded: ['app:api', 'mod:billing'] },
}

/** The list view says the same thing in text: each node in its group, with its links. */
export const ListView: Story = {
  args: { defaultView: 'list', statuses: shopStatuses },
}

/** French. */
export const French: Story = {
  globals: { locale: 'fr' },
  args: { statuses: shopStatuses, defaultExpanded: ['app:api'], defaultSelected: 'mod:billing' },
}

/** Positions kept: the app stores what `onLayout` gives and passes it back, so the layout stays put across versions. */
export const KeptPositions: Story = {
  render: function KeptPositions(args) {
    const [positions, setPositions] = React.useState<CodeGraphPositions | undefined>()
    const [withCancel, setWithCancel] = React.useState(false)
    const nodes = withCancel
      ? [
          ...args.nodes,
          {
            key: 'route:orders.refund',
            label: 'POST /orders/:id/refund',
            kind: 'route',
            parent: 'mod:orders',
          },
        ]
      : args.nodes
    const edges = withCancel
      ? [...args.edges, { from: 'route:orders.refund', to: 'entity:order', kind: 'writes' }]
      : args.edges
    return (
      <div className="flex flex-col gap-3">
        <label className="flex items-center gap-2 text-[13px]">
          <input
            type="checkbox"
            checked={withCancel}
            onChange={(event) => {
              setWithCancel(event.target.checked)
            }}
          />
          Add a refund route
        </label>
        <CodeGraph
          {...args}
          nodes={nodes}
          edges={edges}
          previousPositions={positions}
          onLayout={setPositions}
        />
      </div>
    )
  },
  args: { defaultExpanded: ['app:api', 'mod:orders', 'mod:billing'] },
}

/** 500 nodes, every module open: the smallest graph laid out the way large graphs are. */
export const FiveHundredNodes: Story = {
  // As below: the graph goes through the render function, and the docs snippet is written out.
  render: (args) => <CodeGraph {...args} nodes={medium.nodes} edges={medium.edges} />,
  args: {
    nodes: [],
    edges: [],
    statuses: shopStatuses,
    defaultExpanded: mediumOpen,
    height: 640,
  },
  parameters: {
    controls: { exclude: ['nodes', 'edges', 'defaultExpanded'] },
    docs: {
      source: {
        code: '<CodeGraph nodes={nodes} edges={edges} statuses={statuses} defaultExpanded={groups} height={640} />',
      },
    },
  },
}

/**
 * 2,000 nodes, every module open, laid out in the worker while the page stays responsive. A load
 * demo: `tests/code-graph.spec.ts` checks it (the main thread stays free during the layout), and
 * FiveHundredNodes stands for it in the shared a11y and visual suites: on a CI runner this graph
 * takes about the shared suites' whole 5 s wait to settle (LARGE_GRAPH_SETTLE_MS, in that spec).
 */
export const TwoThousandNodes: Story = {
  tags: ['no-test'],
  // The graph goes through the render function, not args, and the docs snippet is written out:
  // Storybook copies args to its Controls panel and prints the rendered props as JSX after each
  // render, which on 2,000 nodes is a long task of Storybook's own, not CodeGraph's.
  render: (args) => <CodeGraph {...args} nodes={large.nodes} edges={large.edges} />,
  args: {
    nodes: [],
    edges: [],
    statuses: shopStatuses,
    defaultExpanded: largeOpen,
    height: 640,
  },
  parameters: {
    controls: { exclude: ['nodes', 'edges', 'defaultExpanded'] },
    docs: {
      source: {
        code: '<CodeGraph nodes={nodes} edges={edges} statuses={statuses} defaultExpanded={groups} height={640} />',
      },
    },
  },
}
