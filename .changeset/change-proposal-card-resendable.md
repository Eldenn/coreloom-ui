---
'@coreloom/ui': minor
---

### Added

- **ChangeProposalCard**: an operation can set `resendable: false` to show no "Propose again" when it is refused, even when the card has `onProposeAgain` (for an operation refused in cascade, or whose refusal was already lifted). Default `true`: nothing changes for current users. When `onProposeAgain` keeps the operation refused and sets `resendable: false`, the card announces "Proposed again: Refund" and moves focus on as after any other decision.
- **i18n**: `changeProposal.proposedAgain(target)`, in English, French, Spanish and German.
