export const RESOLUTIONS = {
  '1080p': { width: 1920, height: 1080 },
  '2k': { width: 2560, height: 1440 },
  shorts: { width: 1080, height: 1920 },
  square: { width: 1080, height: 1080 },
} as const;

export const MAX_DURATION_SECONDS = 300; // 5 minutes max

export const FONTS = {
  sans: '"Inter", "Noto Sans Bengali", "Hind Siliguri", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  mono: '"JetBrains Mono", "Fira Code", ui-monospace, SFMono-Regular, Menlo, monospace',
};

export const PALETTES = {
  studio: {
    bg: '#09090B',
    surface: 'rgba(24, 24, 27, 0.72)',
    border: 'rgba(255, 255, 255, 0.12)',
    text: '#FAFAFA',
    muted: '#A1A1AA',
    accent: '#3B82F6',
    accentSecondary: '#8B5CF6',
    success: '#10B981',
  },
  medispark: {
    bg: '#0A0A0A',
    surface: 'rgba(20, 20, 20, 0.85)',
    border: 'rgba(220, 38, 38, 0.35)',
    text: '#FFFFFF',
    muted: '#D4D4D8',
    accent: '#DC2626',
    accentSecondary: '#EF4444',
    success: '#22C55E',
  },
  bloodArena: {
    bg: '#0F0708',
    surface: 'rgba(30, 12, 14, 0.82)',
    border: 'rgba(183, 28, 28, 0.45)',
    text: '#FFFFFF',
    muted: '#E4C4C7',
    accent: '#B71C1C',
    accentSecondary: '#EF5350',
    success: '#22C55E',
  },
} as const;

export type PaletteKey = keyof typeof PALETTES;

/**
 * Returns a uniform scale factor relative to a 1920px wide 1080p canvas
 * so 2K (2560x1440) renders with identical crisp proportions.
 */
export const getCanvasScale = (width: number, height: number): number => {
  const isVertical = height > width;
  return isVertical ? width / 1080 : width / 1920;
};
