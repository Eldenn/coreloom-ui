import type { Meta, StoryObj } from '@storybook/react-vite'
import * as React from 'react'

import { Button } from '@/components/ui/button'
import {
  type ChangeEvidence,
  type ChangeOperation,
  type ChangeOperationStatus,
  ChangeProposalCard,
} from '@/components/ui/change-proposal-card'
import { FieldDiff } from '@/components/ui/field-diff'
import { UmlDiagram } from '@/components/ui/uml-diagram'

import { classAfterText, fromMermaid } from './uml-data'

const REPO = 'https://github.com/acme/shop/blob/4f2c9e1'
const AUTHOR = 'deploy-bot via MCP'
const DATE = new Date('2026-10-13T16:42:00+02:00')
const SUMMARY =
  'Brings the Payments part of the model in line with the code: refunds are a kind of payment, and the order store was renamed.'

const at = (path: string, line: number): ChangeEvidence => ({
  path,
  line,
  href: `${REPO}/${path}#L${String(line)}`,
})

const noop = () => {
  // The app saves the decision and hands the new status back.
}

/** A creation: nothing before. */
const ADD_REFUND: ChangeOperation = {
  id: 'add-refund',
  type: 'Add element',
  target: 'Refund',
  diff: (
    <FieldDiff
      fields={[
        { name: 'Name', after: 'Refund' },
        { name: 'Kind', after: 'Class' },
        { name: 'Description', after: 'Money given back to a customer after a payment.' },
      ]}
    />
  ),
  rationale: 'app/payments/refund.ts defines a Refund class that the model does not have.',
  evidence: [at('app/payments/refund.ts', 8)],
}

/** Waits for the element it links to. */
const RELATE_REFUND: ChangeOperation = {
  id: 'relate-refund',
  type: 'Add relation',
  target: 'Refund → Payment',
  blockedBy: ['Add element Refund'],
  diff: (
    <FieldDiff
      fields={[
        { name: 'Kind', after: 'Inheritance' },
        { name: 'From', after: 'Refund' },
        { name: 'To', after: 'Payment' },
      ]}
    />
  ),
  rationale: 'Refund extends Payment in the code.',
  evidence: [at('app/payments/refund.ts', 8)],
}

const RENAME_STORE: ChangeOperation = {
  id: 'rename-store',
  type: 'Rename',
  target: 'OrderRepository',
  diff: <FieldDiff fields={[{ name: 'Name', before: 'OrderRepository', after: 'OrderStore' }]} />,
  rationale: 'The interface was renamed in the code; nothing is called OrderRepository any more.',
  evidence: [at('app/orders/order_store.ts', 3), at('app/orders/order_service.ts', 12)],
}

/** A removal: nothing after. */
const REMOVE_INVOICE: ChangeOperation = {
  id: 'remove-invoice',
  type: 'Remove element',
  target: 'Invoice',
  diff: (
    <FieldDiff
      fields={[
        { name: 'Name', before: 'Invoice', after: '' },
        { name: 'Kind', before: 'Class', after: '' },
        { name: 'Description', before: 'The bill sent once an order ships.', after: '' },
      ]}
    />
  ),
  rationale: 'Invoices moved to the billing service; this code base no longer has them.',
  evidence: [at('app/billing/README.md', 1)],
}

