---
'@coreloom/ui': minor
---

### Added

- **CodeGraph** (new item `code-graph`, in `editors`, experimental): an architecture graph made from code, data in and events out. `nodes` (`key`, `label`, `kind`, `parent`, `status`, `badge`, `description`) nest into collapsible groups whose links merge, thicker by count with the count written on them; `edges` (`from`, `to`, `kind`, `count`). Focus on a node's links, the path between two keys, search with ⌘K through Command, kind filters, a status layer (`statuses`: a label and a tone per status, a legend, closed groups take their worst status), a minimap, zoom, full screen and a List view that says the same for screen readers. One tab stop, arrow keys between nodes, Enter opens (`onOpen`), Space selects, plus and minus expand and collapse. Laid out by ELK (`elkjs`, used under EPL-2.0) in a Web Worker loaded as its own chunk when a graph mounts; pass `onLayout`'s positions back as `previousPositions` and the layout stays put when nodes are added.
