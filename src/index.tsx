import { assertNanoContext, nanoElementSchema } from '@skillsprint/contracts'
import type { NanoContext, NanoInstance } from '@skillsprint/contracts'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import type { Root } from 'react-dom/client'
import { createDemoApiForUrl, isDemoApi } from './api/demoApi'
import { createProgressApi } from './api/progressApi'
import { StyleScope } from './styles/StyleScope'
import { ProgressScreen } from './ui/ProgressScreen/ProgressScreen'

export const contractVersion = 1 as const

export function mount(
  element: HTMLElement,
  context: NanoContext,
): NanoInstance {
  const host = nanoElementSchema.parse(element)
  assertNanoContext(context)
  const demo = isDemoApi(context.apiBaseUrl)
  const api = demo
    ? createDemoApiForUrl(context.apiBaseUrl)
    : createProgressApi(context.apiBaseUrl)
  const standalone = context.basePath === '/'
  const container = host.ownerDocument.createElement('div')
  const target = host.ownerDocument.createElement('div')
  const content = host.ownerDocument.createElement('div')
  container.dataset.skillsprintProgress = ''
  target.hidden = true
  target.dataset.progressStyles = ''
  container.append(target, content)
  host.append(container)

  let root: Root | undefined
  let disposed = false
  function unmount() {
    if (disposed) return
    disposed = true
    try {
      root?.unmount()
    } finally {
      container.remove()
    }
  }

  try {
    const reactRoot = createRoot(content)
    root = reactRoot
    flushSync(() =>
      reactRoot.render(
        <StyleScope target={target}>
          <ProgressScreen
            api={api}
            context={context}
            demo={demo}
            standalone={standalone}
          />
        </StyleScope>,
      ),
    )
    return { unmount }
  } catch (error) {
    unmount()
    throw error
  }
}