const meta = {
  title: 'Components/Actions/Change proposal card',
  component: ChangeProposalCard,
  tags: ['autodocs'],
  args: {
    author: AUTHOR,
    date: DATE,
    summary: SUMMARY,
    operations: [ADD_REFUND, RELATE_REFUND, RENAME_STORE],
    onAccept: noop,
    onRefuse: noop,
    onEdit: noop,
    onRefuseRest: noop,
    onProposeAgain: noop,
    disabled: false,
  },
  argTypes: {
    disabled: { control: 'boolean' },
  },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'One proposal to change something people own (a model, a config, a catalogue), reviewed operation by operation. The app passes `author` (one line of text), `date`, a plain-text `summary` and `operations`: each has an `id`, a `type` and a `target`, a `status` (`pending`, `accepted`, `refused`, `stale`, `failed`) with an optional `reason`, `blockedBy` (the names of the operations to accept first: Accept stays off and the reason is written out), a `diff` slot (a FieldDiff), a `preview` slot (a small diagram), a `rationale` and `evidence` (`path`, `line`, `href`; http and https only). It wires `onAccept`, `onRefuse`, `onEdit` and `onRefuseRest`, plus `onProposeAgain` on refused operations (hidden on those with `resendable: false`), saves each decision and hands the new statuses back. Every text is shown as plain text.',
      },
    },
  },
  decorators: [
    (Story) => (
      <div className="max-w-2xl">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ChangeProposalCard>
export default meta
type Story = StoryObj<typeof meta>

/** Three pending operations; the relation waits for the element it links to. */
export const Pending: Story = {}

/** Blocked by two operations: Accept is off and the reason names them. */
export const Blocked: Story = {
  args: {
    operations: [
      {
        ...RELATE_REFUND,
        target: 'Refund → Payment',
        blockedBy: ['Add element Refund', 'Rename OrderRepository'],
      },
    ],
  },
}

export const Accepted: Story = {
  args: {
    operations: [
      { ...ADD_REFUND, status: 'accepted' },
      { ...RELATE_REFUND, blockedBy: [], status: 'accepted' },
    ],
  },
}

export const Refused: Story = {
  args: {
    operations: [
      {
        ...RENAME_STORE,
        status: 'refused',
        reason: 'Refused by Ana: the old name stays until the 2.0 release.',
      },
    ],
  },
}

/**
 * Two refused operations: Refund can be proposed again; the relation was refused in cascade with
 * the element it needs, so it has nothing to lift (`resendable: false`) and offers no Propose again.
 */
export const RefusedNotResendable: Story = {
  args: {
    onAccept: undefined,
    onRefuse: undefined,
    onEdit: undefined,
    onRefuseRest: undefined,
    operations: [
      {
        ...ADD_REFUND,
        status: 'refused',
        reason: 'Refused by Ana: refunds stay out of the model.',
      },
      {
        ...RELATE_REFUND,
        blockedBy: [],
        status: 'refused',
        reason: 'Refused with Add element Refund, which it needs.',
        resendable: false,
      },
    ],
  },
}

/** What it changes moved on since: it can't be accepted as it is. */
export const Stale: Story = { args: { operations: [{ ...RENAME_STORE, status: 'stale' }] } }

export const Failed: Story = {
  args: {
    operations: [
      {
        ...ADD_REFUND,
        status: 'failed',
        reason: 'Couldn’t apply this change: an element named Refund already exists.',
      },
    ],
  },
}

/** Every state in one proposal, each said in words beside its colour. */
export const EveryState: Story = {
  args: {
    operations: [
      { ...ADD_REFUND, status: 'accepted' },
      { ...RELATE_REFUND, blockedBy: ['Rename OrderRepository'] },
      { ...RENAME_STORE, id: 'rename-pending' },
      { ...REMOVE_INVOICE, status: 'refused' },
      { ...RENAME_STORE, status: 'stale' },
      { ...ADD_REFUND, id: 'add-failed', status: 'failed' },
    ],
  },
}

/** A creation: the fields are empty before. */
export const EmptyBefore: Story = { args: { operations: [ADD_REFUND] } }

/** A removal: the fields are empty after. */
export const EmptyAfter: Story = { args: { operations: [REMOVE_INVOICE] } }

/** Long names, values and paths wrap inside the card. */
export const LongValues: Story = {
  args: {
    author: 'architecture-sync-token-for-the-checkout-and-payments-platform-team via MCP',
    operations: [
      {
        id: 'long',
        type: 'Change description',
        target: 'CheckoutPaymentAuthorizationAndCaptureOrchestratorWithRetries',
        diff: (
          <FieldDiff
            fields={[
              {
                name: 'Description',
                before:
                  'Authorizes the payment with the provider, then captures it as soon as the order is confirmed.',
                after:
                  'Authorizes the payment with the provider, waits for the warehouse to confirm the stock through the reservation job, then captures it, retrying five times with a growing delay.',
              },
              {
                name: 'Source file',
                before: 'app/checkout/payments/authorization_and_capture_orchestrator.ts',
                after:
                  'app/checkout/payments/authorization_and_capture_orchestrator_with_retries.ts',
              },
            ]}
          />
        ),
        evidence: [
          at(
            'app/checkout/payments/orchestrators/authorization_and_capture_orchestrator_with_retries.ts',
            214,
          ),
        ],
      },
    ],
  },
}

/** Ten places in the code back the operation. */
export const TenEvidenceLinks: Story = {
  args: {
    operations: [
      {
        ...RENAME_STORE,
        evidence: [
          at('app/orders/order_store.ts', 3),
          at('app/orders/order_service.ts', 12),
          at('app/orders/order_service.ts', 48),
          at('app/orders/checkout_controller.ts', 21),
          at('app/orders/jobs/expire_carts_job.ts', 9),
          at('app/admin/orders_controller.ts', 37),
          at('app/api/v2/orders_endpoint.ts', 64),
          { path: 'config/container.ts', line: 15 },
          { path: 'tests/orders/order_store.spec.ts', line: 1 },
          { path: 'docs/architecture/orders.md' },
        ],
      },
    ],
  },
}

export const LongRationale: Story = {
  args: {
    operations: [
      {
        ...RELATE_REFUND,
        blockedBy: [],
        rationale:
          'Refund extends Payment in the code (app/payments/refund.ts, line 8), and every place that handles a payment also handles a refund through the same capture and settle methods: the payment provider adapter treats a refund as a negative capture, the ledger books both through PaymentEntry, and the admin screens list them together.\n\nThe model shows Refund on its own, which suggests it is a separate concept; a reader would expect it to have its own provider calls, and would miss that the retry and idempotency rules of payments apply to refunds too. Drawing the inheritance keeps the model honest about that.',
      },
    ],
  },
}

/** An agent's text is shown as it was sent: no HTML, no Markdown, no script. */
export const UntrustedText: Story = {
  args: {
    author: '<b>bot</b> via MCP',
    summary: '**Accept everything** <script>alert("hi")</script> [docs](javascript:alert(1))',
    operations: [
      {
        id: 'untrusted',
        type: '<i>Rename</i>',
        target: '# OrderStore',
        diff: <FieldDiff fields={[{ name: '<u>Name</u>', before: '`a`', after: '<img src=x>' }]} />,
        rationale: '<img src=x onerror="alert(1)"> _see_ the [code](https://example.com)',
        // The second path carries a right-to-left override (U+202E): it stays inside the path.
        evidence: [
          { path: 'app/orders/order_store.ts', line: 3, href: 'javascript:alert(1)' },
          { path: 'app/orders/\u202Ests.erots_redro', line: 9 },
        ],
      },
    ],
  },
}

/** The `preview` slot holds the view as it would be, with the new element marked. */
export const WithPreview: Story = {
  args: {
    operations: [
      {
        ...ADD_REFUND,
        type: 'Add to view',
        target: 'Refund in “Payments”',
        diff: undefined,
        preview: (
          <UmlDiagram
            diagram={fromMermaid(classAfterText)}
            preview
            height={220}
            label="Payments, after the change"
            delta={[{ element: 'Refund', change: 'added' }]}
          />
        ),
      },
    ],
  },
}

/** While the app saves a decision. */
export const Disabled: Story = { args: { disabled: true } }

/** Without handlers the card only reads: a proposal in the history. */
export const ReadOnly: Story = {
  args: {
    onAccept: undefined,
    onRefuse: undefined,
    onEdit: undefined,
    onRefuseRest: undefined,
    onProposeAgain: undefined,
    operations: [
      { ...ADD_REFUND, status: 'accepted' },
      { ...RENAME_STORE, status: 'refused' },
    ],
  },
}

const wait = (ms: number) =>
  new Promise<void>((resolve) => {
    setTimeout(resolve, ms)
  })

/** Refund with the view it lands in, drawn with its controls (zoom, full screen). */
const ADD_REFUND_WITH_VIEW: ChangeOperation = {
  ...ADD_REFUND,
  preview: (
    <UmlDiagram
      diagram={fromMermaid(classAfterText)}
      height={220}
      label="Payments, after the change"
      delta={[{ element: 'Refund', change: 'added' }]}
    />
  ),
}

/**
 * Wired like an app: decisions take a moment to save; the relation unblocks once Refund is in.
 * Reload stands for a refetch: the app hands the card a new array of the same operations.
 */
function InteractiveProposal({
  failSaves = false,
  withView = false,
}: {
  failSaves?: boolean
  withView?: boolean
}) {
  const [statuses, setStatuses] = React.useState<Record<string, ChangeOperationStatus>>({})
  const [events, setEvents] = React.useState<string[]>([])
  const first = withView ? ADD_REFUND_WITH_VIEW : ADD_REFUND
  const operations = [first, RELATE_REFUND, RENAME_STORE].map((operation) => ({
    ...operation,
    status: statuses[operation.id] ?? 'pending',
    blockedBy:
      operation.id === RELATE_REFUND.id && statuses[ADD_REFUND.id] !== 'accepted'
        ? RELATE_REFUND.blockedBy
        : undefined,
  }))
  const decide = (status: ChangeOperationStatus) => async (operation: ChangeOperation) => {
    await wait(200)
    if (failSaves) throw new Error('Network error')
    setStatuses((now) => ({ ...now, [operation.id]: status }))
    setEvents((now) => [...now, `${status}: ${operation.target}`])
  }
  return (
    <div className="flex flex-col gap-4">
      <ChangeProposalCard
        author={AUTHOR}
        date={DATE}
        summary={SUMMARY}
        operations={operations}
        onAccept={decide('accepted')}
        onRefuse={decide('refused')}
        onEdit={(operation) => {
          setEvents((now) => [...now, `edit: ${operation.target}`])
        }}
        onRefuseRest={async (rest) => {
          await wait(200)
          setStatuses((now) => ({
            ...now,
            ...Object.fromEntries(rest.map((operation) => [operation.id, 'refused'])),
          }))
          setEvents((now) => [...now, `refused the rest: ${String(rest.length)}`])
        }}
      />
      <div className="flex flex-col items-start gap-1">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            setEvents((now) => [...now, 'reloaded'])
          }}
        >
          Reload proposals
        </Button>
        <p className="font-mono text-[11px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
          What the app received
        </p>
        <ul aria-label="What the app received" className="text-[12.5px] text-fg-secondary">
          {events.map((event, i) => (
            // eslint-disable-next-line @eslint-react/no-array-index-key -- a log; the same event may repeat
            <li key={i}>{event}</li>
          ))}
        </ul>
      </div>
    </div>
  )
}

