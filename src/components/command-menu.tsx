'use client'

// Coreloom UI — CommandMenu block part. The ⌘K palette: a search button for the header and a
// CommandDialog bound to ⌘K / Ctrl+K. Items are plain data; navigate or act in onSelect. With
// `onAskAi`, what you type can also go to an assistant: "Ask AI: “…”" comes first in the list. With
// `onSearch`, your app looks for more than it can list up front (tasks, documents, people).
import { defaultFilter } from 'cmdk'
import { SearchIcon, SparklesIcon } from 'lucide-react'
import * as React from 'react'

import { Button } from '@/components/ui/button'
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from '@/components/ui/command'
import { Kbd } from '@/components/ui/kbd'
import { Spinner } from '@/components/ui/spinner'
import { useCoreloomI18n } from '@/lib/i18n'
import { type IconLike, renderIcon } from '@/lib/icon'
import { cn } from '@/lib/utils'

interface CommandMenuItem {
  label: string
  icon?: IconLike
  shortcut?: string
  keywords?: string[]
  onSelect: () => void
}

interface CommandMenuGroup {
  heading: string
  items: CommandMenuItem[]
}

// The Ask AI item always ranks first, then what the app found: cmdk reorders by score, so they get the
// top ones and every other score is scaled just below (scaled, not capped, so an exact match still
// beats a near one). What the app found is kept as it is: its words may not hold what was typed.
const ASK_AI = 'coreloom-ask-ai'
const FOUND = 'coreloom-found '
const rank = (value: string, search: string, keywords?: string[]) => {
  if (value === ASK_AI) return 1
  if (value.startsWith(FOUND)) return 0.995
  return defaultFilter(value, search, keywords) * 0.99
}

/** How long to wait after the last key before asking. */
const PAUSE_MS = 200

type OnSearch = (query: string) => Promise<CommandMenuGroup[]>
type Answer = { query: string } & (
  { status: 'found'; groups: CommandMenuGroup[] } | { status: 'failed' }
)

/** What `onSearch` answers for the query, and only for that one: Enter never opens a result of the last. */
function useSearchAnswer(query: string, onSearch?: OnSearch) {
  const [answer, setAnswer] = React.useState<Answer | null>(null)
  const enabled = !!onSearch && query !== ''
  // The app may pass a new function on each render: that alone is not worth asking again.
  const ask = React.useEffectEvent(async (): Promise<Answer> => {
    try {
      return { query, status: 'found', groups: (await onSearch?.(query)) ?? [] }
    } catch {
      return { query, status: 'failed' }
    }
  })
  React.useEffect(() => {
    if (!enabled) return
    let left = false
    const timer = setTimeout(() => {
      void ask().then((next) => {
        if (!left) setAnswer(next)
      })
    }, PAUSE_MS)
    return () => {
      left = true
      clearTimeout(timer)
    }
  }, [enabled, query])

  if (!enabled) return { status: 'idle' } as const
  return answer?.query === query ? answer : ({ status: 'searching' } as const)
}

function MenuGroup({
  group,
  found = false,
  onClose,
}: {
  group: CommandMenuGroup
  found?: boolean
  onClose: () => void
}) {
  return (
    <CommandGroup heading={group.heading}>
      {group.items.map((item) => (
        <CommandItem
          key={item.label}
          value={found ? `${FOUND}${group.heading} ${item.label}` : undefined}
          keywords={item.keywords}
          onSelect={() => {
            onClose()
            item.onSelect()
          }}
        >
          {renderIcon(item.icon)}
          {found ? <span className="min-w-0 truncate">{item.label}</span> : item.label}
          {item.shortcut && <CommandShortcut>{item.shortcut}</CommandShortcut>}
        </CommandItem>
      ))}
    </CommandGroup>
  )
}

