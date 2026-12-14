import type { Meta, StoryObj } from '@storybook/react-vite'

import { HighlightedCodeViewer } from '@/components/ui/highlighted-code-viewer'

const component = `import * as React from 'react'

/**
 * The value, once it has stopped changing for \`delay\` ms.
 * Useful for a search field.
 */
export function useDebounced<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = React.useState(value)
  React.useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(id)
  }, [value, delay])
  return debounced
}

export function Greeting({ name }: { name: string }) {
  const message = \`Hello,
  \${name}!\`
  return <p className="greeting">{message}</p>
}
`

const query = `-- Projects a member can open, newest first
SELECT p.id, p.name, count(d.id) AS diagrams
FROM projects p
JOIN memberships m ON m.project_id = p.id
LEFT JOIN diagrams d ON d.project_id = p.id
WHERE m.user_id = $1 AND p.archived = false
GROUP BY p.id
ORDER BY p.created_at DESC
LIMIT 20;`

const python = `"""Seed the demo workspace.

Run once after a migration.
"""
from datetime import date


def seed(db, *, today: date) -> int:
    count = 0
    for name in ("Atlas", "Borealis"):
        db.insert("projects", {"name": name, "created": today})
        count += 1
    return count
`

const config = `{
  "name": "@acme/app",
  "private": true,
  "scripts": { "dev": "vite", "build": "tsc -b && vite build" },
  "engines": { "node": ">=22" }
}`

const styles = `/* Cards in the grid */
.card {
  border: 1px solid var(--border);
  border-radius: 0.5rem;
  padding: 16px;
}`

const page = `<!doctype html>
<html lang="en">
  <!-- The shell; the app mounts in #root -->
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>`

const readme = `# Acme app

Start it with **pnpm dev**, then open [localhost](http://localhost:5173).

- \`src/routes\`: one file per screen
- \`src/lib\`: helpers`

const log = `2026-10-14T08:02:11Z INFO  server listening on :8080
2026-10-14T08:03:41Z ERROR POST /api/export 500: timeout waiting for the export worker`

const meta = {
  title: 'Components/Data display/Highlighted code viewer',
  component: HighlightedCodeViewer,
  tags: ['autodocs'],
  args: { code: component, language: 'tsx', title: 'use-debounced.tsx' },
  argTypes: {
    language: {
      control: 'select',
      options: [
        'typescript',
        'tsx',
        'javascript',
        'json',
        'css',
        'html',
        'markdown',
        'python',
        'sql',
        'text',
      ],
    },
    wrap: { control: 'boolean' },
    lineNumbers: { control: 'boolean' },
  },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'CodeViewer with syntax colours, in the colours of CodeEditor. The consumer provides `code` and a `language` (TypeScript, TSX, JavaScript, JSX, JSON, CSS, HTML, Markdown, Python or SQL, by name or extension), plus every CodeViewer prop. The grammar loads on first use; other languages stay plain text.',
      },
    },
  },
} satisfies Meta<typeof HighlightedCodeViewer>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: (args) => <HighlightedCodeViewer {...args} className="max-w-2xl" highlight="8-14" />,
}

export const Languages: Story = {
  render: () => (
    <div className="grid max-w-5xl gap-6 lg:grid-cols-2">
      <HighlightedCodeViewer code={query} language="sql" title="projects.sql" />
      <HighlightedCodeViewer code={python} language="python" title="seed.py" />
      <HighlightedCodeViewer code={config} language="json" title="package.json" />
      <HighlightedCodeViewer code={styles} language="css" title="card.css" />
      <HighlightedCodeViewer code={page} language="html" title="index.html" />
      <HighlightedCodeViewer code={readme} language="md" title="README.md" />
    </div>
  ),
}

export const ExcerptWrapped: Story = {
  render: () => (
    <HighlightedCodeViewer
      className="max-w-md"
      code={component}
      language="tsx"
      title="use-debounced.tsx"
      startLine={120}
      highlight="127-128"
      defaultWrap
    />
  ),
}

export const UnknownLanguage: Story = {
  render: () => <HighlightedCodeViewer className="max-w-2xl" code={log} language="server.log" />,
}

export const French: Story = {
  globals: { locale: 'fr' },
  render: () => (
    <HighlightedCodeViewer className="max-w-2xl" code={query} language="sql" highlight="6" />
  ),
}
