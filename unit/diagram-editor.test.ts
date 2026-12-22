// The Diagram Editor's breadcrumb row, in its server-rendered markup.
import { createElement, type ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { DiagramEditor } from '@/components/diagram-editor'
import { TooltipProvider } from '@/components/ui/tooltip'

const html = (breadcrumb: ReactNode) =>
  renderToStaticMarkup(
    createElement(TooltipProvider, null, createElement(DiagramEditor, { breadcrumb })),
  )

describe('DiagramEditor breadcrumb', () => {
  it('has its row above the top bar', () => {
    expect(html('Banking › Containers')).toContain('data-slot="diagram-editor-breadcrumb"')
  })

  it('leaves no empty row when the app has none (null)', () => {
    expect(html(null)).not.toContain('diagram-editor-breadcrumb')
  })
})
