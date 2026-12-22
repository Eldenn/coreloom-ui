---
'@coreloom/ui': minor
---

### Added

- **CodeGraph**: `highlighted` makes a set of nodes stand out, by key, with the links that join them among what the filters show: the path for two nodes, a tree of short chains for more. Each has a pin and says "highlighted" in its accessible name and in the list view, a sentence names them and the nodes in between, a closed group counts those it holds, and the other nodes fade. When links join the highlighted nodes, the other links fade too. The nodes in between say that they join highlighted nodes, in their names and in the list view.

### Changed

- **CodeGraph**: a selection is announced on its own, without the sentence about the `path` again.

### Fixed

- **CodeGraph**: the links of a `path` are drawn in the accent colour, as their arrowheads already were.
