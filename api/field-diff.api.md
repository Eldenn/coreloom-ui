# @coreloom/field-diff

Stability: experimental. Written by `pnpm api:report` from the code; don't edit it by hand.

## src/components/ui/field-diff.tsx

```ts
function diffFields(before: Readonly<Record<string, FieldValue>>, after: Readonly<Record<string, FieldValue>>, options?: { labels?: Readonly<Record<string, string>>; }) => FieldChange[]
type FieldChange = {}
FieldChange.name: string
FieldChange.before?: FieldValue
FieldChange.after?: FieldValue
function FieldDiff
FieldDiff.fields: readonly FieldChange[]
FieldDiff.className?: string | undefined
type FieldDiffProps = {}
FieldDiffProps.fields: readonly FieldChange[]
FieldDiffProps.className?: string | undefined
type FieldValue = string | null | undefined
```
