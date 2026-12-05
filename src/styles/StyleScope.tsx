import { css } from 'goober'
import { useMemo } from 'react'
import type { PropsWithChildren } from 'react'
import { CssContext } from './CssContext'

export function StyleScope({
  target,
  children,
}: PropsWithChildren<{ target: HTMLElement }>) {
  const scopedCss = useMemo(() => css.bind({ target }), [target])
  return <CssContext.Provider value={scopedCss}>{children}</CssContext.Provider>
}
