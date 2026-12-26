---
'@devalok/shilp-sutra': patch
---

NumberInput: the stepper buttons clamp to `min`/`max` instead of doing nothing

With `value={8} max={10} step={5}`, the increment button was enabled (8 < 10)
but a click did nothing, because 13 is past `max` and the step was dropped. The
same happened at the bottom with decrement. A step that would pass a bound now
lands on it (8 → 10), the same as native `stepUp()` and as the clamping
already applied to typed input.
