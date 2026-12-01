/**
 * SleepyKoala Studio Design Tokens — Clean Monochrome Neutral + Single Cobalt Accent
 * Dynamic Light/Dark palette backed by CSS light-dark() variables in src/index.css.
 * Zero competing multi-color clutter, zero neon glows.
 */
export const studioTokens = {
  typography: {
    headingPrimary: 'var(--text-heading-primary)',
    headingSecondary: 'var(--text-heading-secondary)',
    body: 'var(--text-body)',
    secondary: 'var(--text-secondary)',
    metadata: 'var(--text-metadata)',
    disabled: 'var(--text-disabled)',
  },

  accents: {
    primary: {
      default: 'var(--accent)',
      hover: 'var(--accent-hover)',
      text: 'var(--accent-text)',
      surface: 'var(--accent-soft)',
      border: 'var(--accent-border)',
    },
    neutral: {
      default: 'var(--text-heading-secondary)',
      hover: 'var(--text-heading-primary)',
      surface: 'var(--bg-surface)',
      border: 'var(--border-default)',
    },
  },

  surfaces: {
    base: 'var(--bg-main)',
    card: 'var(--bg-card)',
    cardHover: 'var(--bg-card-hover)',
    navbar: 'var(--bg-navbar)',
    border: 'var(--border-subtle)',
    borderHighlight: 'var(--border-highlight)',
  },
} as const;

export const typographyTokens = studioTokens.typography;
