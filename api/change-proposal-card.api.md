# @coreloom/change-proposal-card

Stability: experimental. Written by `pnpm api:report` from the code; don't edit it by hand.

## src/components/ui/change-proposal-card.tsx

```ts
type ChangeEvidence = {}
ChangeEvidence.path: string
ChangeEvidence.line?: number | undefined
ChangeEvidence.href?: string | undefined
type ChangeOperation = {}
ChangeOperation.id: string
ChangeOperation.type: string
ChangeOperation.target: string
ChangeOperation.status?: ChangeOperationStatus | undefined
ChangeOperation.reason?: string | undefined
ChangeOperation.blockedBy?: readonly string[] | undefined
ChangeOperation.rationale?: string | undefined
ChangeOperation.evidence?: readonly ChangeEvidence[] | undefined
ChangeOperation.diff?: React.ReactNode
ChangeOperation.preview?: React.ReactNode
ChangeOperation.editable?: boolean | undefined
ChangeOperation.resendable?: boolean | undefined
type ChangeOperationHandler = (operation: ChangeOperation) => unknown
type ChangeOperationState = ChangeOperationStatus | 'blocked'
function changeOperationState(operation: Pick<ChangeOperation, 'status' | 'blockedBy'>) => ChangeOperationState
type ChangeOperationStatus = 'pending' | 'failed' | 'accepted' | 'refused' | 'stale'
function ChangeProposalCard
ChangeProposalCard.author: string
ChangeProposalCard.date?: string | number | Date | undefined
ChangeProposalCard.summary?: string | undefined
ChangeProposalCard.operations: readonly ChangeOperation[]
ChangeProposalCard.onAccept?: ChangeOperationHandler | undefined
ChangeProposalCard.onRefuse?: ChangeOperationHandler | undefined
ChangeProposalCard.onEdit?: ChangeOperationHandler | undefined
ChangeProposalCard.onProposeAgain?: ChangeOperationHandler | undefined
ChangeProposalCard.onRefuseRest?: ((operations: ChangeOperation[]) => unknown) | undefined
ChangeProposalCard.disabled?: boolean | undefined
ChangeProposalCard.className?: string | undefined
type ChangeProposalCardProps = {}
ChangeProposalCardProps.author: string
ChangeProposalCardProps.date?: string | number | Date | undefined
ChangeProposalCardProps.summary?: string | undefined
ChangeProposalCardProps.operations: readonly ChangeOperation[]
ChangeProposalCardProps.onAccept?: ChangeOperationHandler | undefined
ChangeProposalCardProps.onRefuse?: ChangeOperationHandler | undefined
ChangeProposalCardProps.onEdit?: ChangeOperationHandler | undefined
ChangeProposalCardProps.onProposeAgain?: ChangeOperationHandler | undefined
ChangeProposalCardProps.onRefuseRest?: ((operations: ChangeOperation[]) => unknown) | undefined
ChangeProposalCardProps.disabled?: boolean | undefined
ChangeProposalCardProps.className?: string | undefined
```

## src/components/ui/change-proposal-card-model.ts

```ts
type ChangeEvidence = {}
ChangeEvidence.path: string
ChangeEvidence.line?: number | undefined
ChangeEvidence.href?: string | undefined
type ChangeOperation = {}
ChangeOperation.id: string
ChangeOperation.type: string
ChangeOperation.target: string
ChangeOperation.status?: ChangeOperationStatus | undefined
ChangeOperation.reason?: string | undefined
ChangeOperation.blockedBy?: readonly string[] | undefined
ChangeOperation.rationale?: string | undefined
ChangeOperation.evidence?: readonly ChangeEvidence[] | undefined
ChangeOperation.diff?: React.ReactNode
ChangeOperation.preview?: React.ReactNode
ChangeOperation.editable?: boolean | undefined
ChangeOperation.resendable?: boolean | undefined
type ChangeOperationHandler = (operation: ChangeOperation) => unknown
type ChangeOperationState = ChangeOperationStatus | 'blocked'
function changeOperationState(operation: Pick<ChangeOperation, 'status' | 'blockedBy'>) => ChangeOperationState
type ChangeOperationStatus = 'pending' | 'failed' | 'accepted' | 'refused' | 'stale'
type ChangeProposalCardProps = {}
ChangeProposalCardProps.author: string
ChangeProposalCardProps.date?: string | number | Date | undefined
ChangeProposalCardProps.summary?: string | undefined
ChangeProposalCardProps.operations: readonly ChangeOperation[]
ChangeProposalCardProps.onAccept?: ChangeOperationHandler | undefined
ChangeProposalCardProps.onRefuse?: ChangeOperationHandler | undefined
ChangeProposalCardProps.onEdit?: ChangeOperationHandler | undefined
ChangeProposalCardProps.onProposeAgain?: ChangeOperationHandler | undefined
ChangeProposalCardProps.onRefuseRest?: ((operations: ChangeOperation[]) => unknown) | undefined
ChangeProposalCardProps.disabled?: boolean | undefined
ChangeProposalCardProps.className?: string | undefined
function isPending(operation: ChangeOperation) => boolean
type OperationAction = 'accept' | 'edit' | 'refuse' | 'propose'
function operationActions(operation: ChangeOperation, handlers: Pick<ChangeProposalCardProps, 'onAccept' | 'onRefuse' | 'onEdit' | 'onProposeAgain'>) => OperationAction[]
function useAnnouncement(said: Said | null, operations: readonly ChangeOperation[]) => string
function useDecisions(props: ChangeProposalCardProps) => { rootRef: React.RefObject<HTMLElement | null>; busy: Pressed | null; said: Said | null; act: (operation: ChangeOperation, action: OperationAction) => void; refuseRest: () => void; }
```
