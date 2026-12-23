import type { DailyActivity, Progress, TopicProgress } from '../api/types'

export function totalAttempts(days: DailyActivity[]) {
  return days.reduce((sum, day) => sum + day.attempts, 0)
}

export function sortTopics(topics: TopicProgress[], lowestFirst = false) {
  return topics
    .filter((topic) => topic.attempts > 0)
    .sort(
      (a, b) =>
        (lowestFirst ? 1 : -1) * (a.accuracy_percent - b.accuracy_percent) ||
        a.topic.localeCompare(b.topic, 'ru'),
    )
}

export function hasProgress(progress: Progress) {
  const { summary, days, topics, last_practice } = progress
  return Boolean(
    summary.total_attempts ||
    summary.questions_completed ||
    summary.study_seconds ||
    summary.streak_days ||
    days.some((day) => day.active) ||
    topics.some((topic) => topic.attempts > 0) ||
    last_practice,
  )
}
