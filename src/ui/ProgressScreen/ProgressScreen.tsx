import type { NanoContext } from '@skillsprint/contracts'
import { useId, useState } from 'react'
import streakIcon from '../../assets/streak.svg'
import type { Progress, ProgressApi } from '../../api/types'
import {
  formatCount,
  formatDate,
  formatDays,
  formatDuration,
  formatInstant,
  formatPercent,
} from '../../model/formatters'
import { hasProgress } from '../../model/selectors'
import { useProgress } from '../../model/useProgress'
import { useCss } from '../../styles/useCss'
import { ActivityChart } from '../ActivityChart/ActivityChart'
import { Topics } from '../Topics/Topics'
import { Icon } from '../icons'
import { createProgressStyles } from './styles'

type Section = 'plan' | 'trainer'
type Styles = ReturnType<typeof createProgressStyles>

function Metrics({
  summary,
  styles,
}: {
  summary: Progress['summary']
  styles: Styles
}) {
  const values = [
    {
      icon: 'check',
      label: 'вопросов пройдено',
      value: formatCount(summary.questions_completed),
    },
    {
      icon: 'clock',
      label: 'в подготовке',
      value: formatDuration(summary.study_seconds),
    },
    {
      icon: 'trend',
      label: 'верных ответов',
      value: summary.total_attempts
        ? formatPercent(summary.accuracy_percent)
        : '—',
    },
  ] as const

  return (
    <dl className={styles.summary} aria-label="Показатели за всё время">
      {values.map(({ icon, label, value }) => (
        <div key={icon} className={styles.metric}>
          <dt>{label}</dt>
          <dd>
            <span
              className={styles.icon}
              data-warm={icon === 'clock' || undefined}
            >
              <Icon name={icon} />
            </span>
            {value}
          </dd>
        </div>
      ))}
    </dl>
  )
}

function PracticeDetails({
  practice,
}: {
  practice: Progress['last_practice']
}) {
  if (!practice) return 'Тренировок пока нет.'
  if (practice.status === 'active') return 'Тренировка ещё не завершена.'
  return `${formatCount(practice.correct_answers)} из ${formatCount(practice.answered_questions)} ответов верно.`
}

function Details({
  progress,
  styles,
  open,
}: {
  progress: Progress
  styles: Styles
  open?: (section: Section) => void
}) {
  const { next_focus: focus, last_practice: practice, timezone } = progress
  const completedAt =
    practice?.status === 'completed' ? practice.completed_at : null
  return (
    <>
      <section className={styles.focusCard} aria-label="Следующий фокус">
        <div>
          <p className={styles.focusLabel}>Следующий фокус</p>
          <h2 className={styles.focusHeading}>
            {focus?.title ?? 'В плане пока нет следующего задания'}
          </h2>
          {focus && (
            <p className={styles.muted}>
              {focus.topic} · {formatDuration(focus.estimated_minutes * 60)}
            </p>
          )}
          {open && (
            <button
              type="button"
              className={styles.primary}
              onClick={() => open('plan')}
            >
              {focus ? 'Вернуться к плану' : 'Открыть план'}{' '}
              <Icon name="arrow" />
            </button>
          )}
        </div>
        <span className={styles.icon} data-book="">
          <Icon name="book" />
        </span>
      </section>
      <section className={styles.panel} aria-label="Последняя тренировка">
        <h2 className={styles.heading}>Последняя тренировка</h2>
        <div className={styles.lastRow}>
          <p className={styles.muted}>
            <PracticeDetails practice={practice} />
            {completedAt && (
              <>
                {' '}
                <time dateTime={completedAt}>
                  {formatInstant(completedAt, timezone)}
                </time>
              </>
            )}
          </p>
          {open && (
            <button
              type="button"
              className={styles.button}
              onClick={() => open('trainer')}
            >
              Потренироваться <Icon name="arrow" />
            </button>
          )}
        </div>
      </section>
    </>
  )
}

function Dashboard({
  progress,
  styles,
  standalone,
  lowestFirst,
  onOrderChange,
  open,
}: {
  progress: Progress
  styles: Styles
  standalone: boolean
  lowestFirst: boolean
  onOrderChange: (value: boolean) => void
  open?: (section: Section) => void
}) {
  const chartHeading = useId()
  const topicHeading = useId()
  return (
    <>
      <div className={styles.toolbar}>
        <span>За всё время</span>
        {standalone && (
          <div className={styles.calendar}>
            <time dateTime={progress.to}>{formatDate(progress.to)}</time>
            {progress.summary.streak_days > 0 && (
              <span className={styles.badge}>
                <img src={streakIcon} width="24" height="24" alt="" />
                {formatDays(progress.summary.streak_days)} подряд
              </span>
            )}
          </div>
        )}
      </div>
      {!hasProgress(progress) && (
        <div className={styles.notice}>
          <p>Здесь появится прогресс после первых занятий.</p>
        </div>
      )}
      <Metrics summary={progress.summary} styles={styles} />
      <div className={styles.columns}>
        <section className={styles.panel} aria-labelledby={chartHeading}>
          <h2 className={styles.heading} id={chartHeading}>
            Практика за неделю
          </h2>
          <p className={styles.muted}>Ответы / день</p>
          <ActivityChart
            days={progress.days}
            from={progress.from}
            to={progress.to}
          />
        </section>
        <section className={styles.panel} aria-labelledby={topicHeading}>
          <h2 className={styles.heading} id={topicHeading}>
            Точность по темам
          </h2>
          <Topics
            topics={progress.topics}
            lowestFirst={lowestFirst}
            onOrderChange={onOrderChange}
          />
        </section>
      </div>
      <Details progress={progress} styles={styles} open={open} />
    </>
  )
}

export function ProgressScreen({
  api,
  context,
  demo,
  standalone,
}: {
  api: ProgressApi
  context: NanoContext
  demo: boolean
  standalone: boolean
}) {
  const [lowestFirst, setLowestFirst] = useState(false)
  const { state, retry } = useProgress(api)
  const styles = createProgressStyles(useCss())
  const hostBasePath = context.basePath
    .replace(/\/progress\/?$/, '')
    .replace(/\/+$/, '')
  const open = standalone
    ? undefined
    : (section: Section) => context.navigate(`${hostBasePath}/${section}`)
  return (
    <div className={styles.root} data-standalone={standalone || undefined}>
      <div
        className={styles.content}
        data-standalone={standalone || undefined}
        aria-busy={state.kind === 'loading'}
      >
        {standalone && (
          <h1 className={styles.hero}>Маленькие шаги складываются</h1>
        )}
        {state.kind === 'loading' && (
          <div className={styles.notice}>
            <p role="status">Загружаем прогресс…</p>
          </div>
        )}
        {state.kind === 'error' && (
          <div className={styles.notice}>
            <p role="alert">{state.message}</p>
            <button className={styles.primary} type="button" onClick={retry}>
              Повторить
            </button>
          </div>
        )}
        {state.kind === 'ready' && (
          <Dashboard
            progress={state.progress}
            lowestFirst={lowestFirst}
            onOrderChange={setLowestFirst}
            styles={styles}
            standalone={standalone}
            open={open}
          />
        )}
        {demo && <p className={styles.footer}>Демонстрационные данные</p>}
      </div>
    </div>
  )
}