/** Says how the search goes, to everyone: below the list, so that nothing under the pointer moves. */
function SearchStatus({ answer }: { answer: ReturnType<typeof useSearchAnswer> }) {
  const t = useCoreloomI18n().messages.commandMenu
  const line = 'flex items-center gap-2 border-t border-border-subtle px-4 py-2.5 text-[13px]'
  return (
    <div role="status">
      {answer.status === 'searching' && (
        <span className={cn(line, 'text-muted-foreground')}>
          <Spinner aria-hidden="true" />
          {t.searching}
        </span>
      )}
      {answer.status === 'failed' && (
        <span className={cn(line, 'text-destructive')}>{t.failed}</span>
      )}
      {answer.status === 'found' && (
        <span className="sr-only">
          {t.found(answer.groups.reduce((sum, { items }) => sum + items.length, 0))}
        </span>
      )}
    </div>
  )
}

function CommandMenu({
  groups,
  placeholder,
  triggerLabel,
  emptyText,
  onAskAi,
  onSearch,
  shortcut = true,
  className,
}: {
  groups: CommandMenuGroup[]
  placeholder?: string
  triggerLabel?: string
  emptyText?: string
  /** Offers the typed text to an assistant ("Ask AI: “…”", first in the list). Gets the trimmed query; the palette closes. */
  onAskAi?: (query: string) => void
  /** Looks for more than `groups` can hold, a moment after the last key. Gets the trimmed query; its
   *  groups come before the ones of `groups` that match, in their order. A rejection is said. */
  onSearch?: (query: string) => Promise<CommandMenuGroup[]>
  /** ⌘K / Ctrl+K opens the palette (and the button shows it). Turn it off where the host already
   *  uses it (a VS Code webview, where Ctrl+K starts VS Code's own shortcuts). */
  shortcut?: boolean
  className?: string
}) {
  const t = useCoreloomI18n().messages
  placeholder ??= t.commandMenu.placeholder
  triggerLabel ??= t.commandMenu.trigger
  emptyText ??= t.commandMenu.empty
  const [open, setOpen] = React.useState(false)
  const [search, setSearch] = React.useState('')
  const query = search.trim()
  const answer = useSearchAnswer(query, onSearch)
  const close = () => {
    setOpen(false)
  }

  React.useEffect(() => {
    if (!shortcut) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen((o) => !o)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [shortcut])

  // Each opening starts from an empty search, as the uncontrolled input did.
  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- `open` can be controlled by the app, so the reset follows it here
    if (!open) setSearch('')
  }, [open])

  return (
    <>
      <Button
        variant="outline"
        onClick={() => {
          setOpen(true)
        }}
        className={cn(
          'hidden h-8 w-56 justify-between px-3 font-normal text-muted-foreground md:inline-flex lg:w-64',
          className,
        )}
      >
        <span className="flex items-center gap-2">
          <SearchIcon className="size-[15px]" />
          {triggerLabel}
        </span>
        {shortcut && <Kbd>⌘K</Kbd>}
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className="md:hidden"
        onClick={() => {
          setOpen(true)
        }}
        aria-label={triggerLabel}
      >
        <SearchIcon />
      </Button>
      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title={triggerLabel}
        filter={onAskAi || onSearch ? rank : undefined}
      >
        <CommandInput placeholder={placeholder} value={search} onValueChange={setSearch} />
        <CommandList>
          {(answer.status === 'idle' || answer.status === 'found') && (
            <CommandEmpty>{emptyText}</CommandEmpty>
          )}
          {onAskAi && query && (
            <CommandGroup>
              <CommandItem
                value={ASK_AI}
                onSelect={() => {
                  close()
                  onAskAi(query)
                }}
              >
                <SparklesIcon className="text-primary-text" />
                <span className="min-w-0 truncate">{t.commandMenu.askAi(query)}</span>
              </CommandItem>
            </CommandGroup>
          )}
          {answer.status === 'found' &&
            answer.groups.map((group) => (
              <MenuGroup key={group.heading} group={group} found onClose={close} />
            ))}
          {groups.map((group, i) => (
            <React.Fragment key={group.heading}>
              {i > 0 && <CommandSeparator />}
              <MenuGroup group={group} onClose={close} />
            </React.Fragment>
          ))}
        </CommandList>
        {onSearch && <SearchStatus answer={answer} />}
      </CommandDialog>
    </>
  )
}

export { CommandMenu, type CommandMenuGroup, type CommandMenuItem }
