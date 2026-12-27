import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

import { cn } from '../utils'

const tokensDir = join(__dirname, '../../../tokens')
const tokens = new Set(
  readdirSync(tokensDir)
    .filter((file) => file.endsWith('.css'))
    .flatMap((file) => [...readFileSync(join(tokensDir, file), 'utf8').matchAll(/^\s*--spacing-([a-z0-9-]+)\s*:/gm)])
    .map((match) => match[1]!),
)

describe('cn', () => {
  it('reads the spacing tokens from the CSS', () => {
    expect(tokens.size).toBeGreaterThan(25)
    expect(tokens).toContain('ds-md')
  })

  it.each([...tokens])('a later class replaces a size of %s, and the other way round', (token) => {
    expect(cn(`w-${token} h-${token}`, 'w-auto h-5')).toBe('w-auto h-5')
    expect(cn('w-auto h-5', `w-${token} h-${token}`)).toBe(`w-${token} h-${token}`)
    expect(cn(`p-${token}`, 'p-0')).toBe('p-0')
  })
})
