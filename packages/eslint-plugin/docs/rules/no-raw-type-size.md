# `no-raw-type-size`

`text-ds-xs` / `text-ds-2xs` are badge and chip sizes. Use `text-ds-sm` or larger for other text.

| | |
|---|---|
| Type | `suggestion` |
| Category | `recommended` |
| Presets | `recommended` (warn), `strict` (warn) |
| Fixable | no |
| Applies from | `0.61.1` |

## Why

`text-ds-xs` (10px) and `text-ds-2xs` (9px) are sized for badges, chips and
other micro labels. Used for ordinary text they are too small to read
comfortably; the smallest text size for running text is `text-ds-sm` (12px).

Kept deliberately simple: the classes are allowed when the element is a
Badge or Chip (`<Badge>`, `<StatusBadge>`, `<Chip>`, `<Foo.Badge>`), or when
the file itself is a badge or chip file (name contains `badge` or `chip`).
Everywhere else they are reported. Reads `className` and class helpers
(`cn`, `clsx`, `cva` …).

Warn-only, never escalated to error (not even in `strict`): a dense data
view can have a real reason for 10px text, so this asks for a second look.

## What it reports

**`microText`**

> `{{token}}` is a badge/chip size ({{px}}). For other text use `text-ds-sm` (12px) or larger, or move the text into a Badge.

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
  rules: { 'shilp-sutra/no-raw-type-size': 'error' },
}
```

---

<sub>Generated from `src/rules/no-raw-type-size.ts` by `scripts/generate-rule-docs.mjs`. Edit the rule's metadata, not this file.</sub>
