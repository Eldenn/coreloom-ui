// Demo data for the CodeGraph stories: a small shop seen at three levels (system, application,
// module), its kinds and statuses, and a generated 2,000-node graph. Plain data, as an app would
// build it from its code map.
import {
  type CodeGraphEdge,
  type CodeGraphKinds,
  type CodeGraphNode,
  type CodeGraphStatuses,
  DEFAULT_CODE_GRAPH_KINDS,
} from '@/components/ui/code-graph'

const shopNodes: CodeGraphNode[] = [
  // System: the apps, the stores and the services outside.
  { key: 'app:web', label: 'web', kind: 'app', description: 'The storefront, a React app.' },
  { key: 'app:api', label: 'api', kind: 'app', description: 'The AdonisJS back end.' },
  { key: 'app:worker', label: 'worker', kind: 'app', description: 'Runs the queued jobs.' },
  { key: 'store:postgres', label: 'Postgres', kind: 'store', description: 'The main database.' },
  { key: 'store:redis', label: 'Redis', kind: 'store', description: 'Queues and cache.' },
  { key: 'ext:stripe', label: 'Stripe', kind: 'external', description: 'Card payments.' },
  { key: 'ext:postmark', label: 'Postmark', kind: 'external', description: 'Sends the emails.' },
  // Application: the business modules of the API.
  { key: 'mod:orders', label: 'Orders', kind: 'domain', parent: 'app:api', status: 'met' },
  { key: 'mod:billing', label: 'Billing', kind: 'domain', parent: 'app:api', status: 'partial' },
  { key: 'mod:accounts', label: 'Accounts', kind: 'domain', parent: 'app:api', status: 'met' },
  { key: 'mod:catalog', label: 'Catalog', kind: 'domain', parent: 'app:api', status: 'unknown' },
  // Module: what each module holds.
  {
    key: 'route:orders.list',
    label: 'GET /orders',
    kind: 'route',
    parent: 'mod:orders',
    status: 'met',
  },
  {
    key: 'route:orders.create',
    label: 'POST /orders',
    kind: 'route',
    parent: 'mod:orders',
    status: 'met',
    badge: '2 rules',
  },
  {
    key: 'route:orders.cancel',
    label: 'POST /orders/:id/cancel',
    kind: 'route',
    parent: 'mod:orders',
    status: 'missing',
    description: 'No check that the order is still open.',
  },
  { key: 'entity:order', label: 'Order', kind: 'entity', parent: 'mod:orders', status: 'met' },
  { key: 'table:orders', label: 'orders', kind: 'table', parent: 'mod:orders' },
  {
    key: 'route:billing.pay',
    label: 'POST /pay',
    kind: 'route',
    parent: 'mod:billing',
    status: 'partial',
    badge: '1 gap',
  },
  {
    key: 'job:billing.retry',
    label: 'RetryPayments',
    kind: 'job',
    parent: 'mod:billing',
    status: 'met',
  },
  { key: 'table:invoices', label: 'invoices', kind: 'table', parent: 'mod:billing' },
  {
    key: 'route:accounts.me',
    label: 'GET /me',
    kind: 'route',
    parent: 'mod:accounts',
    status: 'met',
  },
  {
    key: 'route:accounts.signup',
    label: 'POST /signup',
    kind: 'route',
    parent: 'mod:accounts',
    status: 'met',
  },
  { key: 'job:accounts.welcome', label: 'SendWelcome', kind: 'job', parent: 'mod:accounts' },
  { key: 'table:users', label: 'users', kind: 'table', parent: 'mod:accounts' },
  { key: 'route:catalog.list', label: 'GET /products', kind: 'route', parent: 'mod:catalog' },
  { key: 'table:products', label: 'products', kind: 'table', parent: 'mod:catalog' },
]

