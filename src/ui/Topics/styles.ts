import type { css as gooberCss } from 'goober'
import { tokens } from '../../styles/tokens'

export function createTopicStyles(css: typeof gooberCss) {
  const { colors, spacing, radii } = tokens
  return {
    order: css({
      display: 'flex',
      alignItems: 'center',
      gap: spacing.xs,
      minHeight: tokens.sizes.control,
      cursor: 'pointer',
      '& input': { accentColor: colors.accent },
      '& + ul': { marginTop: spacing.xs },
    }),
    detail: css({ display: 'block', fontSize: '0.875em', color: colors.muted }),
    list: css({
      display: 'grid',
      gap: spacing.md,
      margin: `${spacing.lg} 0 0`,
      padding: 0,
      listStyle: 'none',
    }),
    row: css({
      display: 'flex',
      justifyContent: 'space-between',
      gap: spacing.sm,
      alignItems: 'baseline',
    }),
    score: css({ color: colors.muted, whiteSpace: 'nowrap' }),
    track: css({
      display: 'block',
      marginTop: spacing.sm,
      height: '7px',
      borderRadius: radii.pill,
      background: colors.track,
      overflow: 'hidden',
    }),
    fill: css({
      display: 'block',
      height: '100%',
      borderRadius: radii.pill,
      background: colors.accent,
    }),
    empty: css({ color: colors.muted, margin: `${spacing.lg} 0 0` }),
  }
}
