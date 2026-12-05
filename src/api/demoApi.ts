import { dateInTimeZone, dayMs, shiftDate } from '../model/dates'
import { ProgressHttpError } from './errors'
import { progressPeriodSchema, progressSchema } from './schemas'
import type { Progress, ProgressApi } from './types'

type DemoScenario = 'sample' | 'empty' | 'error'
export const demoApiBaseUrl = 'demo://progress'

export function isDemoApi(apiBaseUrl: string) {
  return (
    apiBaseUrl === demoApiBaseUrl ||
    apiBaseUrl === demoApiBaseUrl + '/empty' ||
    apiBaseUrl === demoApiBaseUrl + '/error'
  )
}

export function createDemoApi(
  scenario: DemoScenario = 'sample',
  now = new Date(),
): ProgressApi {
  const timezone = 'Europe/Moscow'
  const today = dateInTimeZone(now, timezone)
  const attempts = [8, 12, 7, 10, 9, 6, 5]
  const currentWeek = new Map(
    attempts.map((count, index) => [shiftDate(today, index - 6), count]),
  )
  const empty = scenario === 'empty'
  const topics = empty
    ? []
    : [
        { topic: 'JavaScript', attempts: 50, correct_attempts: 41 },
        { topic: 'React', attempts: 25, correct_attempts: 17 },
        { topic: 'TypeScript', attempts: 24, correct_attempts: 13 },
        { topic: 'Архитектура', attempts: 18, correct_attempts: 7 },
      ]
  const total = topics.reduce((sum, topic) => sum + topic.attempts, 0)
  const correct = topics.reduce((sum, topic) => sum + topic.correct_attempts, 0)

  return {
    async getProgress(period, signal) {
      signal?.throwIfAborted()
      if (scenario === 'error') throw new ProgressHttpError(504)
      const params = progressPeriodSchema.parse(period ?? {})
      const from = params.from ?? shiftDate(today, -6)
      const to = params.to ?? today
      const length = (Date.parse(to) - Date.parse(from)) / dayMs + 1
      if (length < 1 || length > 366 || to > today)
        throw new ProgressHttpError(400)
      const days = Array.from({ length }, (_, index) => {
        const date = shiftDate(from, index)
        const count = empty ? 0 : (currentWeek.get(date) ?? 0)
        return {
          date,
          attempts: count,
          correct_attempts: Math.floor(count * 0.7),
          study_seconds: count * 180,
          active: count > 0,
        }
      })

      const response: Progress = {
        from,
        to,
        timezone,
        summary: {
          total_attempts: total,
          correct_attempts: correct,
          questions_completed: empty ? 0 : 48,
          accuracy_percent: total ? (100 * correct) / total : 0,
          study_seconds: empty ? 0 : 45_000,
          streak_days: empty ? 0 : 7,
        },
        days,
        topics: topics.map((topic) => ({
          ...topic,
          accuracy_percent: (100 * topic.correct_attempts) / topic.attempts,
        })),
        next_focus: empty
          ? null
          : {
              id: 1,
              topic: 'Архитектура',
              title: 'Разобраться в архитектуре',
              kind: 'theory',
              estimated_minutes: 25,
              scheduled_date: today,
              completed: false,
              completed_at: null,
            },
        last_practice: empty
          ? null
          : {
              id: 1,
              status: 'active',
              started_at: now.toISOString(),
              completed_at: null,
              total_questions: 5,
              answered_questions: 0,
              correct_answers: 0,
              current_position: 1,
              questions: [],
            },
      }

      return progressSchema.parse(response)
    },
  }
}

export function createDemoApiForUrl(apiBaseUrl: string) {
  switch (apiBaseUrl) {
    case demoApiBaseUrl + '/empty':
      return createDemoApi('empty')
    case demoApiBaseUrl + '/error':
      return createDemoApi('error')
    default:
      return createDemoApi()
  }
}
