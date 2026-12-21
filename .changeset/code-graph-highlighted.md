---
'@coreloom/ui': minor
---

### Added

- **CodeGraph**: `highlighted` makes a set of nodes stand out, by key, with the links that join them: the path for two nodes, a tree of short chains for more. Each has a pin and says "highlighted" in its accessible name and in the list view, a sentence names them, a closed group counts those it holds, and the rest of the graph fades.

### Fixed

- **CodeGraph**: the links of a `path` are drawn in the accent colour, as their arrowheads already were.
