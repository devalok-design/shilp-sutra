import { readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

import { describe, expect, it } from 'vitest'

// A `var()` with a name that no stylesheet sets is dropped by the browser without a word,
// and the element gets the size or colour of its parent. Neither TypeScript nor Tailwind sees it.
const SRC = resolve(__dirname, '..')
const files = readdirSync(SRC, { recursive: true, encoding: 'utf8' }).map((file) => join(SRC, file))
const read = (file: string) => readFileSync(file, 'utf8')
// Ours only. Others, such as `--radix-*`, are set while the page runs.
const TOKEN = /^--(?:color|text|typo|spacing|radius|shadow|font|duration|ease|z|leading|tracking|opacity|size|action|chart|animate)-/

const defined = new Set(
  files.filter((file) => file.endsWith('.css')).flatMap((file) => [...read(file).matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]!)),
)

export function unknownVariables(source: string) {
  // `var(--x)`, and the short forms of Tailwind: `bg-(--x)`, `text-(length:--x)`.
  return [...source.matchAll(/(?:var|-)\(\s*(?:[a-z-]+:)?(--[\w-]+)(?!\$|[\w-])/g)]
    .map((m) => m[1]!)
    .filter((name) => TOKEN.test(name) && !name.endsWith('-') && !defined.has(name))
}

describe('CSS variables in the source', () => {
  it('finds a name that no stylesheet sets', () => {
    expect(defined.size).toBeGreaterThan(300)
    expect(unknownVariables("'var(--text-body-sm)' 'var(--typo-body-sm-size)' 'var(--radix-x)'")).toEqual(['--text-body-sm'])
    expect(unknownVariables("'bg-(--color-nope) text-(length:--text-nope) bg-(--color-accent-9)'")).toEqual(['--color-nope', '--text-nope'])
  })

  it('all exist', () => {
    const wrong = files
      .filter((file) => /\.(tsx?|css)$/.test(file) && !/\.test\.tsx?$/.test(file))
      .flatMap((file) => unknownVariables(read(file)).map((name) => `${file.slice(SRC.length + 1)}: ${name}`))
    expect(wrong).toEqual([])
  })
})