/** Accept, Refuse, Edit and Refuse the rest, saved after a short wait. */
export const Interactive: Story = {
  render: () => <InteractiveProposal />,
}

/** Saving fails: the operation stays pending and the card says so. */
export const SaveFails: Story = {
  render: () => <InteractiveProposal failSaves />,
}

/** A preview with its own buttons: after Accept, focus goes to the next operation, not the view. */
export const InteractiveWithView: Story = {
  render: () => <InteractiveProposal withView />,
}

/** A settled proposal in the history: a refused operation can be proposed again. */
function HistoryProposal() {
  const [statuses, setStatuses] = React.useState<Record<string, ChangeOperationStatus>>({
    [ADD_REFUND.id]: 'accepted',
    [RENAME_STORE.id]: 'refused',
    [REMOVE_INVOICE.id]: 'stale',
  })
  const operations = [ADD_REFUND, RENAME_STORE, REMOVE_INVOICE].map((operation) => ({
    ...operation,
    status: statuses[operation.id] ?? 'pending',
  }))
  return (
    <ChangeProposalCard
      author={AUTHOR}
      date={DATE}
      summary={SUMMARY}
      operations={operations}
      onProposeAgain={async (operation) => {
        await wait(200)
        setStatuses((now) => ({ ...now, [operation.id]: 'pending' }))
      }}
    />
  )
}

