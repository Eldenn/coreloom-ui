---
'@coreloom/ui': minor
---

### Added

- **NodeEditor**: `runnable={false}` for a graph your app writes down but never runs (a procedure, a method): no Input and Output tabs, no sample data, no "Test node", nothing to disable.
- **NodeEditor**: `issues` shows your app's own problems (`{ nodeId, message }[]`) on the card, in the panel and in the toolbar's count, next to the editor's.
