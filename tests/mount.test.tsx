import { expect, jest, test } from '@jest/globals'
import { getConfigValue } from '@brojs/cli'
import { act, within } from '@testing-library/react'
import type { NanoContext, NanoInstance } from '@skillsprint/contracts'
import { createRoot } from 'react-dom/client'
import component, { contractVersion, mount, unmount } from '../src'
import { createDemoApi } from '../src/api/demoApi'
import * as progressApi from '../src/api/progressApi'

jest.mock('@brojs/cli', () => ({
  getConfigValue: jest.fn(),
}))

jest.mock('react-dom/client', () => {
  const actual =
    jest.requireActual<typeof import('react-dom/client')>('react-dom/client')
  return { ...actual, createRoot: jest.fn(actual.createRoot) }
})

const context: NanoContext = {
  basePath: '/skillsprint',
  apiBaseUrl: 'demo://progress',
  user: null,
  navigate: jest.fn(),
}

test('supports the Fire.app mount and unmount lifecycle', async () => {
  jest.mocked(getConfigValue).mockReset()
  const api = jest
    .spyOn(progressApi, 'createProgressApi')
    .mockReturnValue(createDemoApi())
  const host = document.createElement('main')
  const sibling = document.createElement('aside')
  host.append(sibling)
  document.body.append(host)
  try {
    await act(async () => {
      mount(component.default, host, { push: jest.fn() })
    })
    expect(getConfigValue).toHaveBeenCalledWith('skillsprint-progress.api')
    expect(api).toHaveBeenCalledWith('/api')
    expect(within(host).getByText('Практика за неделю')).toBeTruthy()
    await act(async () => {
      mount(component.default, host, { push: jest.fn() })
    })
    expect(host.querySelectorAll('[data-skillsprint-progress]')).toHaveLength(1)
    await act(async () => {
      unmount()
      unmount()
    })
    expect([...host.children]).toEqual([sibling])
  } finally {
    api.mockRestore()
    host.remove()
  }
})

test('uses the configured API URL in standalone mode', async () => {
  const apiBaseUrl = 'http://localhost:8080/api/browser'

  jest.mocked(getConfigValue).mockReset()
  jest.mocked(getConfigValue).mockReturnValue(apiBaseUrl)

  const api = jest
    .spyOn(progressApi, 'createProgressApi')
    .mockReturnValue(createDemoApi())

  const host = document.createElement('main')
  document.body.append(host)

  try {
    await act(async () => {
      mount(component.default, host, { push: jest.fn() })
    })

    expect(getConfigValue).toHaveBeenCalledWith('skillsprint-progress.api')
    expect(api).toHaveBeenCalledWith(apiBaseUrl)
    expect(within(host).getByText('Практика за неделю')).toBeTruthy()
  } finally {
    await act(async () => {
      unmount()
    })
    jest.mocked(getConfigValue).mockReset()
    api.mockRestore()
    host.remove()
  }
})

test('mounts independently and cleans each instance without altering sibling nodes', async () => {
  jest.mocked(getConfigValue).mockReset()
  const parent = document.createElement('main')
  parent.append(document.createElement('aside'))
  document.body.append(parent)
  let first: NanoInstance
  let second: NanoInstance
  try {
    expect(contractVersion).toBe(1)
    await act(async () => {
      first = mount(parent, context)
      second = mount(parent, context)
    })
    expect(getConfigValue).not.toHaveBeenCalled()
    expect(within(parent).getAllByText('Демонстрационные данные')).toHaveLength(
      2,
    )
    expect(parent.querySelectorAll('style')).toHaveLength(2)
    await act(async () => {
      first.unmount()
      first.unmount()
    })
    expect(parent.querySelectorAll('style')).toHaveLength(1)
    await act(async () => second.unmount())
    expect(parent.childElementCount).toBe(1)
    expect(parent.firstElementChild?.localName).toBe('aside')
    await act(async () => {
      first = mount(parent, context)
    })
    expect(within(parent).getByText('Демонстрационные данные')).toBeTruthy()
    await act(async () => first.unmount())
  } finally {
    parent.remove()
  }
})

test('rejects invalid input without modifying the host', () => {
  const host = document.createElement('div')
  expect(() => mount(host, { ...context, user: undefined! })).toThrow()
  expect(() =>
    mount(
      document.createElementNS(
        'http://www.w3.org/2000/svg',
        'svg',
      ) as unknown as HTMLElement,
      context,
    ),
  ).toThrow()
  expect(host.childElementCount).toBe(0)
})

test('cleans the instance container when mounting fails', () => {
  const host = document.createElement('main')
  const sibling = document.createElement('aside')
  host.append(sibling)
  jest.mocked(createRoot).mockImplementationOnce(() => {
    throw new Error('React root could not be created')
  })

  expect(() => mount(host, context)).toThrow('React root could not be created')
  expect([...host.children]).toEqual([sibling])
})
