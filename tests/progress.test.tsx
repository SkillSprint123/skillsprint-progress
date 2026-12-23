import { expect, jest, test } from '@jest/globals'
import {
  act,
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
} from '@testing-library/react'
import { createDemoApi } from '../src/api/demoApi'
import { ProgressHttpError } from '../src/api/errors'
import type { Progress, ProgressApi } from '../src/api/types'
import { useProgress } from '../src/model/useProgress'
import { StyleScope } from '../src/styles/StyleScope'
import { ProgressScreen } from '../src/ui/ProgressScreen/ProgressScreen'

function renderScreen(api: ProgressApi, standalone = false) {
  const navigate = jest.fn()
  const target = document.createElement('div')
  const view = render(
    <StyleScope target={target}>
      <ProgressScreen
        api={api}
        context={{
          basePath: standalone ? '/' : '/preview/skillsprint/progress/',
          apiBaseUrl: 'demo://progress',
          user: null,
          navigate,
        }}
        standalone={standalone}
        demo={standalone}
      />
    </StyleScope>,
  )
  return { ...view, navigate }
}

test('keeps loading separate from data and connects both navigation buttons', async () => {
  const api = createDemoApi()
  const { navigate } = renderScreen(api)
  expect(screen.getByRole('status').textContent).toBe('Загружаем прогресс…')
  expect(screen.queryByText('48')).toBeNull()
  expect(await screen.findByText('48')).toBeTruthy()
  expect(
    screen.getByRole('list', { name: 'Ответы по дням' }).children,
  ).toHaveLength(7)
  expect(screen.getByText('JavaScript')).toBeTruthy()
  expect(screen.getByText('Тренировка ещё не завершена.')).toBeTruthy()

  const plan = screen.getByRole('button', { name: 'Вернуться к плану' })
  plan.focus()
  expect(document.activeElement).toBe(plan)
  fireEvent.click(plan)
  expect(navigate).toHaveBeenLastCalledWith('/preview/skillsprint/plan')
  fireEvent.click(screen.getByRole('button', { name: 'Потренироваться' }))
  expect(navigate).toHaveBeenLastCalledWith('/preview/skillsprint/trainer')
})

test('shows correct counts and preserves topic order across report refreshes', async () => {
  renderScreen(createDemoApi())
  const name = 'Сначала низкая точность'
  const list = () =>
    screen.getByRole('list', { name: 'Точность по темам за всё время' })
  const toggle = await screen.findByRole('checkbox', { name })
  expect(list().firstElementChild?.textContent).toContain('JavaScript')
  expect(screen.getByText('Верно 41 из 50')).toBeTruthy()
  fireEvent.click(toggle)
  expect(list().firstElementChild?.textContent).toContain('Архитектура')
  fireEvent(window, new Event('skillsprint:progress'))
  const refreshed = await screen.findByRole('checkbox', { name })
  expect(list().firstElementChild?.textContent).toContain('Архитектура')
  fireEvent.click(refreshed)
  expect(list().firstElementChild?.textContent).toContain('JavaScript')
})

test('shows local empty state and no shell actions in standalone mode', async () => {
  renderScreen(createDemoApi('empty'), true)
  expect(
    await screen.findByText('Здесь появится прогресс после первых занятий.'),
  ).toBeTruthy()
  expect(screen.getByText('Пока нет ответов по темам.')).toBeTruthy()
  expect(screen.getByText('Тренировок пока нет.')).toBeTruthy()
  expect(screen.getByText('Демонстрационные данные')).toBeTruthy()
  expect(screen.queryByRole('button')).toBeNull()
})

test('keeps the first-study hint alongside a planned task', async () => {
  const empty = await createDemoApi('empty').getProgress()
  const { next_focus } = await createDemoApi().getProgress()
  renderScreen({ getProgress: async () => ({ ...empty, next_focus }) })
  expect(await screen.findByText('Разобраться в архитектуре')).toBeTruthy()
  expect(
    screen.getByText('Здесь появится прогресс после первых занятий.'),
  ).toBeTruthy()
})

test('shows an error and explicitly retries fetching', async () => {
  const getProgress = jest
    .fn<ProgressApi['getProgress']>()
    .mockRejectedValueOnce(new ProgressHttpError(504))
    .mockResolvedValueOnce(await createDemoApi().getProgress())
  renderScreen({ getProgress })
  expect((await screen.findByRole('alert')).textContent).toContain(
    'не ответил вовремя',
  )
  fireEvent.click(screen.getByRole('button', { name: 'Повторить' }))
  expect(await screen.findByText('JavaScript')).toBeTruthy()
  expect(getProgress).toHaveBeenCalledTimes(2)
})

test('cancels the request when the screen unmounts', async () => {
  const getProgress = jest.fn<ProgressApi['getProgress']>(
    () => new Promise(() => {}),
  )
  const { unmount } = renderScreen({ getProgress })
  await waitFor(() => expect(getProgress).toHaveBeenCalledTimes(1))
  const signal = getProgress.mock.calls[0]?.[1]
  expect(signal?.aborted).toBe(false)
  act(unmount)
  expect(signal?.aborted).toBe(true)
})

test('refreshes study time when a report is confirmed after the screen opens', async () => {
  const before = await createDemoApi('empty').getProgress()
  const after = { ...before, summary: { ...before.summary, study_seconds: 12 } }
  const getProgress = jest
    .fn<ProgressApi['getProgress']>()
    .mockResolvedValueOnce(before)
    .mockResolvedValueOnce(after)
  renderScreen({ getProgress })
  expect(await screen.findByText('0 мин')).toBeTruthy()
  fireEvent(window, new Event('skillsprint:progress'))
  expect(await screen.findByText('12 сек')).toBeTruthy()
})

test('ignores a previous period response even if the request finishes after abort', async () => {
  const requests: ((progress: Progress) => void)[] = []
  const getProgress = jest.fn<ProgressApi['getProgress']>(
    () => new Promise((resolve) => requests.push(resolve)),
  )
  const api = { getProgress }
  const { result, rerender } = renderHook(
    ({ from }) => useProgress(api, { from }),
    { initialProps: { from: '2026-09-24' } },
  )
  rerender({ from: '2026-09-23' })
  expect(getProgress.mock.calls[0]?.[1]?.aborted).toBe(true)

  const demo = createDemoApi()
  const olderResult = await demo.getProgress()
  const latestResult = { ...olderResult, from: '2026-09-23' }
  await act(async () => requests[1]?.(latestResult))
  await act(async () => requests[0]?.(olderResult))

  expect(result.current.state).toEqual({
    kind: 'ready',
    progress: latestResult,
  })
})
