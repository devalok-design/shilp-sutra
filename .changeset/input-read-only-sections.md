---
'@devalok/shilp-sutra': patch
---

fix(input): an Input with an icon or label section no longer paints as read-only

The wrapper's read-only fill was keyed on `has-[:read-only]`. CSS `:read-only`
matches every element that is not editable, including the `<span>` that holds a
section, so every Input with a `startSection` or `endSection` rendered with the
sunken read-only fill and an arrow cursor while it was fully editable. That
covered every `SearchInput`, icon fields, prefix and suffix fields, and
`Autocomplete` while loading. Measured in Chromium before the fix: an editable
field with a search icon filled `oklch(0.95 0 0)` against `oklch(0.99 0 0)` for
the same field without one.

The selector is now `has-[input:read-only]`, so only a read-only or disabled
`<input>` sets it. Bare fields, read-only fields and disabled fields look exactly
as before.
