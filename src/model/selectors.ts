import type { DailyActivity, Progress, TopicProgress } from '../api/types'

export function totalAttempts(days: DailyActivity[]) {
  return days.reduce((sum, day) => sum + day.attempts, 0)
}

export function sortTopics(topics: TopicProgress[]) {
  return topics
    .filter((topic) => topic.attempts > 0)
    .sort(
      (a, b) =>
        b.accuracy_percent - a.accuracy_percent ||
        a.topic.localeCompare(b.topic, 'ru'),
    )
}

export function hasProgress(progress: Progress) {
  const { summary, days, topics, next_focus, last_practice } = progress
  return Boolean(
    summary.total_attempts ||
    summary.study_seconds ||
    summary.streak_days ||
    days.some((day) => day.active) ||
    topics.some((topic) => topic.attempts > 0) ||
    next_focus ||
    last_practice,
  )
}
