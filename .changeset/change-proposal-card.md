---
'@coreloom/ui': minor
---

### Added

- **ChangeProposalCard** (new item `change-proposal-card`, experimental): one proposal to change something people own, reviewed operation by operation. Data in, events out: `author`, `date`, a plain-text `summary` and `operations` (`id`, `type`, `target`, `status` — `pending`, `accepted`, `refused`, `stale`, `failed` —, `reason`, `blockedBy`, a `diff` slot, a `preview` slot, `rationale`, `evidence` as `path:line` with http(s) links, `editable`); `onAccept`, `onRefuse`, `onEdit`, `onProposeAgain` (on refused operations) and `onRefuseRest` (shown while two operations or more are pending) may return a promise, which keeps the buttons off until it settles. A blocked operation keeps Accept off and says what to accept first; every state is a word beside its colour; each button's name says its operation ("Accept: Refund"); each decision is announced and focus moves once to the next operation to review. Every text is shown as plain text, never HTML or Markdown, and isolated so its Unicode direction controls can't reorder the text around it. `changeOperationState(operation)` gives the state the card shows.
- **FieldDiff** (new item `field-diff`, experimental): the fields a change touches, before → after, as plain text, with an empty value shown as such (a creation, a removal); usable alone or in ChangeProposalCard's `diff` slot. `diffFields(before, after, { labels })` builds the list from two records, keeping only the fields that differ.
- **bidi** (new lib item `bidi`): `balanceBidi(text)` closes the Unicode direction controls a text leaves open and drops stray closers; `isolateBidi(text)` also wraps it in first-strong isolates, for a name inside a sentence.
- **i18n**: the `fieldDiff` and `changeProposal` message groups, in English, French, Spanish and German.
