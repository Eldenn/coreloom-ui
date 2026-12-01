---
'@coreloom/ui': minor
---

### Added

- **UmlDiagram** `delta`: marks what changed between two versions of a diagram (before and after a milestone, or a proposed change), to show each version with its own marks side by side. Each `{ element, change }` names an element by id (in a sequence diagram a participant or a step, `step:<path>`) and each `{ relation, change }` a relation by its index in the diagram's relations (transitions in a state diagram), the indexes `selection` uses; `change` is `added`, `removed`, `changed`, `moved` or `rewired`. A marked element gets a ring in the change's colour (dashed when removed) and a badge with an icon that says the change without colour; a marked line takes the change's colour (dotted when removed) and the same badge at its label point. Every marked element's and line's accessible name ends with the change. `SequenceDiagramView` takes `delta` too: participants, messages, notes and blocks are marked, and the steps list for screen readers says each change. No marks in images made with `toImage`; a `preview` keeps them. New types `UmlDeltaMark` and `UmlDeltaChange`, exported from `uml-diagram`, and new strings in the `diagramDelta` group of every locale.
- **UmlDiagram** annotations on a sequence diagram's notes and blocks (`step:<path>`) now get their badge too, and their outline in the status colour.
