'use client'

// Coreloom UI — ChangeProposalCard. One proposal to change something people own (a model, a
// config, a catalogue), made of operations reviewed one by one: each says its type and target,
// shows what changes (a slot, for FieldDiff), why, and the evidence as path:line places, with
// Accept / Refuse / Edit. An operation waiting for another one is blocked, with the reason in
// words; settled ones say accepted, refused, stale or failed. Data in, events out: the app saves
// each decision and hands the new statuses back. All text is shown as plain text.
import {
  BanIcon,
  CheckIcon,
  CircleCheckIcon,
  CircleDashedIcon,
  CircleXIcon,
  HistoryIcon,
  Loader2Icon,
  LockIcon,
  type LucideIcon,
  PencilIcon,
  XIcon,
} from 'lucide-react'
import * as React from 'react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useCoreloomI18n } from '@/lib/i18n'
import { cn } from '@/lib/utils'

/** Where an operation stands. Only `pending` ones offer Accept / Refuse / Edit. */
type ChangeOperationStatus = 'pending' | 'accepted' | 'refused' | 'stale' | 'failed'
/** What the card shows: the status, or `blocked` for a pending operation with `blockedBy`. */
type ChangeOperationState = ChangeOperationStatus | 'blocked'

/** A place in the code: `path`, and `line` when known. */
interface ChangeEvidence {
  path: string
  line?: number
  /** Where the place opens (the file on GitHub, say). Only http and https links are followed. */
  href?: string
}

/** One operation of a proposal. Every string is shown as plain text, never as HTML or Markdown. */
interface ChangeOperation {
  id: string
  /** The kind of change, as the app names it ("Add element", "Rename"). */
  type: string
  /** What it changes ("OrderService"). */
  target: string
  /** Default: pending. */
  status?: ChangeOperationStatus
  /** A sentence under the status: why it is stale or failed (a default is said otherwise). */
  reason?: string
  /** The operations to accept first, by name. Accept stays off while there are any. */
  blockedBy?: readonly string[]
  rationale?: string
  evidence?: readonly ChangeEvidence[]
  /** What changes, usually a FieldDiff. */
  diff?: React.ReactNode
  /** A preview of the result, such as a small diagram. */
  preview?: React.ReactNode
  /** Shows Edit when the card has `onEdit`. Default: true. */
  editable?: boolean
}

/**
 * What the app does with an operation. It may return a promise: the button spins and the card's
 * buttons stay off until it settles; a rejected one is announced and changes nothing.
 */
type ChangeOperationHandler = (operation: ChangeOperation) => unknown

interface ChangeProposalCardProps {
  /** Who proposed it, as one line of text ("deploy-bot via MCP"). */
  author: string
  /** When it was proposed: a Date, an ISO string or a timestamp. */
  date?: Date | string | number
  /** What the proposal does, in a few sentences of plain text. */
  summary?: string
  operations: readonly ChangeOperation[]
  /** Shows Accept on pending operations. */
  onAccept?: ChangeOperationHandler
  /** Shows Refuse on pending operations. */
  onRefuse?: ChangeOperationHandler
  /** Shows Edit on pending operations that are `editable`; the app opens its own form. */
  onEdit?: ChangeOperationHandler
  /** Shows "Refuse the rest" while two operations or more are pending; gets those operations. */
  onRefuseRest?: (operations: ChangeOperation[]) => unknown
  /** Turns every button off, while the app saves say. Default: false. */
  disabled?: boolean
  className?: string
}

type OperationAction = 'accept' | 'refuse' | 'edit'
type Pressed =
  | { kind: 'operation'; id: string; index: number; action: OperationAction }
  | {
      kind: 'rest'
    }

const STATE_BADGE: Record<
  ChangeOperationState,
  { variant: 'outline' | 'warning' | 'success' | 'secondary' | 'destructive'; icon: LucideIcon }
