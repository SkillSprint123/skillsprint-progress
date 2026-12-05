import type { css as gooberCss } from 'goober'
import { tokens } from '../../styles/tokens'

export function createChartStyles(css: typeof gooberCss) {
  const { colors, sizes, spacing } = tokens
  return {
    figure: css({ margin: `${spacing.lg} 0 0` }),
    list: css({
      display: 'flex',
      gap: 'clamp(4px, 2cqi, 32px)',
      overflowX: 'auto',
      listStyle: 'none',
      padding: 0,
      margin: 0,
    }),
    item: css({
      flex: '1 0 29px',
      display: 'grid',
      alignItems: 'end',
      textAlign: 'center',
      fontSize: '13px',
      color: colors.muted,
    }),
    slot: css({
      height: sizes.chart,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'end',
      alignItems: 'center',
      gap: spacing.xs,
      boxSizing: 'content-box',
      paddingTop: '28px',
    }),
    bar: css({
      display: 'block',
      flexShrink: 0,
      width: 'min(100%, 40px)',
      borderRadius: '7px',
      color: colors.active,
      '&[data-current]': { color: colors.accent },
      '&[data-zero]': { color: colors.track },
    }),
    caption: css({ marginTop: spacing.lg, color: colors.muted }),
    weekday: css({ marginTop: spacing.sm }),
    count: css({
      flexShrink: 0,
      maxWidth: '100%',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
    }),
  }
}
