# CodeGraph

> **Experimental.** This item may still change in a minor release, with an **Upgrading** note in the changelog. See [VERSIONING.md](https://github.com/Eldenn/coreloom-ui/blob/main/VERSIONING.md).

An architecture graph made from code, read at three levels: the system (apps, stores, outside services), an application (its business modules and their links, routes, jobs, tables) and a module (its entities and processes). Groups nest and collapse, a node's links can be shown alone, the path between two nodes lights up, and a status layer colours the nodes from data the app provides, such as requirement verdicts. It knows nothing of where the graph comes from: data in, events out, no fetching.

**The consumer provides** `nodes` and `edges`, and optionally `kinds`, `statuses`, `previousPositions`, `selected` / `defaultSelected` / `onSelect`, `focus` / `defaultFocus` / `onFocusChange`, `path`, `filters` / `defaultFilters` / `onFiltersChange`, `expanded` / `defaultExpanded` / `onExpandedChange`, `view` / `defaultView` / `onViewChange`, `onOpen`, `onLayout`, `height` (560), `minimap` (true), `label` and `className`.

- A node is `{ key, label, kind, parent?, status?, badge?, description? }`; `parent` puts it inside another node, which becomes a group. An edge is `{ from, to, kind, count? }`, between any two keys.
- `kinds` gives each kind a `label`, an `icon` (a Lucide icon) and a `shape` (`box`, `pill` or `frame`); it is merged over the default kinds: app, domain, module, route, job, entity, model, table, column, store, external, file and function, named in the locale.
- `statuses` gives each status key a `label` and a tone (`neutral`, `info`, `success`, `warning`, `danger`). A node with a status takes its colour and says it in words; a closed group takes the worst tone of what it holds; a legend counts the nodes of each status. The Status colours button turns the layer off.
- A closed group merges the links of everything inside it: one link per pair and direction, thicker with the count, and the count written on it. Groups open from the group's chevron, the node's panel, or plus and minus on the keyboard; `expanded` lists the open ones.
- Focus (Show its links only, in the panel of the selected node) fades every node that isn't linked to it; `path` (two keys) lights up the shortest chain of links between them and writes it out ("Path: web → POST /pay → Stripe"), or says there is none.
- Search (⌘K or Ctrl+K inside the graph, or the Search button) uses Command: it finds any node, even one inside a closed group, opens the groups around it, selects it and brings it into view.
- `filters.hiddenKinds` hides kinds (and what they hold); the Kinds menu sets it.
- Enter, a double click or Open on a node calls `onOpen(key)`: the app shows the node's code, in a Sheet for example.

**Layout.**

- ELK's layered algorithm lays the graph out left to right in a Web Worker, loaded the first time a graph mounts, as its own chunk: the page stays responsive while a 2,000-node graph is placed.
- Without workers (tests, server rendering), a simpler layered layout stands in.
- Keep the positions `onLayout` gives and pass them back as `previousPositions` (keyed by node key): nodes that were there stay within a few pixels of where they were, new ones find a free place near their links, and groups only grow. When many nodes are new at once, the graph is laid out afresh.
- Children and links are sorted by key before layout, so the same graph always comes out the same.

**Accessibility.**

- The canvas is one tab stop. Arrow keys move between nodes by where they sit, Home and End go to the first and last, Space selects, Enter opens, plus and minus expand and collapse a group, Escape clears the focus then the selection.
- Each node's button is named by its label, kind, status, what it holds and how many links it has. Selections, focus and paths are announced.
- The List view says the same thing as the graph, as nested lists: each node with its kind, status, badge, description and its links in sentences ("To Stripe (calls)"), and an Open button. It is the first view in a box narrower than 480 px.
- Faded nodes keep readable text; status is never told by colour alone.
- Zoom in, zoom out, fit, a minimap (hidden on phones) and full screen (Escape leaves it).

**Licence.** The layout worker bundles elkjs, used under the Eclipse Public License 2.0 (it is offered as `EPL-2.0 OR GPL-3.0-or-later`). Apps that serve CodeGraph serve elkjs unchanged; its source is at https://github.com/kieler/elkjs. See `THIRD_PARTY_NOTICES.md`.

**In an app:** `pnpm dlx shadcn@latest add @coreloom/code-graph` and import from `@/components/ui/code-graph`.
