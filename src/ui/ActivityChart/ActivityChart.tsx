import type { Progress } from '../../api/types'
import {
  formatAnswers,
  formatCount,
  formatDate,
  formatPeriod,
  formatWeekday,
} from '../../model/formatters'
import { totalAttempts } from '../../model/selectors'
import { useCss } from '../../styles/useCss'
import { createChartStyles } from './styles'

export function ActivityChart({
  days,
  from,
  to,
}: Pick<Progress, 'days' | 'from' | 'to'>) {
  const styles = createChartStyles(useCss())
  const ordered = [...days].sort((a, b) => a.date.localeCompare(b.date))
  const max = ordered.reduce((value, day) => Math.max(value, day.attempts), 1)
  const total = totalAttempts(ordered)

  return (
    <figure className={styles.figure}>
      <ul className={styles.list} aria-label="Ответы по дням">
        {ordered.map(({ date, attempts }) => (
          <li key={date} className={styles.item}>
            <div className={styles.slot}>
              <span className={styles.count} title={formatAnswers(attempts)}>
                {formatCount(attempts)}
              </span>
              <svg
                aria-hidden="true"
                className={styles.bar}
                data-current={date === to || undefined}
                data-zero={!attempts || undefined}
                viewBox="0 0 40 100"
                preserveAspectRatio="none"
                style={{ height: attempts ? `${(100 * attempts) / max}%` : 3 }}
              >
                <rect width="40" height="100" fill="currentColor" />
              </svg>
            </div>
            <time
              className={styles.weekday}
              dateTime={date}
              aria-label={formatDate(date)}
            >
              {formatWeekday(date)}
            </time>
          </li>
        ))}
      </ul>
      <figcaption className={styles.caption}>
        {formatPeriod(from, to)} ·{' '}
        {total ? formatAnswers(total) : 'Нет ответов за неделю'}
      </figcaption>
    </figure>
  )
}
