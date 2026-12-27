import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

// `selectedColor="accent"` puts the words of an item in step 11 of the theme's
// accent, on the page, on a panel, under the pointer and on the grey block.
const css = readFileSync(join(__dirname, '../primitives.css'), 'utf8')
const split = css.indexOf('.dark {')
const themes = { light: css.slice(0, split), dark: css.slice(split) }

/** The greys behind an item: page, panel, pointer, block. See semantic.css. */
const GROUNDS = { light: ['neutral-0', 'neutral-2', 'neutral-3'], dark: ['neutral-1', 'neutral-2', 'neutral-3', 'neutral-4'] }

function luminance(theme: 'light' | 'dark', name: string) {
  const value = themes[theme].match(new RegExp(`--${name}:\\s*([^;]+);`))?.[1]
  if (value === '#ffffff') return 1
  const [L, C, H] = value!.match(/[\d.]+/g)!.map(Number)
  const a = C * Math.cos((H * Math.PI) / 180)
  const b = C * Math.sin((H * Math.PI) / 180)
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  const clip = (v: number) => Math.min(1, Math.max(0, v))
  return (
    0.2126 * clip(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s) +
    0.7152 * clip(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s) +
    0.0722 * clip(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)
  )
}

function contrast(theme: 'light' | 'dark', text: string, ground: string) {
  const [a, b] = [luminance(theme, text), luminance(theme, ground)]
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}

describe('the accent colour of a selected item is readable', () => {
  const ramps = [...new Set([...css.matchAll(/--([a-z]+)-11:/g)].map(([, name]) => name))]

  it('knows the palettes and a contrast', () => {
    expect(ramps.length).toBeGreaterThan(10)
    expect(contrast('dark', 'neutral-1', 'neutral-1')).toBe(1)
  })

  it.each(['light', 'dark'] as const)('in %s, with each palette as the accent', (theme) => {
    const low = ramps.flatMap((ramp) =>
      GROUNDS[theme].map((ground) => ({ ramp, ground, ratio: contrast(theme, `${ramp}-11`, ground) })).filter(({ ratio }) => ratio < 4.5),
    )
    expect(low).toEqual([])
  })
})
