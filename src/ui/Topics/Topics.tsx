import type { TopicProgress } from '../../api/types'
import { formatCount, formatPercent } from '../../model/formatters'
import { sortTopics } from '../../model/selectors'
import { useCss } from '../../styles/useCss'
import { createTopicStyles } from './styles'

export function Topics({ topics }: { topics: TopicProgress[] }) {
  const styles = createTopicStyles(useCss())
  const sorted = sortTopics(topics)
  if (!sorted.length)
    return <p className={styles.empty}>Пока нет ответов по темам.</p>

  return (
    <ul className={styles.list} aria-label="Точность по темам за всё время">
      {sorted.map(({ topic, attempts, correct_attempts, accuracy_percent }) => (
        <li key={topic}>
          <div
            className={styles.row}
            title={`Верно: ${formatCount(correct_attempts)} из ${formatCount(attempts)}`}
          >
            <span>{topic}</span>
            <span className={styles.score}>
              {formatPercent(accuracy_percent)}
            </span>
          </div>
          <span className={styles.track} aria-hidden="true">
            <span
              className={styles.fill}
              style={{ width: `${accuracy_percent}%` }}
            />
          </span>
        </li>
      ))}
    </ul>
  )
}