const shopEdges: CodeGraphEdge[] = [
  { from: 'app:web', to: 'route:orders.list', kind: 'calls' },
  { from: 'app:web', to: 'route:orders.create', kind: 'calls', count: 3 },
  { from: 'app:web', to: 'route:orders.cancel', kind: 'calls' },
  { from: 'app:web', to: 'route:billing.pay', kind: 'calls', count: 2 },
  { from: 'app:web', to: 'route:accounts.me', kind: 'calls', count: 4 },
  { from: 'app:web', to: 'route:accounts.signup', kind: 'calls' },
  { from: 'app:web', to: 'route:catalog.list', kind: 'calls', count: 5 },
  { from: 'route:orders.list', to: 'entity:order', kind: 'reads' },
  { from: 'route:orders.create', to: 'entity:order', kind: 'writes' },
  { from: 'route:orders.create', to: 'table:products', kind: 'reads' },
  { from: 'route:orders.cancel', to: 'entity:order', kind: 'writes' },
  { from: 'entity:order', to: 'table:orders', kind: 'maps' },
  { from: 'route:billing.pay', to: 'ext:stripe', kind: 'calls' },
  { from: 'route:billing.pay', to: 'table:invoices', kind: 'writes' },
  { from: 'route:billing.pay', to: 'entity:order', kind: 'reads' },
  { from: 'route:billing.pay', to: 'store:redis', kind: 'dispatches' },
  { from: 'app:worker', to: 'job:billing.retry', kind: 'runs' },
  { from: 'app:worker', to: 'job:accounts.welcome', kind: 'runs' },
  { from: 'job:billing.retry', to: 'ext:stripe', kind: 'calls' },
  { from: 'job:billing.retry', to: 'table:invoices', kind: 'writes' },
  { from: 'route:accounts.me', to: 'table:users', kind: 'reads' },
  { from: 'route:accounts.signup', to: 'table:users', kind: 'writes' },
  { from: 'route:accounts.signup', to: 'store:redis', kind: 'dispatches' },
  { from: 'job:accounts.welcome', to: 'ext:postmark', kind: 'calls' },
  { from: 'route:catalog.list', to: 'table:products', kind: 'reads' },
  { from: 'table:orders', to: 'store:postgres', kind: 'stored in' },
  { from: 'table:invoices', to: 'store:postgres', kind: 'stored in' },
  { from: 'table:users', to: 'store:postgres', kind: 'stored in' },
  { from: 'table:products', to: 'store:postgres', kind: 'stored in' },
]

/** Requirement verdicts, as an app's status layer would pass them. */
const shopStatuses: CodeGraphStatuses = {
  met: { label: 'Met', tone: 'success' },
  partial: { label: 'Partly met', tone: 'warning' },
  missing: { label: 'Not met', tone: 'danger' },
  unknown: { label: 'Not checked', tone: 'neutral' },
}

/** The default kinds plus one of the app's own. */
const shopKinds: CodeGraphKinds = {
  ...DEFAULT_CODE_GRAPH_KINDS,
}

/** A small deterministic random generator (no Math.random in stories). */
function seeded(seed: number) {
  let state = seed
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296
    return state / 4294967296
  }
}

const LEAF_KINDS = ['route', 'route', 'function', 'function', 'entity', 'table', 'job'] as const

/**
 * A graph of `total` nodes: apps holding modules holding routes, functions, entities, tables and
 * jobs, with links inside modules and some across them.
 */
function largeCodeGraph(total = 2000): { nodes: CodeGraphNode[]; edges: CodeGraphEdge[] } {
  const random = seeded(7)
  const nodes: CodeGraphNode[] = []
  const edges: CodeGraphEdge[] = []
  const apps = 4
  const modulesPerApp = 10
  const leavesPerModule = Math.max(
    1,
    Math.ceil((total - apps - apps * modulesPerApp) / (apps * modulesPerApp)),
  )
  const statuses = ['met', 'met', 'met', 'partial', 'missing', 'unknown']
  const leaves: string[] = []
  for (let a = 0; a < apps; a++) {
    const app = `app:${String(a)}`
    nodes.push({ key: app, label: `service-${String(a + 1)}`, kind: 'app' })
    for (let m = 0; m < modulesPerApp; m++) {
      const mod = `${app}/mod:${String(m)}`
      nodes.push({
        key: mod,
        label: `Module ${String(a + 1)}.${String(m + 1)}`,
        kind: 'domain',
        parent: app,
      })
      const own: string[] = []
      for (let l = 0; l < leavesPerModule && nodes.length < total; l++) {
        const kind = LEAF_KINDS[l % LEAF_KINDS.length] ?? 'function'
        const key = `${mod}/${kind}:${String(l)}`
        nodes.push({
          key,
          label: `${kind} ${String(a + 1)}.${String(m + 1)}.${String(l + 1)}`,
          kind,
          parent: mod,
          status: statuses[Math.floor(random() * statuses.length)],
        })
        if (own.length)
          edges.push({
            from: own[Math.floor(random() * own.length)] ?? key,
            to: key,
            kind: 'calls',
          })
        own.push(key)
        leaves.push(key)
      }
    }
  }
  // A few links across modules and apps: code has locality, most calls stay inside their module.
  for (let i = 0; i < total / 20; i++) {
    const from = leaves[Math.floor(random() * leaves.length)]
    const to = leaves[Math.floor(random() * leaves.length)]
    if (from && to && from !== to) edges.push({ from, to, kind: 'reads' })
  }
  return { nodes, edges }
}

export { largeCodeGraph, shopEdges, shopKinds, shopNodes, shopStatuses }
