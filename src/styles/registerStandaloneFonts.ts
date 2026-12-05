import { css } from 'goober'
import { interFonts } from './fonts'

export function registerStandaloneFonts(host: HTMLElement) {
  const target = host.ownerDocument.createElement('div')
  target.hidden = true
  host.before(target)
  const scopedCss = css.bind({ target })
  for (const { src, unicodeRange } of interFonts) {
    scopedCss({
      '@font-face': {
        fontFamily: 'SkillSprint Progress Inter',
        src: `url("${src}") format("woff2")`,
        fontStyle: 'normal',
        fontWeight: '100 900',
        fontDisplay: 'swap',
        unicodeRange,
      },
    })
  }
  return () => target.remove()
}