> = {
  pending: { variant: 'outline', icon: CircleDashedIcon },
  blocked: { variant: 'warning', icon: LockIcon },
  accepted: { variant: 'success', icon: CircleCheckIcon },
  refused: { variant: 'secondary', icon: BanIcon },
  stale: { variant: 'warning', icon: HistoryIcon },
  failed: { variant: 'destructive', icon: CircleXIcon },
}

const NOTICE_TONE: Record<ChangeOperationState, string> = {
  pending: 'text-fg-secondary',
  blocked: 'text-warning',
  accepted: 'text-fg-secondary',
  refused: 'text-fg-secondary',
  stale: 'text-warning',
  failed: 'text-destructive',
}

const LABEL =
  'font-mono text-[11px] font-semibold tracking-[0.08em] text-muted-foreground uppercase'

/** The state to show: a pending operation that waits for others is `blocked`. */
function changeOperationState(
  operation: Pick<ChangeOperation, 'status' | 'blockedBy'>,
): ChangeOperationState {
  const status = operation.status ?? 'pending'
  return status === 'pending' && (operation.blockedBy?.length ?? 0) > 0 ? 'blocked' : status
}

const isPending = (operation: ChangeOperation) => (operation.status ?? 'pending') === 'pending'

/** "src/orders/service.ts:42". */
function evidencePlace(evidence: ChangeEvidence): string {
  return evidence.line === undefined ? evidence.path : `${evidence.path}:${String(evidence.line)}`
}

/** The link to follow, or null: only http and https, so content can't run a script. */
function safeHref(href: string | undefined): string | null {
  if (!href) return null
  try {
    const url = new URL(href)
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null
  } catch {
    return null
  }
}

function isThenable(value: unknown): value is PromiseLike<unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    'then' in value &&
    typeof value.then === 'function'
  )
}

function StateBadge({ state }: { state: ChangeOperationState }) {
  const t = useCoreloomI18n().messages.changeProposal
  const { variant, icon: Icon } = STATE_BADGE[state]
  return (
    <Badge variant={variant} data-slot="change-operation-status">
      <Icon aria-hidden />
      {t.status[state]}
    </Badge>
  )
}

/** The sentence under the status: what blocks it, why it is stale or failed, or the app's reason. */
function OperationNotice({
  id,
  operation,
  state,
}: {
  id: string
  operation: ChangeOperation
  state: ChangeOperationState
}) {
  const { locale, messages } = useCoreloomI18n()
  const t = messages.changeProposal
  let text: string | undefined
  switch (state) {
    case 'blocked': {
      const names = operation.blockedBy ?? []
      const list = new Intl.ListFormat(locale, { type: 'conjunction' }).format(names)
      text = t.blockedBy(list, names.length)
      break
    }
    case 'stale':
      text = operation.reason ?? t.staleReason
      break
    case 'failed':
      text = operation.reason ?? t.failedReason
      break
    default:
      text = operation.reason
  }
  if (!text) return null
  return (
    <p
      id={id}
      data-slot="change-operation-notice"
      className={cn(
        'flex items-start gap-1.5 text-[12.5px] leading-5 break-words',
        NOTICE_TONE[state],
      )}
    >
      {state === 'blocked' && <LockIcon aria-hidden className="mt-0.5 size-3.5 shrink-0" />}
      <span className="min-w-0">{text}</span>
    </p>
  )
}

