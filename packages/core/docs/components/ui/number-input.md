# NumberInput

- Import: @devalok/shilp-sutra/ui/number-input
- Server-safe: No
- Category: ui

A number field with minus and plus buttons, and minimum, maximum and step limits.

## Props
    value: number (default: 0)
    onValueChange: (value: number) => void
    size: "xs" | "sm" | "md" | "lg"
    state: "default" | "error" | "warning" | "success" (border color)
    min: number
    max: number
    step: number (default: 1)
    disabled: boolean

## Defaults
    value: 0
    size: "md"
    state: "default"
    step: 1
    min: Number.MIN_SAFE_INTEGER
    max: Number.MAX_SAFE_INTEGER

## Example
```jsx
<NumberInput value={qty} onValueChange={setQty} min={1} max={99} />
```

## Accessibility
- The field has the `spinbutton` role. Up and Down arrows change the value by `step`.
- The buttons are announced as "Decrease value" and "Increase value", and each can be reached with Tab. A button is disabled once its limit is reached.
- Inside FormField, a `<Label>` is connected for you. Elsewhere, match `<Label htmlFor>` to its `id`, or pass `aria-label`. With none of these it is announced as "Numeric value".
- `state="error"` sets `aria-invalid`.

## Do and don't
- **Do** use it for small counts that people adjust, such as seats or quantity.
- **Do** set `min` and `max` when there is a real limit.
- **Don't** use it for phone numbers, postcodes or card numbers. Use Input with `inputMode="numeric"`.
- **Don't** use it for a rough value on a wide range. Use Slider.

## Composability
- **FormField auto-consumption:** Inside `<FormField>`, inherits `aria-describedby`, `aria-invalid`, `aria-required`. `state` from FormField context drives the border color unless overridden.
- **IconProvider cascade:** The `+` and `−` stepper icons auto-size via IconProvider per the input size (xs/sm/md/lg → xs/sm/sm/md icons).
- **Controlled only** (design choice): no `defaultValue` — pair `value` + `onValueChange` every time. The min/max bounds disable the stepper buttons automatically when reached. A step that would pass a bound lands on the bound (value 8, step 5, max 10 → 10).
- **Label pairing:** Inside FormField, `<Label>` and NumberInput share an `id` without any setup. Outside it, pair `<Label htmlFor="x" />` + `<NumberInput id="x" />`.

## Gotchas
- Controlled only — buttons won't work without onValueChange

## Changes
### v0.18.0
- **Fixed** Replaced `parseInt` with `Number()`, handle empty input

### v0.15.0
- **Changed** `md` size font standardized to `text-ds-md` (14px)

### v0.8.0
- **Fixed** FormField context consumption, `aria-label` fallback, `parseInt` radix parameter

### v0.3.0
- **Changed** (BREAKING) `onChange` renamed to `onValueChange`
- **Changed** Now extends HTMLAttributes — accepts all standard HTML props

### v0.1.0
- **Added** Initial release
