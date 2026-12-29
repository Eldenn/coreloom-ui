---
'@coreloom/ui': minor
---

### Added

- **CommandMenu**: `onSearch={(query) => Promise<CommandMenuGroup[]>}` lets your app look for more than it can list up front (tasks, documents, people), a moment after the last key. Its results come before the `groups` that match, and results for an earlier query are never offered. People see that it searches or that it failed, and screen readers hear how many results it found.
- **AppShell**: `onSearch` does the same for the palette of its header.
