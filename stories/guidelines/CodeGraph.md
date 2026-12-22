# CodeGraph

> **Experimental.** This item may still change in a minor release, with an **Upgrading** note in the changelog. See [VERSIONING.md](https://github.com/Eldenn/coreloom-ui/blob/main/VERSIONING.md).

An architecture graph made from code, read at three levels: the system (apps, stores, outside services), an application (its business modules and their links, routes, jobs, tables) and a module (its entities and processes). Groups nest and collapse, a node's links can be shown alone, the path between two nodes lights up, and a status layer colours the nodes from data the app provides, such as requirement verdicts. It knows nothing of where the graph comes from: data in, events out, no fetching.

**The consumer provides** `nodes` and `edges`, and optionally `kinds`, `statuses`, `previousPositions`, `selected` / `defaultSelected` / `onSelect`, `focus` / `defaultFocus` / `onFocusChange`, `path`, `highlighted`, `frame`, `filters` / `defaultFilters` / `onFiltersChange`, `expanded` / `defaultExpanded` / `onExpandedChange`, `view` / `defaultView` / `onViewChange`, `onOpen`, `onLayout`, `height` (560), `minimap` (true), `label` and `className`.

- A node is `{ key, label, kind, parent?, status?, badge?, description? }`; `parent` puts it inside another node, which becomes a group. An edge is `{ from, to, kind, count? }`, between any two keys.
- `kinds` gives each kind a `label`, an `icon` (a Lucide icon) and a `shape` (`box`, `pill` or `frame`); it is merged over the default kinds: app, domain, module, route, job, entity, model, table, column, store, external, file and function, named in the locale.
- `statuses` gives each status key a `label` and a tone (`neutral`, `info`, `success`, `warning`, `danger`). A node with a status takes its colour and says it in words; a closed group takes the worst tone of what it holds; a legend counts the nodes of each status. The Status colours button turns the layer off.
- A closed group merges the links of everything inside it: one link per pair and direction, thicker with the count, and the count written on it. Groups open from the group's chevron, the node's panel, or plus and minus on the keyboard; `expanded` lists the open ones. On a large graph (more than 400 nodes drawn), opening a group brings what it holds into view.
- Focus (Show its links only, in the panel of the selected node) fades every node that isn't linked to it; `path` (two keys) lights up the shortest chain of links between them and writes it out ("Path: web → POST /pay → Stripe"), or says there is none.
- Search (⌘K or Ctrl+K inside the graph, or the Search button) uses Command: it finds any node, even one inside a closed group, opens the groups around it, selects it and brings it into view.
- `filters.hiddenKinds` hides kinds (and what they hold); the Kinds menu sets it.
- In the graph, a click selects a node and leaves a selected one selected; Space, Escape and Clear selection in the panel clear it. Enter, a double click or Open on a node calls `onOpen(key)`: the app shows the node's code, in a Sheet for example. Dragging moves the view, from the background or from a node.

**Showing a set of nodes.** Two props show what the app is talking about (the code of a requirement, the nodes a change touches). They are independent: use one, or both with the same keys.

- `highlighted` (keys) makes nodes stand out with the links that join them, and fades the other nodes. Two nodes: the same chain as `path`. More: a tree of short chains, the nearest nodes joined first, links followed either way; it isn't always the smallest tree, and its cost follows the size of the graph, not the number of keys. Only what the filters show is followed. Nodes that no link joins stay apart, and the sentence above the graph says so. When links join the highlighted nodes, all the other links fade, even those of a highlighted node; with a single node, or nodes that no link joins, the links of the highlighted nodes stay visible. A link counts between the two keys it names: a group has only the links given to the group itself.
- Each highlighted node has a pin, "highlighted" in its accessible name and in the list view, and is named in the sentence (the first six, then a count). A closed group stands for the nodes it holds: its pin and its name count them. The nodes in between have no pin: their names and the list view say "joins highlighted nodes", and the sentence names them, again six at most ("Joined through: POST /signup, POST /pay.").
- `frame` (`{ keys, id? }`) brings nodes into view, once per request. A request is new when its keys (in any order) or its `id` change, so an object written inline in JSX moves nothing when the app renders again; change `id` (a counter, say) to ask for the same nodes once the person has moved the view. `null` then the same request frames again.
- `frame` touches nothing else: not the selection, the focus, the filters or `expanded`. It opens no group: a node in a closed one is framed by that group. To frame nodes inside groups, change `expanded` in the same render: the graph is framed after the layout of the new state.
- Changing the keys is a new request even with the same `id`. When the keys come from data that can change by itself, keep the keys and `id` together in state, set when the person asks.
- The last request wins. A frame takes the place of a search pick, a focus or a group opened just before, even while they wait for a layout; one of those takes the place of an earlier frame. When both come in the same render, the frame wins: the app is answering what the person did. After a search pick the keyboard focus still goes to the node picked, or to the first framed node when a large graph doesn't draw the other.
- It zooms out as far as it takes to show every node, and never in past full size. When the graph mounts, or comes back from the list view, `frame` replaces the first view, unless the person has asked for something else since. It moves without animation then, on a large graph and under reduced motion.
- Keys that aren't in the graph, or whose kind is filtered out, are ignored by both. A frame of which nothing is drawn moves nothing and isn't kept for later: when the nodes arrive, change `id`.

**Together.** Filters come first: what they hide is neither highlighted, nor a way from one highlighted node to another, nor framed. `path` alone still looks in the whole graph, and names the nodes it goes through even when a filter hides them. `path` and `highlighted` add up: what is on either is lit, and each has its sentence. `focus` fades what is outside it, lit or not, but a highlighted node keeps its pin, and the links of the focused node don't fade. The selection changes none of them, and none of them changes the selection.

**Layout.**

- ELK's layered algorithm lays the graph out left to right in a Web Worker, loaded the first time a graph mounts, as its own chunk: the page stays responsive while a 2,000-node graph is placed.
- Without workers (tests, server rendering), a simpler layered layout stands in.
- Keep the positions `onLayout` gives and pass them back as `previousPositions` (keyed by node key): nodes that were there stay within a few pixels of where they were, new ones find a free place near their links, and groups only grow. When many nodes are new at once, the graph is laid out afresh.
- Children and links are sorted by key before layout, so the same graph always comes out the same.

**Accessibility.**

- The canvas is one tab stop. Arrow keys move between nodes by where they sit, Home and End go to the first and last, Space selects, Enter opens, plus and minus expand and collapse a group, Escape clears the focus then the selection.
- Each node's button is named by its label, kind, whether it is highlighted or joins highlighted nodes, status, what it holds and how many links it has. Selections, focus, paths and highlighted nodes are announced.
- On a large graph only the nodes in view are drawn. When the focused one leaves the view, the canvas holds the focus and an arrow key goes back to the node; after a `frame`, the focus goes to the first framed node instead, and so does the Tab key coming into the graph.
- The List view says the same thing as the graph, as nested lists: each node with its kind, status, badge, description and its links in sentences ("To Stripe (calls)"), and an Open button. It is the first view in a box narrower than 480 px.
- Faded nodes keep readable text; status is never told by colour alone.
- Zoom in, zoom out, fit, a minimap (hidden on phones) and full screen (Escape leaves it).

**Licence.** The layout worker bundles elkjs, used under the Eclipse Public License 2.0 (it is offered as `EPL-2.0 OR GPL-3.0-or-later`). Apps that serve CodeGraph serve elkjs unchanged; its source is at https://github.com/kieler/elkjs. See `THIRD_PARTY_NOTICES.md`.

**In an app:** `pnpm dlx shadcn@latest add @coreloom/code-graph` and import from `@/components/ui/code-graph`.
