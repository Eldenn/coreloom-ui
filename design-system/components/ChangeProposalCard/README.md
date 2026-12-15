# Change Proposal Card

One proposal to change something people own (a model, a config, a catalogue), reviewed operation by operation: each says its type and target, what changes, why and where in the code, with Accept / Refuse / Edit.

**`ChangeProposalCard` takes** `author`, `date`, `summary`, `operations` (`id`, `type`, `target`, `status` — `pending`, `accepted`, `refused`, `stale`, `failed` —, `reason`, `blockedBy`, `diff`, `preview`, `rationale`, `evidence`, `editable`), `onAccept`, `onRefuse`, `onEdit`, `onProposeAgain`, `onRefuseRest`, `disabled`, `className`. Handlers return the promise of the save.

- A blocked operation keeps Accept off and says, in words, what to accept first; a refused one offers Propose again when `onProposeAgain` is given.
- Every state is a word beside its colour; each decision the app hands back is announced, and focus moves to the next pending operation.
- All text is plain text, never HTML or Markdown, isolated against direction controls; evidence links are http and https only.

**In an app:** `pnpm dlx shadcn@latest add @coreloom/change-proposal-card @coreloom/field-diff`.

_All parts are on `window.CoreloomUIDesignSystem_ff5f32`._
