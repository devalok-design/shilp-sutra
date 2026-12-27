---
'@devalok/eslint-plugin-shilp-sutra': minor
---

Three new warn-only layout rules, in `recommended` and `strict` (at warn in both; never error)

**These rules add warnings to `recommended` and `strict`. If your project lints
with `--max-warnings=0`, or any cap the new warnings exceed, lint will fail when
you upgrade.** To turn the three rules off:

```js
// eslint.config.js
import shilpSutra from '@devalok/eslint-plugin-shilp-sutra'

export default [
  shilpSutra.configs['flat/recommended'], // or 'flat/strict'
  {
    rules: {
      'shilp-sutra/no-raw-spacing': 'off',
      'shilp-sutra/no-raw-type-size': 'off',
      'shilp-sutra/no-heading-weight': 'off',
    },
  },
]
```

In a legacy `.eslintrc`, put the same three entries under `rules`.

- `no-raw-spacing`: `p-4`, `gap-2`, `mt-6`, `px-3`, `space-y-4` and the rest of
  the padding / margin / gap / space utilities on Tailwind's numeric scale,
  when a matching `ds-*` token exists (`p-4` → `p-ds-05`). Each report carries
  the token as an editor suggestion. The two are the same size at a 16px root
  font size only: `p-4` is rem and scales with the root font size, `p-ds-05` is
  px and does not. Steps without a token, `0`, `px`, `auto` and arbitrary
  values are skipped.
- `no-raw-type-size`: `text-ds-xs` (10px) / `text-ds-2xs` (9px) outside a
  Badge/Chip element or a badge/chip file.
- `no-heading-weight`: `font-medium|semibold|bold` on `h1`–`h6`, or next to a
  `text-heading-*` composite with the same variant prefix, which already sets
  the weight. A weight aimed at another element (`[&_span]:font-bold`) is
  skipped.

Unlike the older class rules, these also read the static strings inside
`cn()`, `clsx()`, `classnames()`, `twMerge()`, `cva()` and `tw()`. In `cva()`
they read the base, the option values and the `class` / `className` of
`compoundVariants`, not the variant and option names. A class that touches a
`${}` with no space between (`gap-1${x}`) is skipped, because the rest of it is
unknown.

Measured on Karm (1,805 files): 2,795 `no-raw-spacing`, 294 `no-raw-type-size`,
92 `no-heading-weight` warnings. On shilp-sutra core source (298 files, stories
and tests excluded): 45, 0 and 14. Core's own lint config does not enable them.