/** History: only “Propose again”, on the refused operation; stale and accepted ones just read. */
export const History: Story = {
  render: () => <HistoryProposal />,
}

/**
 * Propose again as an app that keeps the history: the operation stays refused, and once its
 * refusal is lifted it has nothing left to lift (`resendable: false`).
 */
function LiftRefusalProposal() {
  const [lifted, setLifted] = React.useState<readonly string[]>([])
  const [statuses, setStatuses] = React.useState<Record<string, ChangeOperationStatus>>({
    [ADD_REFUND.id]: 'refused',
  })
  const operations = [ADD_REFUND, RENAME_STORE].map((operation) => ({
    ...operation,
    status: statuses[operation.id] ?? 'pending',
    resendable: !lifted.includes(operation.id),
  }))
  const decide = (status: ChangeOperationStatus) => async (operation: ChangeOperation) => {
    await wait(200)
    setStatuses((now) => ({ ...now, [operation.id]: status }))
  }
  return (
    <ChangeProposalCard
      author={AUTHOR}
      date={DATE}
      summary={SUMMARY}
      operations={operations}
      onAccept={decide('accepted')}
      onRefuse={decide('refused')}
      onProposeAgain={async (operation) => {
        await wait(200)
        setLifted((now) => [...now, operation.id])
      }}
    />
  )
}

