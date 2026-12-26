import type { IconSize, IconStroke } from '../icon-context'

/** Stroke weight → strokeWidth per size tier (lighter strokes on smaller icons). */
export const ICON_STROKE_WIDTH: Record<IconStroke, Record<IconSize, number>> = {
  light:   { xs: 1.25, sm: 1.5, md: 1.5, lg: 1.75, xl: 2,    '2xl': 2 },
  regular: { xs: 1.5,  sm: 2,   md: 2,   lg: 2,    xl: 2,    '2xl': 2.25 },
  bold:    { xs: 2,    sm: 2.5, md: 2.5, lg: 2.5,  xl: 2.5,  '2xl': 2.5 },
}
