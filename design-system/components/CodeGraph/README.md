# Code Graph

An architecture graph made from code: apps, stores and outside services; the business modules inside an app and their links; the routes, jobs, entities and tables inside a module. Groups nest and collapse, their links merging into one thicker link with the count written on it. Experimental.

**`CodeGraph` takes** `nodes` (key, label, kind, and optionally parent, status, badge, description) and `edges` (from, to, kind, count), plus optionally `kinds` (label, icon, shape per kind, over the defaults), `statuses` (label and tone per status: the status layer), `previousPositions` / `onLayout` to keep the layout stable, `selected`, `focus`, `path` (two keys), `highlighted` (nodes that stand out, with the links that join them), `frame` (`{ keys, id }`: nodes brought into view), `filters`, `expanded`, `view`, `onOpen`, `height`, `minimap` and `label`.

- Focus on a node's links, the path between two nodes written out, search with ⌘K, kind filters, a status legend.
- One tab stop; arrow keys move between nodes, Space selects, Enter opens, plus and minus expand and collapse, Escape clears. The List view says the same in text.
- Laid out by ELK in a Web Worker (elkjs, under EPL-2.0); in this bundle, where no worker chunk is served, a simpler layered layout stands in.

**In an app:** `pnpm dlx shadcn@latest add @coreloom/code-graph`.

_All parts are on `window.CoreloomUIDesignSystem_ff5f32`._
