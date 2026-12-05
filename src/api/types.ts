import type { z } from 'zod'
import type {
  dailyActivitySchema,
  progressPeriodSchema,
  progressSchema,
  topicProgressSchema,
} from './schemas'

export type Progress = z.infer<typeof progressSchema>
export type DailyActivity = z.infer<typeof dailyActivitySchema>
export type TopicProgress = z.infer<typeof topicProgressSchema>
export type ProgressPeriod = z.infer<typeof progressPeriodSchema>

export type ProgressApi = {
  getProgress: (
    period?: ProgressPeriod,
    signal?: AbortSignal,
  ) => Promise<Progress>
}
