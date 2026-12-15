# Field Diff

> **Experimental.** This item may still change in a minor release, with an **Upgrading** note in the changelog. See [VERSIONING.md](https://github.com/Eldenn/coreloom-ui/blob/main/VERSIONING.md).

The fields a change touches, each with its value before and after, as plain text: a record renamed, a setting switched, an element someone is asked to accept. An empty value is shown as “Empty”, so a creation (nothing before) and a removal (nothing after) read as such. Use it alone, or in Change Proposal Card's `diff` slot.

**The consumer provides** `fields` (`{ name, before?, after? }[]`: the field's name as people read it, and each value already turned into text; `''`, `null` and `undefined` are all empty) and `className`. With no fields, it says that nothing changes. `diffFields(before, after, { labels })` builds `fields` from two records: only the keys whose values differ, in the order of `before` then the keys only `after` has, named by `labels` (the key otherwise).

- Values are text nodes, never HTML or Markdown: what a person or an agent typed shows as it was typed. Line breaks are kept; long values and long words wrap. Names and values are isolated (`<bdi>`) with their Unicode direction controls closed, so a right-to-left override in one value can't reorder the rest of the row.
- The empty state reads “Empty”, dashed and in italics; a value whose text happens to be “Empty” keeps the tint of its side and no border, and screen readers hear the same word for both. Where that matters, pass empty values as `''` / `null` and let the component say it.
- Each value says its side to screen readers (“Before: …”, “After: …”); on screen, the order, the arrow and the column names say it, and the tint only repeats it.
- In a wide container (28rem and up) the fields line up in columns (field, before, after); in a narrow one each field stacks: name, before, arrow, after.
- The list is a description list (`dl`): each field's name is a `dt`, its two values a `dd`. It renders no heading.
- Not for the lines of a text or a file (use Diff Viewer) or for values a person edits (use Key Value Editor).

**In an app:** `pnpm dlx shadcn@latest add @coreloom/field-diff` and import from `@/components/ui/field-diff`.
