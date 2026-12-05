const counts = new Intl.NumberFormat('ru-RU')
const decimals = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 })
const calendar = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'long',
  timeZone: 'UTC',
})
const weekday = new Intl.DateTimeFormat('ru-RU', {
  weekday: 'short',
  timeZone: 'UTC',
})
const fullDate = new Intl.DateTimeFormat('ru-RU', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  timeZone: 'UTC',
})
const instantDate = { day: 'numeric', month: 'long', year: 'numeric' } as const
const plurals = new Intl.PluralRules('ru-RU')

export const formatCount = (value: number) => counts.format(value)
export const formatPercent = (value: number) => `${decimals.format(value)}%`
export const formatWeekday = (date: string) =>
  capitalize(weekday.format(new Date(date)))
export const formatDate = (date: string) =>
  capitalize(fullDate.format(new Date(date)))

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

export function formatDuration(seconds: number) {
  if (seconds >= 3600) return `${decimals.format(seconds / 3600)} ч`
  if (seconds >= 60 || seconds === 0)
    return `${counts.format(Math.floor(seconds / 60))} мин`
  return `${counts.format(seconds)} сек`
}

export function formatPeriod(from: string, to: string) {
  const start = calendar.format(new Date(from))
  const end = calendar.format(new Date(to))
  if (from === to) return start
  if (from.slice(0, 7) === to.slice(0, 7))
    return `${Number(from.slice(-2))}–${end}`
  if (from.slice(0, 4) === to.slice(0, 4)) return `${start} — ${end}`
  const format = new Intl.DateTimeFormat('ru-RU', {
    ...instantDate,
    timeZone: 'UTC',
  })
  return `${format.format(new Date(from))} — ${format.format(new Date(to))}`
}

export function formatInstant(instant: string, timeZone: string) {
  try {
    return new Intl.DateTimeFormat('ru-RU', {
      ...instantDate,
      timeZone,
    }).format(new Date(instant))
  } catch {
    return new Intl.DateTimeFormat('ru-RU', {
      ...instantDate,
      timeZone: 'UTC',
    }).format(new Date(instant))
  }
}

export function formatDays(count: number) {
  const category = plurals.select(count)
  const term = category === 'one' ? 'день' : category === 'few' ? 'дня' : 'дней'
  return `${formatCount(count)} ${term}`
}

export function formatAnswers(count: number) {
  const category = plurals.select(count)
  const term =
    category === 'one' ? 'ответ' : category === 'few' ? 'ответа' : 'ответов'
  return `${formatCount(count)} ${term}`
}
