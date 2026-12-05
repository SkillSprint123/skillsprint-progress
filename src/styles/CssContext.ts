import { createContext } from 'react'
import type { css } from 'goober'

export const CssContext = createContext<typeof css | null>(null)
