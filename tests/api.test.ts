import { afterEach, expect, jest, test } from '@jest/globals'
import axios, { AxiosError, CanceledError } from 'axios'
import type { AxiosAdapter, AxiosRequestConfig } from 'axios'
import { createDemoApi } from '../src/api/demoApi'
import { getProgressError } from '../src/api/errors'
import { createProgressApi } from '../src/api/progressApi'

const create = axios.create.bind(axios)
afterEach(() => {
  jest.restoreAllMocks()
})

function withAdapter(adapter: AxiosAdapter) {
  return jest
    .spyOn(axios, 'create')
    .mockImplementation((config) => create({ ...config, adapter }))
}

test('requests relative to the shell API, with query parameters, cookie credentials and abort signal', async () => {
  const data = await createDemoApi().getProgress()
  const controller = new AbortController()
  const adapter = jest.fn<AxiosAdapter>(async (config) => {
    expect(axios.getUri(config)).toBe(
      '/api/go/progress?from=2026-09-24&to=2026-09-30',
    )
    expect(config.headers.get('X-SkillSprint-Request')).toBe('1')
    expect(config.headers.get('Authorization')).toBeUndefined()
    expect(config.withCredentials).toBe(true)
    expect(config.signal).toBe(controller.signal)
    return { status: 200, statusText: 'OK', headers: {}, config, data }
  })
  withAdapter(adapter)
  await expect(
    createProgressApi('/api/go///').getProgress(
      { from: '2026-09-24', to: '2026-09-30' },
      controller.signal,
    ),
  ).resolves.toEqual(data)
  expect(adapter).toHaveBeenCalledTimes(1)
})

test.each([
  [400, 'Сервис отклонил параметры запроса.'],
  [401, 'Войдите в SkillSprint, чтобы увидеть свой прогресс.'],
  [403, 'У вашей учётной записи нет доступа к этим данным.'],
  [404, 'Данные о прогрессе недоступны.'],
  [500, 'Сервис прогресса временно недоступен.'],
  [504, 'Сервис не ответил вовремя. Попробуйте ещё раз.'],
])('returns HTTP %s without falling back to demo', async (status, message) => {
  withAdapter(async (config) => ({
    status,
    statusText: '',
    headers: {},
    config,
    data: {},
  }))
  const api = createProgressApi('https://skillsprint.test/api/browser')
  await expect(api.getProgress()).rejects.toMatchObject({ status })
  await expect(api.getProgress().catch(getProgressError)).resolves.toBe(message)
})

test.each(['{invalid JSON', { summary: null }])(
  'rejects invalid payload %p',
  async (data) => {
    withAdapter(async (config) => ({
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
      data,
    }))
    await expect(
      createProgressApi('/api').getProgress().catch(getProgressError),
    ).resolves.toBe('Сервис вернул данные в неожиданном формате.')
  },
)

test('reports network failures and timeouts', async () => {
  const adapter = jest
    .fn<AxiosAdapter>()
    .mockRejectedValueOnce(new AxiosError('Offline', 'ERR_NETWORK'))
    .mockRejectedValueOnce(new AxiosError('Timed out', 'ECONNABORTED'))
  withAdapter(adapter)
  const api = createProgressApi('/api')
  await expect(api.getProgress().catch(getProgressError)).resolves.toContain(
    'Проверьте соединение',
  )
  await expect(api.getProgress().catch(getProgressError)).resolves.toContain(
    'вовремя',
  )
})

test('propagates cancellation and avoids the adapter for an already aborted request', async () => {
  let requestConfig: AxiosRequestConfig | undefined
  const adapter = jest.fn<AxiosAdapter>((config) => {
    requestConfig = config
    return new Promise((_, reject) => {
      config.signal?.addEventListener?.(
        'abort',
        () => reject(new CanceledError()),
        { once: true },
      )
    })
  })
  withAdapter(adapter)
  const api = createProgressApi('/api')
  const controller = new AbortController()
  const request = api.getProgress(undefined, controller.signal)
  expect(requestConfig?.signal).toBe(controller.signal)
  controller.abort()
  await expect(request).rejects.toMatchObject({ code: 'ERR_CANCELED' })
  await expect(
    api.getProgress(undefined, controller.signal),
  ).rejects.toMatchObject({ code: 'ERR_CANCELED' })
  expect(adapter).toHaveBeenCalledTimes(1)
})
