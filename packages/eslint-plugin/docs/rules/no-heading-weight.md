# `no-heading-weight`

No hand-set `font-medium|semibold|bold` on `h1`–`h6` or next to a `text-heading-*` composite, which already sets the weight.

| | |
|---|---|
| Type | `suggestion` |
| Category | `recommended` |
| Presets | `recommended` (warn), `strict` (warn) |
| Fixable | no |
| Applies from | `0.61.1` |

## Why

Heading weight belongs to the type scale, not to each call site. The
`text-heading-*` composites (`utilities.css`) already set font-weight from
`--typo-heading-*-weight`, so a `font-medium`, `font-semibold` or
`font-bold` next to one either repeats it or overrides it. On a bare
`<h1>`–`<h6>` a hand-set weight is the same drift without the composite.

Reported: one of those weight classes next to a `text-heading-*` class with
the same variant prefix (`md:text-heading-md md:font-bold`), or, with any
variant prefix, on an `h1`–`h6` element. In
`text-body-md md:text-heading-md font-semibold` the weight still applies
below `md`, so it does not count as next to the composite. A weight that
lands on another element (`[&_span]:font-bold`, `*:font-bold`) is never
reported. Reads `className` and class helpers (`cn`, `clsx`, `cva` …).

Warn-only, never escalated to error (not even in `strict`).

## What it reports

**`onHeading`**

> `{{token}}` hand-sets the weight of a <{{tag}}>. Use a `text-heading-*` composite, which carries the scale weight.

**`withComposite`**

> `{{token}}` next to `{{composite}}`: the composite already sets the heading weight. Remove `{{token}}`.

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
  rules: { 'shilp-sutra/no-heading-weight': 'warn' },
}
```

---

<sub>Generated from `src/rules/no-heading-weight.ts` by `scripts/generate-rule-docs.mjs`. Edit the rule's metadata, not this file.</sub>
