---
"@devalok/shilp-sutra": patch
---

A corner, shadow, layer, line height, letter spacing, border width, opacity, animation or timing you pass in `className` now replaces the component's own. The class merge did not know these token classes, so both stayed and stylesheet order picked one: `rounded-none` on a `Card` kept its round corners. A text colour no longer disappears next to `text-ds-2xs` or `text-overline`. If you pass such a class today and it had no effect, it has one now.
