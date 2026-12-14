<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="brand/logo/coreloom-horizontal-dark.svg">
    <img src="brand/logo/coreloom-horizontal-light.svg" alt="Coreloom" height="72">
  </picture>
</p>

<p align="center">
  React components and blocks on <a href="https://ui.shadcn.com">shadcn/ui</a>, in the Coreloom look.<br>
  Installed with the shadcn CLI, so the code is yours.
</p>

<p align="center">
  <a href="https://eldenn.github.io/coreloom-ui/">Storybook</a> ·
  <a href="https://eldenn.github.io/coreloom-ui/starter/">Starter demo</a> ·
  <a href="https://eldenn.github.io/coreloom-ui/r/registry.json">Registry</a> ·
  <a href="https://eldenn.github.io/coreloom-ui/tokens/coreloom.resolver.json">Design tokens</a> ·
  <a href="./CHANGELOG.md">Changelog</a> ·
  <a href="./ROADMAP.md">Roadmap</a>
</p>

<p align="center">
  <a href="https://github.com/Eldenn/coreloom-ui/actions/workflows/registry.yml"><img src="https://github.com/Eldenn/coreloom-ui/actions/workflows/registry.yml/badge.svg?branch=main" alt="CI status"></a>
  <a href="https://github.com/Eldenn/coreloom-ui/releases"><img src="https://img.shields.io/github/v/release/Eldenn/coreloom-ui?label=release" alt="Latest release"></a>
  <a href="./LICENSE"><img src="https://img.shields.io/github/license/Eldenn/coreloom-ui" alt="MIT license"></a>
</p>

<p align="center">
  <picture><source media="(prefers-color-scheme: dark)" srcset="tests/__screenshots__/blocks-ai-chat--with-header-and-generative-ui--dark.png"><img src="tests/__screenshots__/blocks-ai-chat--with-header-and-generative-ui--light.png" alt="The chat block: a tool call rendered as a list of deployments, then the answer and the prompt input with its model picker" width="880"></picture>
</p>

---

- **180 components** on Radix and Tailwind CSS v4: forms and every kind of input (dates, money, phone,
  masks, tags, colour, signature), overlays, navigation, tables (sorting, server-driven or virtual),
  data display, charts on Recharts, a code editor (CodeMirror), a rich text editor (Tiptap) with an
  optional AI panel, a workflow node editor (React Flow), UML and Mermaid / PlantUML diagrams, and
  motion (reveals, text effects, marquee, the logo loader).
- **AI pieces**: prompt input, Markdown output with citations, reasoning, tool calls and tool forms,
  agent plans, model picker, context meter, agent avatars. They read the AI SDK's `UIMessage` as is,
  without depending on it or on any API.
- **65 blocks** for whole screens:
  - **App:** app shell, auth, settings, team, billing, API keys, webhooks, security, notifications,
    dashboard, data list, kanban, calendar, Gantt roadmap, inbox, file manager, spreadsheet,
    onboarding, error pages.
  - **AI:** chat with history, edits and branches, a floating chat widget, an artifact panel, agents,
    agent teams and builder, runs and traces, replays, evaluations, a prompt manager, a playground, a
    knowledge base and a voice agent.
  - **Developer tools:** IDE, code review, API "Try it", SQL explorer, terminal, pipeline runs,
    environment variables, feature flags, version history, workflow builder, diagram editor and
    workspace, form builder.
  - **Public site:** marketing, showcase, pricing, plan comparison, testimonials, changelog, blog,
    newsletter, cookie banner, status page, docs, booking and a light shop.
- **Dark and light** themes, cyan plus four accent presets and two surface presets, every pairing
  WCAG AA. Axe runs on every story in CI.
- **English, French, Spanish and German** for every built-in string.
- **Forms** on TanStack Form with zod (or any Standard Schema), and a form builder that renders JSON.
- **VS Code extensions:** `@coreloom/vscode` maps the theme onto the editor's colours in a webview
  (light, dark, high contrast), with helpers for state and messages; [`examples/vscode-webview`](./examples/vscode-webview)
  is a working extension.
- **A starter** on Vite + TanStack Router, Query and Form, with every screen wired and no backend needed.
- **A stable API** from 1.0: what [`VERSIONING.md`](./VERSIONING.md) covers only changes in a major
  release. Every block and the heavier components are marked experimental while they settle.

## A few of the blocks

