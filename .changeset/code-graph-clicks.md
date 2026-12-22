---
'@coreloom/ui': minor
---

### Added

- **CodeGraph**: a closed group has a chevron that opens it, as an open one has a chevron that closes it.

### Changed

- **CodeGraph**: clicking the selected node leaves it selected (Space, Escape and the panel's Clear selection still clear it), so that a double click ends with the node selected and opened.

### Fixed

- **CodeGraph**: nodes can be clicked with a mouse and by touch: a click selects, a double click opens, the chevron opens or closes a group. Clicks used to fall through to the canvas. Dragging still moves the view, from the background or from a node.
- **CodeGraph**: the keyboard focus stays in the graph when the focused node goes away (a group opened or closed, or a large graph moved so far that the node is no longer drawn). On a large graph, pressing the background no longer moves the view back to the last focused node.
- **CodeGraph**: moving the focus between the nodes of a large graph, or opening a group in it, no longer draws every node again.
