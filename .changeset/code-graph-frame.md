---
'@coreloom/ui': minor
---

### Added

- **CodeGraph**: `frame={{ keys, id }}` brings a set of nodes into view in place, once per request: when the keys or `id` change, after the layout of whatever changed with them (groups opened, new nodes). The selection, the focus, the filters and the open groups stay as they are, so the app no longer has to mount the graph again with a `key`. The last request wins between a frame and what the person asks for in the graph (a search pick, a focus, a group opened on a large graph).

### Changed

- **CodeGraph**: on a large graph (more than 400 nodes drawn), opening a group brings what it holds into view.

### Fixed

- **CodeGraph**: a node picked in the search of the graph view takes the keyboard focus once, and no longer again each time the graph comes back from the list view. A pick made in the list view still takes it when the graph comes back.
