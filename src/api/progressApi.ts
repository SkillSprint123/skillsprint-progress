import axios from 'axios'
import { ProgressDataError, ProgressHttpError } from './errors'
import { progressPeriodSchema, progressSchema } from './schemas'
import type { ProgressApi } from './types'

export function createProgressApi(apiBaseUrl: string): ProgressApi {
  const http = axios.create({
    baseURL: apiBaseUrl.trim().replace(/\/+$/, ''),
    headers: { 'X-SkillSprint-Request': '1' },
    responseType: 'json',
    validateStatus: null,
    withCredentials: true,
    withXSRFToken: false,
    timeout: 65_000,
  })

  return {
    async getProgress(period, signal) {
      const params = period && progressPeriodSchema.parse(period)
      const { status, data } = await http.get<unknown>('/progress', {
        params,
        signal,
      })
      if (status < 200 || status >= 300) throw new ProgressHttpError(status)
      const result = progressSchema.safeParse(data)
      if (!result.success) throw new ProgressDataError()
      return result.data
    },
  }
}