<table>
  <tr>
    <td width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="tests/__screenshots__/blocks-ai-agent-teams--default--dark.png"><img src="tests/__screenshots__/blocks-ai-agent-teams--default--light.png" alt="Agent teams: a graph of agents, who delegates to whom, and the selected agent"></picture><br><sub><b>Agent teams</b></sub></td>
    <td width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="tests/__screenshots__/blocks-developer-ide--with-terminal--dark.png"><img src="tests/__screenshots__/blocks-developer-ide--with-terminal--light.png" alt="IDE: file explorer, code editor with tabs, and a terminal"></picture><br><sub><b>IDE</b></sub></td>
  </tr>
  <tr>
    <td width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="tests/__screenshots__/blocks-developer-code-review--default--dark.png"><img src="tests/__screenshots__/blocks-developer-code-review--default--light.png" alt="Code review: a file tree and unified diffs"></picture><br><sub><b>Code review</b></sub></td>
    <td width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="tests/__screenshots__/blocks-workflow-workflow-builder--default--dark.png"><img src="tests/__screenshots__/blocks-workflow-workflow-builder--default--light.png" alt="Workflow builder: nodes joined by edges on a canvas, with a minimap"></picture><br><sub><b>Workflow builder</b></sub></td>
  </tr>
  <tr>
    <td width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="tests/__screenshots__/blocks-inbox--default--dark.png"><img src="tests/__screenshots__/blocks-inbox--default--light.png" alt="Inbox: a list of conversations and the open thread with an internal note"></picture><br><sub><b>Inbox</b></sub></td>
    <td width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="tests/__screenshots__/blocks-app-shell--overview--dark.png"><img src="tests/__screenshots__/blocks-app-shell--overview--light.png" alt="App shell: sidebar, breadcrumb, search and a row of stat cards"></picture><br><sub><b>App shell</b></sub></td>
  </tr>
</table>

