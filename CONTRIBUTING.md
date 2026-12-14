# Contributing to Coreloom UI

Thanks for taking the time. Bug reports, fixes, guides and new components are all welcome.

Coreloom UI is a shadcn registry: `shadcn add @coreloom/<item>` copies our files into an app, where they
become that app's code. So every file has to read well on its own, and every change is described for
someone who already installed the item.

## Before you start

- **Bugs:** open an issue with the [bug form](https://github.com/Eldenn/coreloom-ui/issues/new?template=bug_report.yml).
  A small reproduction (a story, a StackBlitz, or the steps in the starter) gets it fixed fastest.
  To start one, [open the starter in StackBlitz](https://stackblitz.com/github/Eldenn/coreloom-ui/tree/main/starter):
  it has the theme and most components installed, and runs in the browser.
- **New components, blocks or props:** open a
  [request](https://github.com/Eldenn/coreloom-ui/issues/new?template=component_request.yml) first, so we
  agree on the API before you write it.
- **Security issues:** never in a public issue. See [`SECURITY.md`](./SECURITY.md).
- **Questions:** [Discussions](https://github.com/Eldenn/coreloom-ui/discussions).

Small fixes (a typo, a broken link, an obvious bug) can go straight to a pull request.

## Set up

You need Node 22 and pnpm. With [mise](https://mise.jdx.dev), `mise install` sets up both from
`mise.toml`; otherwise the pnpm version is pinned in `package.json` and `corepack enable` picks it up.

```bash
pnpm install                 # only installs versions published ≥ 14 days ago
pnpm storybook               # http://localhost:6006
```

The commands you will use most:

```bash
pnpm format                  # Prettier (CI runs format:check)
pnpm lint                    # ESLint, type-aware, zero warnings
pnpm typecheck               # library, stories and tests
pnpm test:unit               # Vitest
pnpm docs:check              # guides ↔ props
pnpm api:report              # after changing what an item exports (CI runs api:check)
pnpm storybook:build         # then: pnpm test (Playwright, against the build)
pnpm starter:sync            # after changing an item the starter uses
pnpm changeset               # describe your change for the CHANGELOG
```

Run one Playwright area instead of the whole suite while you work:

```bash
pnpm exec playwright test a11y interactions -g "Components/Forms/Select"
```

Visual baselines come only from CI's container; never commit screenshots taken on your machine. When
a change alters what renders, a maintainer runs the **Visual baselines** workflow on the pull
request's branch before merging (`main` only takes pull requests).

## Making a change

[`AGENTS.md`](./AGENTS.md) holds the full rules: they are what CI and review check, whether a person or a
coding agent writes the code. In short:

- **Tokens only** (no hex values or raw Tailwind palette), the `z-*` ladder for layers, the focus ring on
  every control, motion that respects `prefers-reduced-motion`.
- **Accessible by default:** a name for every control, everything works with the keyboard, focus is never
  lost, status is never in colour alone. axe runs on every story in both themes and four languages.
- **No hard-coded text:** add every string to the four locales (`en`, `fr`, `es`, `de`) in `src/lib/`.
- **Front-end only:** nothing in `src/` calls the network; async work is a callback the app provides.
- **A new component or block** comes with its `registry.json` item, stories for each state, a guide in
  `stories/guidelines/`, and tests for its behaviour.

## Changesets

Every pull request that changes what ships (`src/`, `registry.json`) has a changeset. Run
`pnpm changeset`, pick the bump, and write the entry for someone who installed the item, under `### Added`,
`Changed`, `Deprecated`, `Removed`, `Fixed` or `Security`, plus `### Upgrading` when they must do
something. Don't edit `CHANGELOG.md` or `version`: the release writes them.

```md
---
'@coreloom/ui': minor
---

### Added

- `MultiSelect`: several values from a list, chips in the trigger…

### Upgrading

- Re-install `@coreloom/i18n` with `--overwrite` first.
```

The sections are `### Added`, `Changed`, `Deprecated`, `Removed`, `Fixed`, `Security` and `Upgrading`;
without one, a `patch` goes under Fixed and a `minor` under Changed. A pull request that changes what
ships (`src/`, `registry.json`) fails the **Changesets** check without a changeset; for a change there
that nobody installing the item would notice, add an empty one with `pnpm changeset --empty`.

Changing a stable item's API follows [`VERSIONING.md`](./VERSIONING.md): renaming or removing
something is a major release, so deprecate it first and keep it working until then.

## Commits and pull requests

- Commit messages and pull request titles follow
  [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/):
  `feat(timeline): add a compact variant`, `fix(select): keep focus on the trigger after closing`.
  Pull requests are squash-merged, so the title becomes the commit on `main`.
- Branches are named `<type>/<short-description>`, such as `fix/select-focus`.
- Fill in the pull request template: what changed and why, how you checked it, and screenshots at
  1280 px and 390 px in dark and light when something renders differently.
- Keep a pull request to one change. A refactor goes in its own commit, separate from behaviour changes.

## CI

Every push and pull request runs the type check, the unit tests and Playwright on the built Storybook and
starter:

- **Accessibility:** axe on every story (dark, light, four languages, two accents) and every starter screen.
- **Visual:** a screenshot of every story in both themes, blocks also at phone width, compared with
  `tests/__screenshots__`. Baselines come from CI's container: after an intended visual change, run the
  **Visual baselines** workflow; it commits the new PNGs and re-runs the CI.
- **Interactions, guidelines and starter:** keyboard and pointer behaviour, every Guidelines page, and the
  starter end to end. The behaviour specs also run in Firefox and WebKit (Safari's engine).
- **Install:** every item is added with `shadcn add` to a new Next.js app and to a new Vite app,
  each then type-checked and built. In Next.js every module is imported from a Server Component; in
  Vite, with the template's strict TypeScript settings.
- **Security:** CodeQL on the code and the workflows (results under Security → Code scanning). Every
  action is pinned to a commit SHA; Dependabot opens a weekly pull request to move the pins.

`main` deploys to GitHub Pages only when everything passes. `build/build-site.sh` builds Storybook, the
registry (`/r/`), the design tokens in the DTCG format (`/tokens/`), `llms.txt` and the starter demo
(`/starter/`) twice: from the latest release at the root, and from `main` under `/next/`.

## Branch protection

`main` is protected by the ruleset in [`.github/rulesets/main.json`](./.github/rulesets/main.json):
changes arrive by pull request, squash-merged, with the **Registry & Storybook** checks green; nobody
force-pushes or deletes the branch. So the **Visual baselines** workflow runs on the pull request's
branch, never on `main`. The maintainer can merge a pull request whose checks didn't run (the Version
Packages one, without a `CHANGESETS_TOKEN`). After editing the file, apply it:

```bash
gh api -X PUT repos/Eldenn/coreloom-ui/rulesets/29501537 --input .github/rulesets/main.json
```

The checks are required by name: when the Playwright shards or a job's name change in
`registry.yml`, change the ruleset in the same pull request.

## Releasing

Releases are made with [Changesets](https://changesets.dev) by the **Release** workflow; nobody edits
`version` or the CHANGELOG by hand.

1. Pull requests merge into `main` with their changesets (`.changeset/*.md`).
2. On every push to `main` with changesets pending, the workflow opens or updates a **Version Packages**
   pull request: `pnpm version-packages` (`changeset version`, then `build/changelog.mjs`) bumps
   `version` in `package.json`, writes the `## [x.y.z] - date` section of `CHANGELOG.md` from the
   changesets — their sections merged in the house order — and deletes them. Review its wording there.
   The section's date is the day the pull request was last updated; correct it in the pull request if
   you merge on a later day.
3. Merge it. The workflow then sees a version without a tag: it checks out the commit that set the
   version, checks it against `package.json` and the CHANGELOG (`build/release-notes.mjs`), tags it
   `vx.y.z` (as `pnpm release` / `changeset git-tag` would) and publishes a GitHub release with that
   section as notes and the registry (`public/r/*.json`) and the tokens (`public/tokens/*.json`)
   attached, each with a build provenance attestation. A pushed tag doesn't start other workflows,
   so this happens in the same workflow.

The release only looks at `package.json`'s version on `main`: a version that is tagged but has no
release (a failed run, a deleted release) is released again from its tag; a version with a release is
left alone; pending changesets don't change any of this. So **Run workflow** on `main` is always a safe
retry.

**Release candidates**, before a major (1.0 had them). While `.changeset/pre.json` exists
(`pnpm changeset pre enter rc`), the Version Packages pull request bumps to a pre-release
(`2.0.0-rc.0`, then `rc.1`…) and merging it publishes a GitHub pre-release with its registry
attached, to pin and try. The site's root and the `@coreloom`
namespace stay on the last stable release; `/next/` serves `main` as always. `pnpm changeset pre exit`,
in a pull request, ends it: the next Version Packages pull request is the final version.

`pnpm changeset status --verbose` shows the next version and the changesets that will go into it. Run
`pnpm version-packages` yourself only to preview the CHANGELOG, and don't commit the result: the
Version Packages pull request is where the version is bumped.

The repository needs, in **Settings → Actions → General → Workflow permissions**, "Read and write
permissions" and **Allow GitHub Actions to create and approve pull requests**. Pull requests opened and
pushed with the workflow's own token don't run CI; to have CI on the Version Packages pull request
(needed if `main` requires status checks), add a `CHANGESETS_TOKEN` secret: a fine-grained token (or a
GitHub App's) with Contents and Pull requests read and write on this repository. The workflow uses it
both to check out (the branch is pushed with the checkout's credentials) and to open the pull request.

## License

By contributing, you agree that your contributions are licensed under the project's
[MIT License](./LICENSE), the same license the project is distributed under.

Everyone taking part follows the [Code of Conduct](./CODE_OF_CONDUCT.md).
