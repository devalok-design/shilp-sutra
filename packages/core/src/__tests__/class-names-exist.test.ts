// @vitest-environment node
import { readdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'

import { __unstable__loadDesignSystem as loadDesignSystem } from 'tailwindcss'
import { beforeAll, describe, expect, it } from 'vitest'

/**
 * A class name with a token that does not exist fails without a sound: no CSS,
 * no error, and a part of the component is not there. So this asks Tailwind
 * itself, with the stylesheet that apps import, for every class in the source.
 */

const ROOT = resolve(import.meta.dirname, '../..')
const SRC = join(ROOT, 'src')
const { resolve: find } = createRequire(import.meta.url)

/** The start of a Tailwind class that takes a value. */
const TAKES_A_VALUE =
  /^-?(?:bg|text|border|ring|outline|fill|stroke|divide|from|via|to|shadow|drop-shadow|rounded|[pm][xytblrse]?|gap|space|[hw]|size|z|font|leading|tracking|duration|ease|delay|inset|top|left|right|bottom|start|end|opacity|animate|decoration|caret|accent|placeholder|min|max|blur|backdrop|scale|translate|rotate|grid|col|row|basis|scroll|underline-offset)-./

/** Strings that look like a class and are something else. */
const NOT_A_CLASS = new Set([
  // Values of `placement`, `position` and data attributes.
  ...['top', 'bottom', 'left', 'right'].flatMap((side) =>
    ['start', 'end', 'center', 'left', 'right'].map((align) => `${side}-${align}`),
  ),
  'from-start', 'from-end', 'to-start', 'to-end',
  'border-box',
  'font-size',
  // Names the components give to their own parts.
  'fill-static',
  'row-link',
  'grid-lines',
])

/** Names of groups for tailwind-merge, not classes. */
const SKIP = /(?:\.(?:test|stories)\.tsx?|\.mdx?|Showcase\.tsx|ui\/lib\/utils\.ts)$|__tests__|^primitives\//

/** `hover:data-[state=open]:!bg-x` becomes `bg-x`. */
const withoutVariants = (name: string) => name.replace(/^(?:(?:[^:[\]()]|\[[^\]]*\]|\([^)]*\))+:)+/, '').replace(/^!/, '')

function classNamesIn(code: string): string[] {
  const withoutComments = code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '$1')
  return withoutComments
    .split(/[\s'"`{}]+/)
    .filter((word) => /^[a-z@![*-][\w\-:[\]()/.%&>=*,#!@+~]*[\w\])!%]$/.test(word))
    .filter((word) => {
      const name = withoutVariants(word)
      return TAKES_A_VALUE.test(name) && !/^[^[(]*=/.test(name) && !NOT_A_CLASS.has(name)
    })
}

async function loadStylesheet(id: string, base: string) {
  const path = id.startsWith('.')
    ? resolve(base, id)
    : id === 'tw-animate-css'
      ? join(ROOT, 'node_modules/tw-animate-css/dist/tw-animate.css')
      : find(`${id}/index.css`)
  return { path, base: dirname(path), content: readFileSync(path, 'utf8') }
}

describe('class names in the source', () => {
  let missing: (names: string[]) => string[]

  beforeAll(async () => {
    const entry = join(SRC, 'tokens/shilp-sutra.css')
    const system = await loadDesignSystem(`@import "tailwindcss";\n${readFileSync(entry, 'utf8')}`, {
      base: dirname(entry),
      loadStylesheet,
    })
    missing = (names) => {
      const css = system.candidatesToCss(names)
      return names.filter((_, i) => css[i] === null)
    }
  })

  it('finds a token that does not exist, also behind variants', () => {
    const code = `cn('bg-surface-active p-ds-03', on && 'dark:hover:text-surface-foo', "data-[side=top]:rounded-nope!")`
    expect(missing(classNamesIn(code))).toEqual([
      'bg-surface-active',
      'dark:hover:text-surface-foo',
      'data-[side=top]:rounded-nope!',
    ])
  })

  it('all of them exist', () => {
    const where = new Map<string, string>()
    for (const file of readdirSync(SRC, { recursive: true, encoding: 'utf8' })) {
      if (!/\.tsx?$/.test(file) || SKIP.test(file)) continue
      for (const name of classNamesIn(readFileSync(join(SRC, file), 'utf8'))) {
        if (!where.has(name)) where.set(name, file)
      }
    }
    expect(where.size).toBeGreaterThan(1000)
    expect(missing([...where.keys()]).map((name) => `${where.get(name)}: ${name}`)).toEqual([])
  })
})