Every component and block, in every state, in both themes:
[open Storybook](https://eldenn.github.io/coreloom-ui/), or try the
[starter demo](https://eldenn.github.io/coreloom-ui/starter/). The pictures here are the visual-test
baselines CI takes of the stories, so they follow your GitHub theme and are never out of date.

## Quick start

Coreloom UI is built on Radix. In a new project, pick the Radix base when you set shadcn up
(`pnpm dlx shadcn@latest init --base radix`): with a Base UI style (`base-*` in `components.json`),
the CLI rewrites the components as it installs them and they stop compiling.

Step by step for a new app, the way CI checks it on every change:
[Vite](https://eldenn.github.io/coreloom-ui/storybook/?path=/docs/getting-started-vite--docs) or
[Next.js](https://eldenn.github.io/coreloom-ui/storybook/?path=/docs/getting-started-next-js--docs).
Not sure which item you need? See
[Choose a component](https://eldenn.github.io/coreloom-ui/storybook/?path=/docs/getting-started-choose-a-component--docs).
Coming from 0.x: [Moving to 1.0](./MIGRATING.md).

Add the registry to your project once:

```bash
pnpm dlx shadcn@latest registry add @coreloom=https://eldenn.github.io/coreloom-ui/r/{name}.json
```

Install what you need:

```bash
pnpm dlx shadcn@latest add @coreloom/all         # theme, fonts, utils and every light component
pnpm dlx shadcn@latest add @coreloom/charts      # + Recharts charts (or editors, node-editor, or everything)
pnpm dlx shadcn@latest add @coreloom/dialog      # or one at a time (pulls its dependencies)
pnpm dlx shadcn@latest add @coreloom/app-shell   # or a whole screen: auth, settings, dashboard…
```

The theme installs into `src/styles/coreloom/`. At the top of your global CSS (`src/index.css` with
Vite; with Next.js, `src/app/globals.css`, where the paths start with `../styles/`), replacing the
colour block `shadcn init` wrote:

```css
@import 'tailwindcss';
@import 'tw-animate-css';
@import './styles/coreloom/fonts.css';
@import './styles/coreloom/tokens.css';
@import './styles/coreloom/theme.css';
@import './styles/coreloom/accents.css'; /* optional: accent presets */
@import './styles/coreloom/surfaces.css'; /* optional: surface presets (mineral, bone) */
```

Then wrap the app in `<TooltipProvider>` and render one `<Toaster />`. Using a router? Hand the blocks
its link once with `<CoreloomLinkProvider component={Link}>` (Next.js's `Link` fits as is; for TanStack
Router, copy [`router-link.tsx`](./starter/src/components/router-link.tsx)). The starter shows the rest
wired up: the theme script in `index.html`, the language provider, the theme and accent menus.

### Or start from the starter

```bash
pnpm dlx degit Eldenn/coreloom-ui/starter my-app && cd my-app && pnpm install && pnpm dev
```

A Vite + TanStack Router / Query / Form app with sign-in, sign-up, password reset, dashboard, projects,
deployments, settings, error pages, and AI screens (assistant, agents, runs, knowledge base,
playground). Demo data is local; [`starter/README.md`](./starter/README.md) says
where to plug in your API.

What an item costs an app (its JavaScript and npm packages, gzipped, React excluded) is in
[`r/sizes.json`](https://eldenn.github.io/coreloom-ui/r/sizes.json). `all` leaves out the components
built on large libraries (Recharts, Tiptap, CodeMirror, React Flow): add `charts`, `editors` or
`node-editor` when you need them.

### Releases, pinning and `next`

The namespace above serves the **latest release**: it only changes when a new version is published, and
each one says what to do under **Upgrading** in the [changelog](./CHANGELOG.md). Storybook, the guides
and `llms.txt` at the same address match it.

To try what the next release holds, `main` is published under `/next/` (registry, Storybook and starter):

```bash
pnpm dlx shadcn@latest add https://eldenn.github.io/coreloom-ui/next/r/dialog.json
```

To stay on one version, point the namespace at its GitHub release:

```json
"registries": { "@coreloom": "https://github.com/Eldenn/coreloom-ui/releases/download/vX.Y.Z/{name}.json" }
```

Every file attached to a release has a build provenance attestation: it proves the file was built by
this repository's release workflow from the tagged commit. Check one you downloaded with the GitHub
CLI:

```bash
gh attestation verify dialog.json --repo Eldenn/coreloom-ui
```

Review with `shadcn add … --diff` before `--overwrite`: installed files are yours.

### With AI assistants

[`llms.txt`](https://eldenn.github.io/coreloom-ui/llms.txt) lists every item with its install name and
a link to its guide (when to use it, props, accessibility rules);
[`llms-full.txt`](https://eldenn.github.io/coreloom-ui/llms-full.txt) has all the guides in one file.
Give either to your assistant as context.

To let an assistant browse, search and install `@coreloom/*` items itself, add the namespace to
`components.json` (as above) and turn on shadcn's MCP server in the app:

```bash
pnpm dlx shadcn@latest mcp init --client claude   # or cursor, vscode, codex, opencode
```

Any other MCP client: add a stdio server that runs `npx shadcn@latest mcp` from the app's root (the
folder with `components.json`, which is where the server finds the `@coreloom` namespace):

```json
{ "mcpServers": { "shadcn": { "command": "npx", "args": ["shadcn@latest", "mcp"] } } }
```

Then ask in plain words: "add the Coreloom chat block and wire it to useChat", "which Coreloom
component is a date range picker?". Each item's description ends with a link to its guide, and every
Storybook story file is published as a `*-demo` example item (`button-demo`, `overlays-demo`,
`ai-chat-demo`…), so the assistant can read the rules and real usage code before writing any. The
starter ships with the server configured (`.mcp.json`).

To make coding agents follow the design system on every change, not only when they use the MCP
server, install the rules at the app's root:

```bash
pnpm dlx shadcn@latest add @coreloom/rules   # writes AGENTS.md (asks before replacing yours)
```

`AGENTS.md` is read by Codex, Cursor, Copilot and most agents; for Claude Code, add `@AGENTS.md` to the
app's `CLAUDE.md`. Edit it to fit the app.

Without a local project (claude.ai in the browser, or just to read the docs), two remote options need
no setup on our side; they read the docs and code but can't install items:

- [GitMCP](https://gitmcp.io), a free third-party service that serves a public repository as a remote
  MCP server and reads `llms.txt` first: add `https://gitmcp.io/Eldenn/coreloom-ui` as a custom
  connector (claude.ai: Settings → Connectors), or
  `claude mcp add --transport http coreloom https://gitmcp.io/Eldenn/coreloom-ui` in Claude Code.
- GitHub's own MCP server, if your assistant already has it: point it at `Eldenn/coreloom-ui`
  (guides in `stories/guidelines/`, usage in `stories/`, items in `registry.json`).

## What's in the repo

| Path                 | What                                                                                                                 |
| -------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `src/components/ui/` | The components. shadcn's code and APIs, Coreloom's look.                                                             |
| `src/components/`    | Block parts, installed with their block (`auth` → `login-form.tsx`, `signup-form.tsx`…).                             |
| `src/styles/`        | `tokens.css` (from the design system), `theme.css` (the shadcn mapping), `fonts.css`, `accents.css`, `surfaces.css`. |
| `src/lib/`           | `i18n.tsx` (English and French), `i18n-es.tsx`, `i18n-de.tsx`, `ai.ts`, `link.tsx`, `utils.ts`, the UML parsers.     |
| `registry.json`      | The registry's items. `pnpm registry:build` writes `public/r/`.                                                      |
| `api/`               | Every item's public API, written by `pnpm api:report` and checked in CI.                                             |
| `starter/`           | The starter app. `pnpm starter:sync` refreshes its copies of the components.                                         |
| `stories/`           | Storybook: a story per component and block, and a Guidelines page for each.                                          |
| `tests/`, `unit/`    | Playwright (a11y, visual, interactions, guidelines, starter) and Vitest.                                             |
| `brand/logo/`        | The Coreloom logo: symbol, lockups, tile, one-colour versions and usage rules.                                       |
| `build/`             | Scripts: the design-system bundle, accent presets, DTCG tokens, release notes, starter sync.                         |
| `design-system/`     | The design system's component cards and page templates (see its README).                                             |
| `examples/`          | `vscode-webview`: a VS Code extension whose webview uses the components.                                             |

## Versioning

Semantic Versioning, with the API it covers spelled out in [`VERSIONING.md`](./VERSIONING.md): item
names, exports, props, tokens and message keys. Items marked **experimental** (every block, and the heavier
components: the rich text editor, UML diagrams, the node editor, the terminal, the form renderer)
may still change in a minor release; their guides say so. Deprecated APIs keep working until the next major.
Upgrading from 0.x: [`MIGRATING.md`](./MIGRATING.md). What comes next: [`ROADMAP.md`](./ROADMAP.md).

## Conventions

- **No shadcn colour variables.** Coreloom already uses `--accent`, `--border` and `--radius-*` for its own
  tokens, so `theme.css` maps the utilities in `@theme inline`. `bg-primary` is the cyan; `bg-accent` is
  shadcn's hover surface.
- **Layers** use the `z-*` ladder (`z-(--z-modal)`, `z-(--z-popover)`, `z-(--z-toast)`, `z-(--z-tooltip)`),
  never a raw z-index.
- **Focus** is always the 3 px `ring-ring` (3:1 on every surface). Invalid fields set `aria-invalid`. Inputs
  outline in `border-input`. `text-faint-foreground` is for disabled text only.
- **Motion** respects `prefers-reduced-motion`.
- **Text** never hard-coded: read it from `useCoreloomI18n().messages`, add the key in every language, let
  a prop override it.
- **Variants** follow shadcn's names, plus `success` / `warning` on Badge and Alert and `accent` on Card.
- **React 19** (refs as props), like current shadcn.

## Develop

Node and pnpm are pinned in `mise.toml` (`mise install`); pnpm is also pinned in `package.json`
(`corepack enable`).

```bash
pnpm install
pnpm storybook          # http://localhost:6006
pnpm lint && pnpm typecheck && pnpm test:unit
pnpm storybook:build && pnpm test   # Playwright: accessibility, visual, interactions
```

[`CONTRIBUTING.md`](./CONTRIBUTING.md) has the rest: every command, what CI checks, how to write a
changeset and how releases are made. [`AGENTS.md`](./AGENTS.md) holds the rules that CI and review
enforce, for people and coding agents alike.

## Contributing

Bug reports, fixes and new components are welcome: [`CONTRIBUTING.md`](./CONTRIBUTING.md) says how to
set up, what CI checks and how to write a changeset. Everyone taking part follows the
[Code of Conduct](./CODE_OF_CONDUCT.md). Report vulnerabilities privately, as
[`SECURITY.md`](./SECURITY.md) explains.

## License

MIT, see [`LICENSE`](./LICENSE). The components are derived from shadcn/ui (MIT, © 2023 shadcn): see
[`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md). The Coreloom logo isn't covered by the license:
see [`brand/logo/README.md`](./brand/logo/README.md).
