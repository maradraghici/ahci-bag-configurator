/*
 * Chart colours on the dark liquid-glass surface. Validated (lightness band, chroma,
 * CVD separation, normal-vision separation, ≥3:1 contrast) against #2A1A10 in this order.
 * They are the lighter steps of the brand's cobalt and leather: #023e8a and #8B4A24 fall
 * below 3:1 on the dark glass, so marks use these instead (docs/METRICS.md notes this).
 */
export const SERIES = {
  saddle: '#D08A5A',
  cobalt: '#4D8BE8',
  brass: '#B59A3A'
} as const;

export const ZONE_COLOR = { wet: SERIES.cobalt, dry: SERIES.saddle } as const;
export const DEVICE_COLOR = { mobile: SERIES.saddle, tablet: SERIES.cobalt, desktop: SERIES.brass } as const;

export const AXIS = 'rgba(246, 238, 229, 0.52)';
export const GRID = 'rgba(246, 238, 229, 0.08)';
export const CURSOR = 'rgba(255, 245, 235, 0.06)';
export const TARGET = '#F2C9A2';

export const tick = { fill: AXIS, fontSize: 12 };
