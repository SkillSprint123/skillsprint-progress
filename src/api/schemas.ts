import { z } from 'zod'

const count = z.number().int().safe().nonnegative()
const id = count.positive()
const date = z.string().date()
const instant = z.string().datetime({ offset: true })
const accuracy = z.number().min(0).max(100)

const option = z.object({
  id,
  question_id: id,
  text: z.string(),
  position: id,
})

const practiceQuestion = z.object({
  id,
  text: z.string().min(1),
  topic: z.string().min(1),
  difficulty: z.string().min(1),
  position: id,
  options: z.array(option),
  answered: z.boolean(),
  selected_option_id: id.nullable(),
  is_correct: z.boolean().nullable(),
})

const practiceSession = z.object({
  id,
  status: z.enum(['active', 'completed']),
  started_at: instant,
  completed_at: instant.nullable(),
  total_questions: count,
  answered_questions: count,
  correct_answers: count,
  current_position: count,
  questions: z.array(practiceQuestion),
})

const planTask = z.object({
  id,
  topic: z.string(),
  title: z.string(),
  kind: z.enum(['theory', 'practice']),
  estimated_minutes: id,
  scheduled_date: date,
  completed: z.boolean(),
  completed_at: instant.nullable(),
})

export const dailyActivitySchema = z.object({
  date,
  attempts: count,
  correct_attempts: count,
  study_seconds: count,
  active: z.boolean(),
})

export const topicProgressSchema = z.object({
  topic: z.string(),
  attempts: count,
  correct_attempts: count,
  accuracy_percent: accuracy,
})

export const progressPeriodSchema = z.object({
  from: date.optional(),
  to: date.optional(),
})

export const progressSchema = z.object({
  from: date,
  to: date,
  timezone: z.string().min(1),
  summary: z.object({
    total_attempts: count,
    correct_attempts: count,
    questions_completed: count,
    accuracy_percent: accuracy,
    study_seconds: count,
    streak_days: count,
  }),
  days: z.array(dailyActivitySchema),
  topics: z.array(topicProgressSchema),
  next_focus: planTask.nullable(),
  last_practice: practiceSession.nullable(),
})
