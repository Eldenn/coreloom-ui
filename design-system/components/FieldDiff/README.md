# Field Diff

The fields a change touches, each with its value before and after, as plain text. An empty value shows as “Empty”: a creation has nothing before, a removal nothing after.

**`FieldDiff` takes** `fields` (`name`, `before`, `after`) and `className`. `diffFields(before, after, { labels })` builds `fields` from two records, keeping only the fields that differ.

- Each value says its side to screen readers; the tint only repeats what the order and the arrow show.
- Wide containers line the fields up in columns; narrow ones stack each field.
- Use it alone or in `ChangeProposalCard`'s `diff` slot.

**In an app:** `pnpm dlx shadcn@latest add @coreloom/field-diff`.

_All parts are on `window.CoreloomUIDesignSystem_ff5f32`._
