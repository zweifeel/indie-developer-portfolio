/**
 * SleepyKoala Studio Design Tokens — Anti-Slop Warm Studio Palette
 * Grounded Warm Charcoal (#111317), Warm Alabaster (#F2F0EB),
 * Terracotta (#D97757), Muted Sage (#6B9E78), and Steel Blue (#7FA1C3).
 * Zero neon glows, zero gradient text.
 */
export const studioTokens = {
  typography: {
    headingPrimary: '#F2F0EB',
    headingSecondary: '#E5E2DC',
    body: '#D6D3CD',
    secondary: '#9E9B95',
    metadata: '#78756F',
    disabled: '#57544F',
  },

  accents: {
    terracotta: {
      default: '#D97757',
      hover: '#C56445',
      surface: 'rgba(217, 119, 87, 0.12)',
      border: 'rgba(217, 119, 87, 0.36)',
    },
    sage: {
      default: '#6B9E78',
      hover: '#598A66',
      surface: 'rgba(107, 158, 120, 0.12)',
      border: 'rgba(107, 158, 120, 0.36)',
    },
    steel: {
      default: '#7FA1C3',
      hover: '#698EB3',
      surface: 'rgba(127, 161, 195, 0.12)',
      border: 'rgba(127, 161, 195, 0.36)',
    },
    ochre: {
      default: '#D4A359',
      hover: '#BF8E45',
      surface: 'rgba(212, 163, 89, 0.12)',
      border: 'rgba(212, 163, 89, 0.36)',
    },
  },

  surfaces: {
    base: '#111317',
    card: '#181B21',
    cardHover: '#1F232B',
    navbar: '#0F1115',
    border: '#272B35',
    borderHighlight: '#3A404E',
  },
} as const;

export const typographyTokens = studioTokens.typography;
