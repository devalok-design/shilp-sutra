/**
 * Focus-ring geometry checks for Storybook play tests (real Chromium).
 *
 * A focus ring is drawn as an outline or as a box-shadow outside the element's
 * border box. It is lost in two ways a jsdom test cannot see:
 *  - an ancestor with `overflow` other than visible (or clip-path / contain:
 *    paint) cuts the part of the ring outside its padding box;
 *  - a neighbouring element paints over the ring, or the ring's outer edge has
 *    the same colour as the neighbour it lands on.
 *
 * These helpers read the ring from computed styles and measure it against the
 * layout. The maths follow tools/ring-sweep.mjs from the 2026-12 focus-ring
 * audit, which found the cases these tests guard.
 */

export type Box = { left: number; top: number; right: number; bottom: number }
type Side = 'left' | 'top' | 'right' | 'bottom'
type Shadow = { inset: boolean; x: number; y: number; blur: number; spread: number; color: string }

/** Split a computed `box-shadow` into its layers. */
export function parseShadows(value: string): Shadow[] {
  if (!value || value === 'none') return []
  const parts: string[] = []
  let depth = 0
  let cur = ''
  for (const ch of value) {
    if (ch === '(') depth++
    if (ch === ')') depth--
    if (ch === ',' && depth === 0) {
      parts.push(cur)
      cur = ''
    } else cur += ch
  }
  parts.push(cur)
  return parts.map((raw) => {
    const p = raw.trim()
    const m = p.match(/((?:rgba?|oklch|oklab|lab|lch|color|hsla?)\([^)]*\)|#[0-9a-f]+|transparent)/i)
    const color = m ? m[1] : ''
    const rest = p.replace(color, '')
    const nums = (rest.match(/-?[\d.]+px/g) ?? []).map(parseFloat)
    return { inset: /\binset\b/.test(rest), x: nums[0] ?? 0, y: nums[1] ?? 0, blur: nums[2] ?? 0, spread: nums[3] ?? 0, color }
  })
}

/** Resolve any CSS colour to sRGB bytes by painting it on a canvas. */
export function toRgb(color: string): [number, number, number, number] {
  const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!
  ctx.clearRect(0, 0, 1, 1)
  ctx.fillStyle = color
  ctx.fillRect(0, 0, 1, 1)
  const d = ctx.getImageData(0, 0, 1, 1).data
  return [d[0], d[1], d[2], d[3] / 255]
}

/** WCAG contrast ratio of two opaque colours. */
export function contrast(a: string, b: string): number {
  const lum = (c: string) => {
    const [r, g, bl] = toRgb(c).map((v, i) => (i < 3 ? v / 255 : v))
    const lin = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(bl)
  }
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

/**
 * The ring's painted bands outside the border box, innermost first:
 * solid (unblurred, opaque enough) outward box-shadows and the outline.
 */
export function ringBands(el: Element): { width: number; color: string }[] {
  const s = getComputedStyle(el)
  const bands: { width: number; color: string }[] = []
  for (const sh of parseShadows(s.boxShadow)) {
    if (sh.inset || sh.blur > 0.5 || sh.spread <= 0) continue
    if (toRgb(sh.color)[3] < 0.3) continue
    bands.push({ width: sh.spread, color: sh.color })
  }
  if (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0 && toRgb(s.outlineColor)[3] > 0) {
    bands.push({ width: parseFloat(s.outlineWidth) + parseFloat(s.outlineOffset || '0'), color: s.outlineColor })
  }
  return bands.sort((a, b) => a.width - b.width)
}

/**
 * The element that draws the ring for focused `el`: `el` itself, or (as with
 * Input, whose wrapper uses `focus-within:ring-*`) the nearest of its four
 * closest ancestors that matches :focus-within and draws one.
 */
export function ringCarrier(el: Element): Element {
  if (ringBands(el).length) return el
  let a = el.parentElement
  for (let i = 0; i < 4 && a; i++, a = a.parentElement) {
    if (a.matches(':focus-within') && ringBands(a).length) return a
  }
  return el
}

/**
 * Contrast between the ring's coloured band and whatever lies just outside it
 * where it lands on a neighbour with background `fill`: the next band out
 * (e.g. a halo in the offset colour), or `fill` itself when the ring is the
 * outermost band. Below 3:1 the ring melts into the neighbour on that side.
 */
export function ringEdgeContrast(el: Element, fill: string): number {
  const bands = ringBands(ringCarrier(el))
  if (!bands.length) return 1
  const same = (a: string, b: string) => toRgb(a).join() === toRgb(b).join()
  // The ring is the outermost band not drawn in the offset (innermost) colour.
  const offset = bands.length > 1 ? bands[0].color : null
  let i = bands.length - 1
  while (i > 0 && offset && same(bands[i].color, offset)) i--
  const outside = i + 1 < bands.length ? bands[i + 1].color : fill
  return contrast(bands[i].color, outside)
}

/** The rectangle the ring paints, in viewport coordinates. */
export function ringBox(focused: Element): Box {
  const el = ringCarrier(focused)
  const r = el.getBoundingClientRect()
  const ext = Math.max(0, ...ringBands(el).map((b) => b.width))
  return { left: r.left - ext, top: r.top - ext, right: r.right + ext, bottom: r.bottom + ext }
}

const createsContainingBlock = (s: CSSStyleDeclaration) =>
  s.transform !== 'none' || s.filter !== 'none' || s.perspective !== 'none' || /paint|layout|strict|content/.test(s.contain)

/** The next ancestor whose overflow can clip `el` (follows the containing-block chain). */
function clipParent(el: Element): Element | null {
  const pos = getComputedStyle(el).position
  let p = el.parentElement
  if (pos === 'fixed') {
    while (p && p !== document.documentElement) {
      if (createsContainingBlock(getComputedStyle(p))) return p
      p = p.parentElement
    }
    return null
  }
  if (pos === 'absolute') {
    while (p && p !== document.documentElement) {
      const s = getComputedStyle(p)
      if (s.position !== 'static' || createsContainingBlock(s)) return p
      p = p.parentElement
    }
    return null
  }
  return p
}

export type Clip = { by: Element; sides: Partial<Record<Side, number>> }

/** Every ancestor that cuts the focus ring of `el`, with how many px per side (>= 1 px). */
export function ringClips(focused: Element): Clip[] {
  const el = ringCarrier(focused)
  const ring = ringBox(el)
  const out: Clip[] = []
  for (let a = clipParent(el); a && a !== document.body && a !== document.documentElement; a = clipParent(a)) {
    const s = getComputedStyle(a)
    const cp = s.clipPath && s.clipPath !== 'none'
    const paint = /paint|strict|content/.test(s.contain)
    const cx = s.overflowX !== 'visible' || cp || paint
    const cy = s.overflowY !== 'visible' || cp || paint
    if (!cx && !cy) continue
    const r = a.getBoundingClientRect()
    const box: Box = cp
      ? { left: r.left, top: r.top, right: r.right, bottom: r.bottom }
      : { left: r.left + a.clientLeft, top: r.top + a.clientTop, right: r.left + a.clientLeft + a.clientWidth, bottom: r.top + a.clientTop + a.clientHeight }
    if (!cp && (s.overflowX === 'clip' || s.overflowY === 'clip')) {
      const m = parseFloat(s.overflowClipMargin) || 0
      box.left -= m
      box.top -= m
      box.right += m
      box.bottom += m
    }
    const sides: Partial<Record<Side, number>> = {}
    if (cx && box.left - ring.left >= 1) sides.left = box.left - ring.left
    if (cx && ring.right - box.right >= 1) sides.right = ring.right - box.right
    if (cy && box.top - ring.top >= 1) sides.top = box.top - ring.top
    if (cy && ring.bottom - box.bottom >= 1) sides.bottom = ring.bottom - box.bottom
    if (Object.keys(sides).length) out.push({ by: a, sides })
  }
  return out
}

/** Readable summary of ringClips() for test messages; '' when nothing clips. */
export function describeClips(el: Element): string {
  return ringClips(el)
    .map((c) => {
      const cls = (c.by.getAttribute('class') ?? '').split(/\s+/).filter((x) => /overflow|clip/.test(x)).join(' ')
      const sides = Object.entries(c.sides).map(([k, v]) => `${k} ${v!.toFixed(1)}px`).join(', ')
      return `<${c.by.tagName.toLowerCase()} ${cls}> cuts ${sides}`
    })
    .join('; ')
}

/** True when two boxes share any area. */
export function overlaps(a: Box, b: Box): boolean {
  return a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom
}

/**
 * True when `a` paints above `b`. Covers the case these tests need: two
 * elements whose stacking is decided by z-index on themselves or their
 * ancestors below the common ancestor; ties go to document order.
 */
export function paintsAbove(a: Element, b: Element): boolean {
  const chain = (e: Element) => {
    const out: Element[] = []
    for (let n: Element | null = e; n; n = n.parentElement) out.unshift(n)
    return out
  }
  const ca = chain(a)
  const cb = chain(b)
  let i = 0
  while (i < ca.length && i < cb.length && ca[i] === cb[i]) i++
  const z = (path: Element[]) => {
    for (const n of path) {
      const s = getComputedStyle(n)
      if (s.zIndex !== 'auto' && (s.position !== 'static' || /flex|grid/.test(getComputedStyle(n.parentElement!).display))) return Number(s.zIndex)
    }
    return path.some((n) => getComputedStyle(n).position !== 'static') ? 0 : -1
  }
  const za = z(ca.slice(i))
  const zb = z(cb.slice(i))
  if (za !== zb) return za > zb
  return !!(ca[i].compareDocumentPosition(cb[i]) & Node.DOCUMENT_POSITION_PRECEDING)
}

/**
 * Settings for a focus-ring test story: kept out of the docs page and the
 * sidebar, and not snapshotted by Chromatic (the play function leaves a
 * focused state behind). Vitest still runs it.
 */
export const ringTestStory = {
  tags: ['!autodocs', '!dev'],
  parameters: { chromatic: { disableSnapshot: true } },
}

/**
 * Focus `el` the way a keyboard user would see it: checks that it is focused
 * and `:focus-visible` (so a ring is drawn), then waits for the ring's
 * transition to finish so computed styles hold the final ring.
 */
export async function focusWithRing(el: HTMLElement): Promise<void> {
  el.focus()
  if (document.activeElement !== el) throw new Error(`expected focus on ${el.outerHTML.slice(0, 80)}`)
  if (!el.matches(':focus-visible')) throw new Error('element is focused but not :focus-visible, so no ring is drawn')
  // The ring may sit on a focus-within ancestor, so settle those too.
  const nodes: Element[] = [el]
  for (let a = el.parentElement, i = 0; a && i < 4; a = a.parentElement, i++) nodes.push(a)
  await Promise.all(nodes.flatMap((n) => n.getAnimations()).map((a) => a.finished))
}
