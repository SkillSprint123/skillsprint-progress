export const tokens = {
  colors: {
    background: '#f6f8fb',
    surface: '#ffffff',
    text: '#263b52',
    muted: '#64748b',
    accent: '#2e70b2',
    active: '#eaf2fb',
    border: '#e1e9f2',
    warm: '#fff3e5',
    orange: '#9e602e',
    focus: '#e6eff8',
    track: '#edf1f5',
    danger: '#9f2c29',
  },
  fontFamily:
    '"SkillSprint Inter", "SkillSprint Progress Inter", system-ui, sans-serif',
  spacing: {
    xs: '6px',
    sm: '12px',
    md: '16px',
    lg: '24px',
    xl: '28px',
    panel: 'clamp(16px, 3cqi, 30px)',
  },
  radii: { icon: '16px', button: '16px', card: '28px', pill: '999px' },
  sizes: { icon: '48px', chart: '130px', control: '44px', max: '1140px' },
  narrow: '@container skillsprint-progress (max-width: 660px)',
} as const
