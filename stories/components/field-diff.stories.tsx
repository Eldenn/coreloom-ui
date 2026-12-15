import type { Meta, StoryObj } from '@storybook/react-vite'

import { diffFields, FieldDiff } from '@/components/ui/field-diff'

const meta = {
  title: 'Components/Data display/Field diff',
  component: FieldDiff,
  tags: ['autodocs'],
  args: {
    fields: [
      { name: 'Name', before: 'OrderRepository', after: 'OrderStore' },
      { name: 'Visibility', before: 'Public', after: 'Internal' },
      {
        name: 'Description',
        before: 'Reads and saves orders.',
        after: 'Reads and saves orders, and keeps the last 30 days in a cache.',
      },
    ],
  },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'The fields a change touches, each with its value before and after, as plain text. An empty value (`""`, `null` or `undefined`) is shown as “Empty”: a creation has nothing before, a removal nothing after. The app passes `fields` (`{ name, before?, after? }[]`), or builds them from two records with `diffFields(before, after, { labels })`, which keeps only the fields that differ. Use it alone or in ChangeProposalCard’s `diff` slot.',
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
} satisfies Meta<typeof FieldDiff>
export default meta
type Story = StoryObj<typeof meta>

/** A rename, a setting switched and a longer description. */
export const Default: Story = {}

/** A creation: every field is empty before. */
export const Created: Story = {
  args: {
    fields: [
      { name: 'Name', after: 'Refund' },
      { name: 'Kind', after: 'Class' },
      { name: 'Description', after: 'Money given back to a customer after a payment.' },
    ],
  },
}

/** A removal: every field is empty after. */
export const Removed: Story = {
  args: {
    fields: [
      { name: 'Name', before: 'Invoice', after: '' },
      { name: 'Kind', before: 'Class', after: null },
    ],
  },
}

/** Long values, a value without spaces and a value on several lines wrap inside their column. */
export const LongValues: Story = {
  args: {
    fields: [
      {
        name: 'Description',
        before:
          'Authorizes the payment with the provider, then captures it as soon as the order is confirmed, retrying three times with a growing delay when the provider does not answer.',
        after:
          'Authorizes the payment with the provider, waits for the warehouse to confirm the stock through the reservation job, then captures it, retrying five times with a growing delay when the provider does not answer.',
      },
      {
        name: 'Source file',
        before: 'app/checkout/payments/orchestrators/authorization_and_capture_orchestrator.ts',
        after:
          'app/checkout/payments/orchestrators/authorization_and_capture_orchestrator_with_retries.ts',
      },
      { name: 'Stereotypes', before: 'service', after: 'service\norchestrator\nretryable' },
    ],
  },
}

/** Nothing changes. */
export const NoChanges: Story = { args: { fields: [] } }

/** Built from two records with `diffFields`: only the fields that differ are listed. */
export const FromRecords: Story = {
  args: {
    fields: diffFields(
      { name: 'Order', kind: 'class', visibility: 'public', note: null },
      { name: 'Order', kind: 'class', visibility: 'internal', note: 'Totals are computed.' },
      { labels: { name: 'Name', kind: 'Kind', visibility: 'Visibility', note: 'Note' } },
    ),
  },
}

export const French: Story = {
  args: {
    fields: [
      { name: 'Nom', before: 'OrderRepository', after: 'OrderStore' },
      { name: 'Description', before: '', after: 'Lit et enregistre les commandes.' },
      { name: 'Note', before: 'Calculée à la volée.', after: '' },
    ],
  },
  globals: { locale: 'fr' },
}

export const Spanish: Story = {
  args: {
    fields: [
      { name: 'Nombre', before: 'OrderRepository', after: 'OrderStore' },
      { name: 'Descripción', before: '', after: 'Lee y guarda los pedidos.' },
    ],
  },
  globals: { locale: 'es' },
}

export const German: Story = {
  args: {
    fields: [
      { name: 'Name', before: 'OrderRepository', after: 'OrderStore' },
      { name: 'Beschreibung', before: 'Liest und speichert Bestellungen.', after: '' },
    ],
  },
  globals: { locale: 'de' },
}

/** Narrow containers stack each field: name, before, arrow, after. */
export const Phone: Story = {
  parameters: { viewport: { defaultViewport: 'mobile1' } },
}
