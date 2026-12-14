// Demo data for the stories of a C4 view linked to a shared model: the elements of an internet
// banking project's model (people, systems, containers, the relations between them) and a
// container view that shows only some of them, so the palette has elements to add.
import type { DiagramModelElement } from '@/components/diagram-editor'

/** The project's model, as an app would hand it to the Diagram Editor's palette. */
export const bankingModel: DiagramModelElement[] = [
  {
    id: 'customer',
    kind: 'person',
    label: 'Personal customer',
    relations: [{ to: 'spa', label: 'Uses', technology: 'HTTPS' }],
  },
  {
    id: 'staff',
    kind: 'person',
    label: 'Back-office staff',
    relations: [{ to: 'admin', label: 'Uses' }],
  },
  { id: 'banking', kind: 'system', label: 'Internet banking' },
  {
    id: 'spa',
    kind: 'container',
    label: 'Single-page app',
    technology: 'React',
    parent: 'banking',
    relations: [{ to: 'api', label: 'Calls', technology: 'JSON/HTTPS' }],
  },
  {
    id: 'admin',
    kind: 'container',
    label: 'Back-office app',
    technology: 'React',
    parent: 'banking',
    relations: [{ to: 'api', label: 'Calls', technology: 'JSON/HTTPS' }],
  },
  {
    id: 'api',
    kind: 'container',
    label: 'API',
    technology: 'Go',
    parent: 'banking',
    relations: [
      { to: 'db', label: 'Reads and writes', technology: 'SQL' },
      { to: 'events', label: 'Publishes to' },
      { to: 'core', label: 'Uses', technology: 'XML/HTTPS' },
    ],
  },
  {
    id: 'db',
    kind: 'container',
    label: 'Database',
    technology: 'PostgreSQL',
    shape: 'database',
    parent: 'banking',
  },
  {
    id: 'events',
    kind: 'container',
    label: 'Events',
    technology: 'Kafka',
    shape: 'queue',
    parent: 'banking',
  },
  { id: 'core', kind: 'system', label: 'Core banking', external: true },
  {
    id: 'mail',
    kind: 'system',
    label: 'E-mail system',
    technology: 'Microsoft Exchange',
    external: true,
  },
]

/** A container view with the customer, the app and the API: the rest of the model is left to add. */
export const bankingViewText = `C4Container
  title Internet banking: containers
  Person(customer, "Personal customer")
  System_Boundary(banking, "Internet banking") {
    Container(spa, "Single-page app", "React")
    Container(api, "API", "Go")
  }
  System_Ext(core, "Core banking")
  Rel(customer, spa, "Uses", "HTTPS")
  Rel(spa, api, "Calls", "JSON/HTTPS")
  Rel(api, core, "Uses", "XML/HTTPS")`

/** The ids of a view's elements that are in the model: what an app passes as `linked`. */
export function linkedIn(ids: readonly string[]): string[] {
  const keys = new Set(bankingModel.map((e) => e.id))
  return ids.filter((id) => keys.has(id))
}
