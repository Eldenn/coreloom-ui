// Coreloom UI — CodeGraph layout worker. Runs ELK's layered layout and the stabilisation off the
// main thread, so a graph of thousands of nodes never freezes the page. CodeGraph starts it with
// `new Worker(new URL('./code-graph-layout.worker.ts', import.meta.url), { type: 'module' })`,
// which Vite, webpack 5 and Next.js bundle as a separate chunk loaded only when a graph mounts.
// ELK (elkjs) is under the Eclipse Public License 2.0: see THIRD_PARTY_NOTICES.md.
import ELK from 'elkjs/lib/elk.bundled.js'

import {
  type CodeGraphLayoutRequest,
  type CodeGraphLayoutResponse,
  layoutWithElk,
} from '@/components/ui/code-graph-layout'

// elk.bundled.js runs ELK in this thread (its own "fake worker"), which is what we want here.
const elk = new ELK()

// Set after the import: ELK's bundle installs its own message handler when it loads in a worker.
self.onmessage = (event: MessageEvent<CodeGraphLayoutRequest>) => {
  const { id } = event.data
  layoutWithElk(elk, event.data).then(
    (boxes) => {
      const response: CodeGraphLayoutResponse = { id, boxes }
      self.postMessage(response)
    },
    (error: unknown) => {
      const response: CodeGraphLayoutResponse = { id, error: String(error) }
      self.postMessage(response)
    },
  )
}
