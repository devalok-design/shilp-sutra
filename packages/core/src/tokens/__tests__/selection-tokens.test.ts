import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

// The look of a current or picked item is one setting for the whole library, so a
// size or colour typed in one place would not follow the theme or that setting.
const SRC = join(__dirname, '../..')

/** A typed length, percentage or colour. Zero and angles are allowed. */
const RAW =
  /(?<![\w.-])(?!0(?:px|rem|em|%)?\b)\d*\.?\d+(?:px|rem|em|ch|lh|%)(?![\w-])|#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch|color-mix)\(/gi

const withoutComments = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, '')

const raw = (text: string) => text.match(RAW) ?? []

function selectionCss() {
  const css = withoutComments(readFileSync(join(SRC, 'tokens/utilities.css'), 'utf8'))
  const start = css.indexOf('[data-selected-mark]')
  const end = css.indexOf('@utility pt-safe')
  expect(start).toBeGreaterThan(-1)
  expect(end).toBeGreaterThan(start)
  // `1lh` is the height of the row's own line, not a typed size.
  return css.slice(start, end).replaceAll('1lh', '')
}

function componentFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return componentFiles(path)
    return /\.tsx?$/.test(entry.name) && !/\.(test|stories)\.tsx?$/.test(entry.name) ? [path] : []
  })
}

describe('the look of a selected item comes from tokens', () => {
  it('finds a typed value', () => {
    expect(raw('width: 7px; margin: 0 1.5px; color: #c2185b; gap: 0px; rotate: 45deg')).toEqual(['7px', '1.5px', '#c2185b'])
    expect(raw('background: color-mix(in oklab, red 9%, transparent)')).toEqual(['color-mix(', '9%'])
    expect(raw('padding: var(--spacing-ds-02); border-width: var(--border-width-md) 0')).toEqual([])
  })

  it('has no typed value in utilities.css', () => {
    expect(raw(selectionCss())).toEqual([])
  })

  it('has no typed value where a component changes the mark', () => {
    const found = componentFiles(SRC).flatMap((path) =>
      [...readFileSync(path, 'utf8').matchAll(/\[--selected-[^\]]+\]/g)].map(([rule]) => ({ path, rule })),
    )
    expect(found.length).toBeGreaterThan(5)
    expect(found.filter(({ rule }) => raw(rule).length > 0)).toEqual([])
  })

  it('has no `after:` class beside the mark, which would draw it when none is asked for', () => {
    const lists = componentFiles(SRC).flatMap((path) =>
      [...readFileSync(path, 'utf8').matchAll(/(['"`])[^'"`]*selected-mark[^'"`]*\1/g)].map(([list]) => list),
    )
    expect(lists.filter((list) => /(?:^|[\s:'"`])after:/.test(list))).toEqual([])
  })
})