function EvidenceList({ evidence }: { evidence: readonly ChangeEvidence[] }) {
  const t = useCoreloomI18n().messages.changeProposal
  return (
    <div className="flex flex-col gap-1.5">
      <p className={LABEL}>{t.evidence}</p>
      <ul className="m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0">
        {evidence.map((item, i) => {
          const place = evidencePlace(item)
          const href = safeHref(item.href)
          return (
            // eslint-disable-next-line @eslint-react/no-array-index-key -- the same place may be cited twice
            <li key={i} className="min-w-0 font-mono text-[12px] leading-5 break-all">
              {href ? (
                <a
                  href={href}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="rounded-sm text-primary-text underline-offset-2 outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring"
                >
                  {place}
                  <span className="sr-only"> {t.newTab}</span>
                </a>
              ) : (
                <span className="text-fg-secondary">{place}</span>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function BusyIcon() {
  return (
    <Loader2Icon
      aria-hidden
      className="animate-spin motion-reduce:animate-[spin_1.5s_linear_infinite]"
    />
  )
}

interface OperationActionsProps {
  operation: ChangeOperation
  blocked: boolean
  /** The pressed button while the app saves; every button is off meanwhile. */
  busy: OperationAction | null
  locked: boolean
  /** Ids of the operation's name and of its notice: the buttons' description. */
  describedBy: string
  canAccept: boolean
  canRefuse: boolean
  canEdit: boolean
  act: (operation: ChangeOperation, action: OperationAction) => void
}

function OperationActions({
  operation,
  blocked,
  busy,
  locked,
  describedBy,
  canAccept,
  canRefuse,
  canEdit,
  act,
}: OperationActionsProps) {
  const t = useCoreloomI18n().messages.changeProposal
  if (!canAccept && !canRefuse && !canEdit) return null
  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      {canRefuse && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          data-action="refuse"
          disabled={locked}
          aria-describedby={describedBy}
          onClick={() => {
            act(operation, 'refuse')
          }}
        >
          {busy === 'refuse' ? <BusyIcon /> : <XIcon aria-hidden />}
          {t.refuse}
        </Button>
      )}
      {canEdit && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          data-action="edit"
          disabled={locked}
          aria-describedby={describedBy}
          onClick={() => {
            act(operation, 'edit')
          }}
        >
          {busy === 'edit' ? <BusyIcon /> : <PencilIcon aria-hidden />}
          {t.edit}
        </Button>
      )}
      {canAccept && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          data-action="accept"
          disabled={locked || blocked}
          aria-describedby={describedBy}
          onClick={() => {
            act(operation, 'accept')
          }}
        >
          {busy === 'accept' ? <BusyIcon /> : <CheckIcon aria-hidden />}
          {t.accept}
        </Button>
      )}
    </div>
  )
}

interface OperationItemProps {
  operation: ChangeOperation
  busy: OperationAction | null
  locked: boolean
  handlers: Pick<ChangeProposalCardProps, 'onAccept' | 'onRefuse' | 'onEdit'>
  act: (operation: ChangeOperation, action: OperationAction) => void
}

function OperationItem({ operation, busy, locked, handlers, act }: OperationItemProps) {
  const t = useCoreloomI18n().messages.changeProposal
  const nameId = React.useId()
  const noticeId = React.useId()
  const state = changeOperationState(operation)
  const open = state === 'pending' || state === 'blocked'
  const evidence = operation.evidence ?? []
  // A notice is rendered for blocked, stale and failed, and for any reason the app gives.
  const hasNotice =
    state === 'blocked' || state === 'stale' || state === 'failed' || !!operation.reason
  return (
    <li
      data-slot="change-operation"
      data-state={state}
      aria-busy={busy ? true : undefined}
      className="flex min-w-0 flex-col gap-3 py-4 first:pt-0 last:pb-0"
    >
      <div className="flex min-w-0 flex-wrap items-start gap-2">
        <p id={nameId} className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
          <Badge variant="outline" className="max-w-full">
            <span className="truncate">{operation.type}</span>
          </Badge>
          <span className="min-w-0 text-[13px] font-semibold break-words text-foreground">
            {operation.target}
          </span>
        </p>
        <StateBadge state={state} />
      </div>
      <OperationNotice id={noticeId} operation={operation} state={state} />
      {operation.diff}
      {operation.preview}
      {operation.rationale && (
        <div className="flex flex-col gap-1">
          <p className={LABEL}>{t.rationale}</p>
          <p className="text-[13px] leading-5 break-words whitespace-pre-line text-fg-secondary">
            {operation.rationale}
          </p>
        </div>
      )}
      {evidence.length > 0 && <EvidenceList evidence={evidence} />}
      {open && (
        <OperationActions
          operation={operation}
          blocked={state === 'blocked'}
          busy={busy}
          locked={locked}
          describedBy={hasNotice ? `${nameId} ${noticeId}` : nameId}
          canAccept={!!handlers.onAccept}
          canRefuse={!!handlers.onRefuse}
          canEdit={!!handlers.onEdit && operation.editable !== false}
          act={act}
        />
      )}
    </li>
  )
}

const ROW = '[data-slot="change-operation"]'

/** The first enabled button of the next pending operation, from the handled one's place on. */
function nextPendingButton(root: HTMLElement, start: number) {
  const rows = [...root.querySelectorAll<HTMLElement>(ROW)]
  return [...rows.slice(start), ...rows.slice(0, start)]
    .map((row) => row.querySelector<HTMLElement>('button:not(:disabled)'))
    .find((button) => button !== null)
}

/** The button that was pressed, when its operation is still pending (the save failed, say). */
function pressedButton(root: HTMLElement, pressed: Pressed) {
  if (pressed.kind === 'rest') return root.querySelector<HTMLElement>('[data-action="refuse-rest"]')
  const row = root.querySelectorAll<HTMLElement>(ROW)[pressed.index] as HTMLElement | undefined
  return row?.querySelector<HTMLElement>(`[data-action="${pressed.action}"]:not(:disabled)`)
}

/**
 * Keeps focus in the card when a button goes away (its operation was decided) or turns off (while
 * the app saves). Once nothing is saving, and only if focus fell back to the page: the next
 * pending operation's first button, or the card when none is left; the pressed button again when
 * its operation is still pending.
 */
function useFocusAfterDecision(operations: readonly ChangeOperation[], busy: Pressed | null) {
  const rootRef = React.useRef<HTMLElement>(null)
  const handledRef = React.useRef<Pressed | null>(null)
  React.useEffect(() => {
    const handled = handledRef.current
    const root = rootRef.current
    if (busy || !handled || !root) return
    const decided =
      handled.kind === 'operation'
        ? !operations.some((o) => o.id === handled.id && isPending(o))
        : !operations.some(isPending)
    if (decided) handledRef.current = null
    const active = document.activeElement
    if (active && active !== document.body) return
    const target = decided
      ? nextPendingButton(root, handled.kind === 'operation' ? handled.index : 0)
      : pressedButton(root, handled)
    ;(target ?? root).focus()
  }, [operations, busy])
  return { rootRef, handledRef }
}

/** Runs the app's handlers, keeps the busy button, and says what happened. */
function useDecisions(props: ChangeProposalCardProps) {
  const { operations, onAccept, onRefuse, onEdit, onRefuseRest } = props
  const [busy, setBusy] = React.useState<Pressed | null>(null)
  const [last, setLast] = React.useState<Pressed | 'failed' | null>(null)
  const { rootRef, handledRef } = useFocusAfterDecision(operations, busy)

  const settle = (pressed: Pressed, result: unknown) => {
    if (!isThenable(result)) return
    setBusy(pressed)
    void Promise.resolve(result).then(
      () => {
        setBusy(null)
      },
      () => {
        setBusy(null)
        setLast('failed')
      },
    )
  }
  const act = (operation: ChangeOperation, action: OperationAction) => {
    const handler = { accept: onAccept, refuse: onRefuse, edit: onEdit }[action]
    if (!handler) return
    const index = operations.indexOf(operation)
    const pressed: Pressed = { kind: 'operation', id: operation.id, index, action }
    // Set before calling the app, which may hand the new status back straight away.
    handledRef.current = pressed
    if (action !== 'edit') setLast(pressed)
    settle(pressed, handler(operation))
  }
  const refuseRest = () => {
    if (!onRefuseRest) return
    const pressed: Pressed = { kind: 'rest' }
    handledRef.current = pressed
    setLast(pressed)
    settle(pressed, onRefuseRest(operations.filter(isPending)))
  }
  return { rootRef, busy, last, act, refuseRest }
}

/** What the card's live region says after a decision, read from the statuses the app handed back. */
function useAnnouncement(last: Pressed | 'failed' | null, operations: readonly ChangeOperation[]) {
  const t = useCoreloomI18n().messages.changeProposal
  if (!last) return ''
  if (last === 'failed') return t.failed
  if (last.kind === 'rest') return operations.some(isPending) ? '' : t.restRefused
  const operation = operations.find((o) => o.id === last.id)
  if (!operation || isPending(operation)) return ''
  return t.announce(t.status[changeOperationState(operation)], operation.target)
}

function formatDate(date: Date | string | number | undefined, locale: string) {
  if (date === undefined) return null
  const value = date instanceof Date ? date : new Date(date)
  if (Number.isNaN(value.getTime())) return null
  return {
    iso: value.toISOString(),
    text: new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(
      value,
    ),
  }
}

function ChangeProposalCard(props: ChangeProposalCardProps) {
  const { author, date, summary, operations, onRefuseRest, disabled = false, className } = props
  const { locale, messages } = useCoreloomI18n()
  const t = messages.changeProposal
  const authorId = React.useId()
  const dateId = React.useId()
  const { rootRef, busy, last, act, refuseRest } = useDecisions(props)
  const announcement = useAnnouncement(last, operations)
  const when = formatDate(date, locale)
  const pending = operations.filter(isPending).length
  const locked = disabled || busy !== null
  return (
    <article
      ref={rootRef}
      data-slot="change-proposal-card"
      aria-labelledby={when ? `${authorId} ${dateId}` : authorId}
      // Focus lands here when the last pending operation is decided.
      tabIndex={-1}
      className={cn(
        'flex min-w-0 flex-col gap-4 rounded-lg border border-border bg-card p-4 outline-none focus-visible:ring-[3px] focus-visible:ring-ring',
        className,
      )}
    >
      <div className="flex min-w-0 flex-col gap-1.5">
        <div className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1">
          <p
            id={authorId}
            className="min-w-0 text-[13px] font-semibold break-words text-foreground"
          >
            {author}
          </p>
          {when && (
            <time id={dateId} dateTime={when.iso} className="text-[12.5px] text-muted-foreground">
              {when.text}
            </time>
          )}
          <p className="ml-auto font-mono text-[11px] text-muted-foreground">
            {t.toReview(pending, operations.length)}
          </p>
        </div>
        {summary && (
          <p className="text-[13px] leading-5 break-words whitespace-pre-line text-fg-secondary">
            {summary}
          </p>
        )}
      </div>
      <ol
        aria-label={t.operations}
        className="m-0 flex list-none flex-col divide-y divide-border border-t border-border p-0 pt-4"
      >
        {operations.map((operation) => (
          <OperationItem
            key={operation.id}
            operation={operation}
            busy={busy?.kind === 'operation' && busy.id === operation.id ? busy.action : null}
            locked={locked}
            handlers={props}
            act={act}
          />
        ))}
      </ol>
      {onRefuseRest && pending >= 2 && (
        <div className="flex justify-end border-t border-border pt-3">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            data-action="refuse-rest"
            disabled={locked}
            onClick={refuseRest}
          >
            {busy?.kind === 'rest' ? <BusyIcon /> : <BanIcon aria-hidden />}
            {t.refuseRest}
          </Button>
        </div>
      )}
      {/* One live region for the card: says each decision once the app has saved it. */}
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </article>
  )
}

export {
  type ChangeEvidence,
  type ChangeOperation,
  type ChangeOperationHandler,
  type ChangeOperationState,
  changeOperationState,
  type ChangeOperationStatus,
  ChangeProposalCard,
  type ChangeProposalCardProps,
}
