# `no-raw-spacing`

Use the `ds-*` spacing token (`p-ds-05`) instead of the raw Tailwind step (`p-4`) when one exists.

| | |
|---|---|
| Type | `suggestion` |
| Category | `recommended` |
| Presets | `recommended` (warn), `strict` (warn) |
| Fixable | no |
| Applies from | `0.61.1` |

## Why

Padding, margin, gap and space utilities on Tailwind's numeric scale
(`p-4`, `gap-2`, `mt-6`, `px-3`, `space-y-4`) bypass the design system's
spacing tokens. Shilp Sutra's `--spacing-ds-*` scale (`semantic.css`) has a
token for most of those steps, and using it keeps spacing on one scale the
system can retune in one place.

Tailwind's numeric step N is N × 0.25rem, which is N × 4px at the default
16px root font size. The tokens are fixed px. So the two are the same size at
a 16px root and only there: with another root font size, or a reader's larger
browser font size, `p-4` scales and `p-ds-05` stays 16px.

Mapping, step → token:
  0.5 → ds-01 (2px)    1 → ds-02 (4px)    1.5 → ds-02b (6px)
  2 → ds-03 (8px)      3 → ds-04 (12px)   4 → ds-05 (16px)
  5 → ds-05b (20px)    6 → ds-06 (24px)   7 → ds-06b (28px)
  8 → ds-07 (32px)     10 → ds-08 (40px)  12 → ds-09 (48px)
  16 → ds-10 (64px)    20 → ds-11 (80px)  24 → ds-12 (96px)
  40 → ds-13 (160px)

Steps with no token (`p-2.5`, `gap-9`, `mt-14` …), `0`, `px`, `auto` and
arbitrary values (`p-[13px]`) are left alone. Width, height, size and inset
utilities are out of scope. Reads `className` and class helpers
(`cn`, `clsx`, `cva` …); see `util/class-strings.ts`.

Warn-only, never escalated to error (not even in `strict`). Each report
offers the token as an editor suggestion; there is no bulk autofix,
because an off-scale value is sometimes deliberate.

## What it reports

**`rawSpacing`**

> `{{token}}` uses the raw Tailwind scale. Use the design-system token `{{replacement}}` (same size at a 16px root font size).

**`useToken`**

> Replace `{{token}}` with `{{replacement}}`.

## Configuration

```js
// eslint.config.js — flat config
import shilpSutra from '@devalok/eslint-plugin-shilp-sutra'

export default [
  shilpSutra.configs['flat-recommended'],
]
```

Or enable just this rule:

```js
{
  plugins: { 'shilp-sutra': shilpSutra },
  rules: { 'shilp-sutra/no-raw-spacing': 'warn' },
}
```

---

<sub>Generated from `src/rules/no-raw-spacing.ts` by `scripts/generate-rule-docs.mjs`. Edit the rule's metadata, not this file.</sub>
