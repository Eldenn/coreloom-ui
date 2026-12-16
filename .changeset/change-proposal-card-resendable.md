---
'@coreloom/ui': minor
---

### Added

- **ChangeProposalCard**: an operation can set `resendable: false` to show no "Propose again" when it is refused, even when the card has `onProposeAgain` (for an operation refused in cascade, or whose refusal was already lifted). Default `true`: nothing changes for current users. When `onProposeAgain` keeps the operation refused and sets `resendable: false`, the card announces "Proposed again: Refund" and moves focus on as after any other decision.
- **i18n**: `changeProposal.proposedAgain(target)`, in English, French, Spanish and German.

### Upgrading

- ChangeProposalCard reads a new string (`changeProposal.proposedAgain`): when you update the card, re-install `@coreloom/i18n` (and `@coreloom/i18n-es` / `@coreloom/i18n-de` if you use them) with `--overwrite`. With your own messages object, add `changeProposal.proposedAgain`.
