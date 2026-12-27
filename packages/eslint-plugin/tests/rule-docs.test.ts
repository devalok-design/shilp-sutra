import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

import { rules } from '../src/rules'

/**
 * The generated page must not tell a reader to set a warn-only rule to
 * `error`: these rules stay at `warn` in every preset.
 */
describe('generated rule docs', () => {
  it.each(Object.entries(rules))('%s: the config snippet uses the right severity', (name, rule) => {
    const page = readFileSync(new URL(`../docs/rules/${name}.md`, import.meta.url), 'utf8')
    const severity = rule.meta.docs?.warnOnly ? 'warn' : 'error'
    expect(page).toContain(`rules: { 'shilp-sutra/${name}': '${severity}' }`)
  })
})
