---
'@coreloom/ui': minor
---

### Added

- **UmlDiagram** `linked`: the ids of elements that belong to a model the app shares between views (a project's C4 model). Each gets a small mark on its bottom right corner, with a tooltip, and its accessible name ends with “In the shared model”. Not drawn in a sequence diagram; images made with `toImage` leave the marks out.
- **UmlDiagram** `onSheetOpen(id)`: the context menu's **Open sheet** on a linked element, and the mark becomes a button that does the same. `onRemoveFromView(id)` (with `editable`): **Remove from view** takes Delete's place in the menu of a linked element; the app removes the box from the diagram and keeps it in its model. `onElementOpen(id)`: a double click on a C4 software system or container, or the menu's **Open detailed view**, hands its id back so the app opens the lower-level view; on those elements a double click no longer renames (F2 and the menu's Rename still do). Each entry shows only when its callback is given, and any of them opens the context menu without `contextActions`.
- **UmlDiagram** `onModelElementDrop(id, position)` (with `editable`): an element of the app's model dragged onto the canvas with the new `UML_MODEL_DRAG_TYPE` data.
- **DiagramEditor** the same `linked`, `onSheetOpen` and `onElementOpen`; `onRemoveFromView`, where the editor removes the element from the text (one undo step) and then tells the app; and `breadcrumb`, a slot above the top bar for the app's breadcrumb.
- **DiagramEditor** `modelElements` and `onModelElementAdd(added)`: a **Model elements** palette beside a C4 drawing lists the app's model elements (`DiagramModelElement`: `id`, `kind`, `label`, `technology`, `description`, `external`, `shape`, `parent`, `relations`), searchable and filtered by kind. An element is dragged onto the drawing or added with its + button (“Add API to the view”), and with **Also add its relations** its relations to the elements already in the view come with it; elements the view shows say “In view”. `onModelElementAdd` gets the element's id and the relations drawn with it (`DiagramModelAddition`).
- New strings in the `diagram` (`model`) and `diagramEditor` (`model`) groups of every locale.
