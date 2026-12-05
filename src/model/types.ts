import type { Progress } from '../api/types'

export type ProgressState =
  | { kind: 'loading' }
  | { kind: 'ready'; progress: Progress }
  | { kind: 'error'; message: string }
