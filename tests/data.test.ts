import { expect, test } from '@jest/globals'
import { createDemoApi } from '../src/api/demoApi'
import { progressSchema } from '../src/api/schemas'
import {
  formatDuration,
  formatPercent,
  formatPeriod,
} from '../src/model/formatters'
import { hasProgress, sortTopics, totalAttempts } from '../src/model/selectors'

const now = new Date('2026-03-01T22:30:00Z')
const demo = createDemoApi(undefined, now)

test('demo uses the same contract and calendar in the user time zone', async () => {
  const result = await demo.getProgress()
  expect(progressSchema.safeParse(result).success).toBe(true)
  expect(result.to).toBe('2026-03-02')
  expect(result.from).toBe('2026-02-24')
  expect(result.days).toHaveLength(7)
  const older = await demo.getProgress({ from: '2025-12-01', to: '2025-12-07' })
  expect(totalAttempts(older.days)).toBe(0)
  expect(older.summary).toEqual(result.summary)
  expect(older.topics).toEqual(result.topics)
  expect(await demo.getProgress({ to: '2026-02-28' })).toMatchObject({
    from: '2026-02-24',
    to: '2026-02-28',
  })
  await expect(demo.getProgress({ to: '2026-03-03' })).rejects.toMatchObject({
    status: 400,
  })
  await expect(demo.getProgress({ from: '2024-01-01' })).rejects.toMatchObject({
    status: 400,
  })
})

test('validates required fields, calendar dates and nested response payloads', async () => {
  const result = await demo.getProgress()
  expect(
    progressSchema.safeParse({ ...result, from: '2026-02-30' }).success,
  ).toBe(false)
  expect(
    progressSchema.safeParse({
      ...result,
      summary: { ...result.summary, accuracy_percent: 101 },
    }).success,
  ).toBe(false)
  expect(
    progressSchema.safeParse({ ...result, next_focus: { title: '' } }).success,
  ).toBe(false)
  expect(
    progressSchema.safeParse({ ...result, last_practice: { status: 'active' } })
      .success,
  ).toBe(false)
  expect(
    progressSchema.safeParse({
      ...result,
      days: [],
      topics: [],
      next_focus: null,
      last_practice: null,
    }).success,
  ).toBe(true)
})

test('formats values and distinguishes empty history from a quiet week', async () => {
  const populated = await demo.getProgress()
  const empty = await createDemoApi('empty', now).getProgress()
  expect(formatDuration(0)).toBe('0 мин')
  expect(formatDuration(45)).toBe('45 сек')
  expect(formatDuration(60)).toBe('1 мин')
  expect(formatDuration(45000)).toBe('12,5 ч')
  expect(formatPercent(0)).toBe('0%')
  expect(formatPercent(76.75)).toBe('76,8%')
  expect(formatPeriod('2026-09-24', '2026-09-30')).toBe('24–30 сентября')
  expect(formatPeriod('2026-09-30', '2026-10-01')).toBe(
    '30 сентября — 1 октября',
  )
  expect(formatPeriod('2026-09-30', '2026-09-30')).toBe('30 сентября')
  expect(hasProgress(empty)).toBe(false)
  expect(hasProgress({ ...empty, next_focus: populated.next_focus })).toBe(
    false,
  )
  expect(
    hasProgress({
      ...empty,
      summary: { ...empty.summary, questions_completed: 1 },
    }),
  ).toBe(true)
  expect(hasProgress({ ...populated, days: [] })).toBe(true)
  const sorted = sortTopics([
    ...populated.topics,
    {
      topic: 'Без ответов',
      attempts: 0,
      correct_attempts: 0,
      accuracy_percent: 0,
    },
  ])
  expect(sorted.map(({ topic }) => topic)).toEqual([
    'JavaScript',
    'React',
    'TypeScript',
    'Архитектура',
  ])
})

test('demo can reproduce server errors and cancellation', async () => {
  const controller = new AbortController()
  controller.abort()
  await expect(
    demo.getProgress(undefined, controller.signal),
  ).rejects.toMatchObject({ name: 'AbortError' })
  await expect(createDemoApi('error').getProgress()).rejects.toMatchObject({
    status: 504,
  })
})
