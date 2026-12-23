import { useEffect, useState } from 'react'
import { getProgressError } from '../api/errors'
import type { ProgressApi, ProgressPeriod } from '../api/types'
import type { ProgressState } from './types'

export function useProgress(api: ProgressApi, period?: ProgressPeriod) {
  const [state, setState] = useState<ProgressState>({ kind: 'loading' })
  const [attempt, setAttempt] = useState(0)
  const { from, to } = period ?? {}

  useEffect(() => {
    const refresh = () => setAttempt((value) => value + 1)
    window.addEventListener('skillsprint:progress', refresh)
    return () => window.removeEventListener('skillsprint:progress', refresh)
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    setState({ kind: 'loading' })
    void api.getProgress({ from, to }, controller.signal).then(
      (progress) => {
        if (!controller.signal.aborted) setState({ kind: 'ready', progress })
      },
      (error: unknown) => {
        if (!controller.signal.aborted)
          setState({ kind: 'error', message: getProgressError(error) })
      },
    )
    return () => controller.abort()
  }, [api, from, to, attempt])

  return { state, retry: () => setAttempt((value) => value + 1) }
}
