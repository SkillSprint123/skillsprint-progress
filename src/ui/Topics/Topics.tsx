import type { TopicProgress } from '../../api/types'
import { formatCount, formatPercent } from '../../model/formatters'
import { sortTopics } from '../../model/selectors'
import { useCss } from '../../styles/useCss'
import { createTopicStyles } from './styles'

export function Topics({
  topics,
  lowestFirst,
  onOrderChange,
}: {
  topics: TopicProgress[]
  lowestFirst: boolean
  onOrderChange: (value: boolean) => void
}) {
  const styles = createTopicStyles(useCss())
  const sorted = sortTopics(topics, lowestFirst)
  if (!sorted.length)
    return <p className={styles.empty}>Пока нет ответов по темам.</p>

  return (
    <>
      {sorted.length > 1 && (
        <label className={styles.order}>
          <input
            type="checkbox"
            checked={lowestFirst}
            onChange={(event) => onOrderChange(event.currentTarget.checked)}
          />
          Сначала низкая точность
        </label>
      )}
      <ul className={styles.list} aria-label="Точность по темам за всё время">
        {sorted.map(
          ({ topic, attempts, correct_attempts, accuracy_percent }) => (
            <li key={topic}>
              <div className={styles.row}>
                <span>{topic}</span>
                <span className={styles.score}>
                  {formatPercent(accuracy_percent)}
                </span>
              </div>
              <span className={styles.detail}>
                Верно {formatCount(correct_attempts)} из {formatCount(attempts)}
              </span>
              <span className={styles.track} aria-hidden="true">
                <span
                  className={styles.fill}
                  style={{ width: `${accuracy_percent}%` }}
                />
              </span>
            </li>
          ),
        )}
      </ul>
    </>
  )
}
