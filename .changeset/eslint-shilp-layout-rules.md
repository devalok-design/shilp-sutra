---
'@devalok/eslint-plugin-shilp-sutra': minor
---

Three new warn-only layout rules, in `recommended` and `strict` (at warn in both; never error)

- `no-raw-spacing`: `p-4`, `gap-2`, `mt-6`, `px-3`, `space-y-4` and the rest of
  the padding / margin / gap / space utilities on Tailwind's numeric scale,
  when a `ds-*` token of the same size exists (`p-4` → `p-ds-05`). Each report
  carries the token as an editor suggestion. Steps without a token, `0`, `px`,
  `auto` and arbitrary values are skipped.
- `no-raw-type-size`: `text-ds-xs` (10px) / `text-ds-2xs` (9px) outside a
  Badge/Chip element or a badge/chip file.
- `no-heading-weight`: `font-medium|semibold|bold` on `h1`–`h6`, or next to a
  `text-heading-*` composite, which already sets the weight.

Unlike the older class rules, these also read the static strings inside
`cn()`, `clsx()`, `classnames()`, `twMerge()`, `cva()` and `tw()`.

Measured on Karm (1,735 files): 2,802 `no-raw-spacing`, 293 `no-raw-type-size`,
92 `no-heading-weight` warnings. On shilp-sutra core source (stories and tests
excluded): 45, 0 and 14. Core's own lint config does not enable them.
