import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

import { cn } from '../utils'

const tokensDir = join(__dirname, '../../../tokens')
const css = readdirSync(tokensDir)
  .filter((file) => file.endsWith('.css'))
  .map((file) => readFileSync(join(tokensDir, file), 'utf8'))
  .join('\n')
const names = (pattern: RegExp) => [...new Set([...css.matchAll(pattern)].map((match) => match[1]!))]
const tokens = names(/^\s*--spacing-([a-z0-9-]+)\s*:/gm)

// Every token scale and custom utility, with a plain class that sets the same property.
const scales: [string, string[], string][] = [
  ['rounded', names(/^\s*--(radius-[a-z0-9-]+)\s*:/gm).map((name) => name.replace('radius', 'rounded')), 'rounded-none'],
  // The last four are parts of other shadows, not shadows.
  ['shadow', names(/^\s*--(shadow-(?!color|strength|transition|\w+-internal)[a-z0-9-]+)\s*:/gm), 'shadow-none'],
  ['leading', names(/^\s*--(leading-[a-z0-9-]+)\s*:/gm), 'leading-5'],
  ['tracking', names(/^\s*--(tracking-[a-z0-9-]+)\s*:/gm), 'tracking-normal'],
  ['ease', names(/^\s*--(ease-[a-z0-9-]+)\s*:/gm), 'ease-in'],
  ['animate', names(/^\s*--(animate-[a-z0-9-]+)\s*:/gm), 'animate-none'],
  ['text', [...names(/^\s*--(text-ds-[a-z0-9-]+)\s*:/gm), ...names(/^@utility (text-[a-z0-9-]+)/gm)], 'text-sm'],
  ['z', names(/^@utility (z-[a-z0-9-]+)/gm), 'z-0'],
  ['duration', names(/^@utility (duration-[a-z0-9-]+)/gm), 'duration-200'],
  ['opacity', names(/^@utility (opacity-[a-z0-9-]+)/gm), 'opacity-100'],
  ['border', names(/^@utility (border-(?:ds-[a-z]+|focus))/gm), 'border-0'],
  ['max-w', names(/^@utility (max-w-[a-z0-9-]+)/gm), 'max-w-none'],
  ['bg-gradient', names(/^@utility (bg-gradient-[a-z0-9-]+)/gm), 'bg-none'],
]

describe('cn', () => {
  it('reads the spacing tokens from the CSS', () => {
    expect(tokens.length).toBeGreaterThan(25)
    expect(tokens).toContain('ds-md')
  })

  it.each(tokens)('a later class replaces a size of %s, and the other way round', (token) => {
    expect(cn(`w-${token} h-${token}`, 'w-auto h-5')).toBe('w-auto h-5')
    expect(cn('w-auto h-5', `w-${token} h-${token}`)).toBe(`w-${token} h-${token}`)
    expect(cn(`p-${token}`, 'p-0')).toBe('p-0')
  })
  it.each(scales)('knows every %s class', (_, classes, plain) => {
    expect(classes.length).toBeGreaterThan(1)
    for (const name of classes) {
      expect(cn(name, plain)).toBe(plain)
      expect(cn(plain, name)).toBe(name)
    }
  })

  it('keeps a token line height when a text size follows', () => {
    expect(cn('leading-ds-none', 'text-body-md')).toBe('leading-ds-none text-body-md')
  })

  it('does not take a size, a width or a shadow for a colour', () => {
    expect(cn('text-overline text-accent-11')).toBe('text-overline text-accent-11')
    expect(cn('text-ds-2xs text-accent-11')).toBe('text-ds-2xs text-accent-11')
    expect(cn('border-ds-sm border-accent-9')).toBe('border-ds-sm border-accent-9')
    expect(cn('bg-gradient-brand bg-accent-9')).toBe('bg-gradient-brand bg-accent-9')
    expect(cn('shadow-raised shadow-accent-9')).toBe('shadow-raised shadow-accent-9')
    expect(cn('border-card border-0')).toBe('border-card border-0')
  })
})
