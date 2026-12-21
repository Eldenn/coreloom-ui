---
'@coreloom/ui': minor
---

### Added

- **CodeGraph**: `frame={{ keys, id }}` brings a set of nodes into view in place, once per request: when the keys or `id` change, after the layout of whatever changed with them (groups opened, new nodes). The selection, the focus, the filters and the open groups stay as they are, so the app no longer has to mount the graph again with a `key`.

### Changed

- **CodeGraph**: on a large graph (more than 400 nodes drawn), opening a group brings what it holds into view.
