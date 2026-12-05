import { isAxiosError } from 'axios'

export class ProgressHttpError extends Error {
  constructor(readonly status: number) {
    super(`SkillSprint API: ${status}`)
  }
}

export class ProgressDataError extends Error {}

export function getProgressError(error: unknown) {
  if (error instanceof ProgressDataError) {
    return 'Сервис вернул данные в неожиданном формате.'
  }
  if (error instanceof ProgressHttpError) {
    switch (error.status) {
      case 400:
        return 'Сервис отклонил параметры запроса.'
      case 401:
        return 'Войдите в SkillSprint, чтобы увидеть свой прогресс.'
      case 403:
        return 'У вашей учётной записи нет доступа к этим данным.'
      case 404:
        return 'Данные о прогрессе недоступны.'
      case 504:
        return 'Сервис не ответил вовремя. Попробуйте ещё раз.'
      default:
        return 'Сервис прогресса временно недоступен.'
    }
  }
  if (isAxiosError(error)) {
    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
      return 'Сервис не ответил вовремя. Попробуйте ещё раз.'
    }
    return 'Не удалось подключиться к сервису. Проверьте соединение.'
  }
  return 'Не удалось загрузить прогресс.'
}