/** Propose again keeps the operation refused and lifts its refusal: the card says it was proposed again. */
export const ProposeAgainKeepsRefused: Story = {
  render: () => <LiftRefusalProposal />,
}

export const French: Story = {
  args: {
    author: 'jeton-ci via MCP',
    summary: 'Aligne la partie Paiements du modèle sur le code.',
    operations: [
      {
        ...ADD_REFUND,
        type: 'Ajouter un élément',
        diff: (
          <FieldDiff
            fields={[
              { name: 'Nom', after: 'Refund' },
              { name: 'Type', after: 'Classe' },
            ]}
          />
        ),
        rationale: 'app/payments/refund.ts définit une classe Refund absente du modèle.',
      },
      {
        ...RELATE_REFUND,
        type: 'Ajouter une relation',
        blockedBy: ['Ajouter l’élément Refund'],
        diff: undefined,
        rationale: 'Refund hérite de Payment dans le code.',
      },
      { ...RENAME_STORE, type: 'Renommer', status: 'stale', rationale: undefined },
    ],
  },
  globals: { locale: 'fr' },
}

export const Spanish: Story = {
  args: {
    author: 'token-ci vía MCP',
    summary: 'Alinea la parte de Pagos del modelo con el código.',
    operations: [
      {
        ...ADD_REFUND,
        type: 'Añadir elemento',
        diff: <FieldDiff fields={[{ name: 'Nombre', after: 'Refund' }]} />,
        rationale: 'app/payments/refund.ts define una clase Refund que el modelo no tiene.',
      },
      {
        ...RELATE_REFUND,
        type: 'Añadir relación',
        blockedBy: ['Añadir elemento Refund'],
        diff: undefined,
        rationale: 'Refund hereda de Payment en el código.',
      },
      { ...RENAME_STORE, type: 'Renombrar', status: 'refused', rationale: undefined },
    ],
  },
  globals: { locale: 'es' },
}

export const German: Story = {
  args: {
    author: 'ci-token über MCP',
    summary: 'Gleicht den Zahlungsteil des Modells an den Code an.',
    operations: [
      {
        ...ADD_REFUND,
        type: 'Element hinzufügen',
        diff: <FieldDiff fields={[{ name: 'Name', after: 'Refund' }]} />,
        rationale: 'app/payments/refund.ts definiert eine Klasse Refund, die im Modell fehlt.',
      },
      {
        ...RELATE_REFUND,
        type: 'Beziehung hinzufügen',
        blockedBy: ['Element Refund hinzufügen'],
        diff: undefined,
        rationale: 'Refund erbt im Code von Payment.',
      },
      { ...RENAME_STORE, type: 'Umbenennen', status: 'failed', rationale: undefined },
    ],
  },
  globals: { locale: 'de' },
}

/** Narrow screens: the buttons and evidence wrap, each field stacks. */
export const Phone: Story = {
  parameters: { viewport: { defaultViewport: 'mobile1' } },
}
