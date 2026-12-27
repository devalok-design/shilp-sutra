# Checkbox

- Import: @devalok/shilp-sutra/ui/checkbox
- Server-safe: No
- Category: ui

A checkbox for turning one option on or off, with indeterminate, error and disabled states.

## Props
    checked: boolean | "indeterminate"
    onCheckedChange: (checked: boolean | "indeterminate") => void
    size: "sm" | "md" | "lg"
    state: "default" | "error" | "warning" | "success" (validation border/bg tint; error sets aria-invalid. Inherited from FormField when omitted)
    indeterminate: boolean (overrides checked, shows dash icon)
    disabled: boolean

## Defaults
    size="md"

## Example
```jsx
<Checkbox checked={agreed} onCheckedChange={(v) => setAgreed(v === true)} />

{/* With label */}
<label htmlFor="terms" className="flex items-center gap-ds-02">
  <Checkbox id="terms" checked={agreed} onCheckedChange={(v) => setAgreed(v === true)} />
  I agree to the terms
</label>
```

## Accessibility
- Has the `checkbox` role. Space toggles it. Enter does not.
- `indeterminate` is announced as partly checked (`aria-checked="mixed"`).
- It has no label of its own. Inside FormField, a `<Label>` is connected for you. Elsewhere, match `<Label htmlFor>` to its `id`.
- `state="error"` sets `aria-invalid`. Inside FormField it also picks up the helper text and `required`.
- The box is 24px at `md`, with a 44px touch area around it.

## Do and don't
- **Do** use it for choices that apply when a form is submitted, and for picking several items from a list.
- **Do** word the label so that checked means yes: "Send me updates".
- **Don't** use it for a setting that applies at once. Use Switch.
- **Don't** use checkboxes when only one option can be chosen. Use RadioGroup.

## Composability
- **FormField integration:** Inside a `<FormField>`, Checkbox picks up `state`, `aria-describedby` (the FormHelperText), `aria-required` and the `id` its `<Label>` points at. Props you pass yourself win.
- **Labels:** Checkbox doesn't carry its own label. Outside FormField, pair it with `<Label htmlFor="x" />` + `<Checkbox id="x" />`, or wrap both in a `<label>` element.
- **Controlled vs uncontrolled:** Pass `checked` + `onCheckedChange` for controlled, `defaultChecked` for uncontrolled. Don't mix.

## Gotchas
- indeterminate overrides checked visually
- WCAG 2.5.8 minimum target size met at md (24px); sm (20px) may fail if not paired with enough label hit area

## Changes
### v0.49.0
- **BREAKING** Removed the `error: boolean` prop; use `state` (`FieldState = "default" | "error" | "warning" | "success"`). Migrate `<Checkbox error />` → `<Checkbox state="error" />`. Gains `warning`/`success` tints and now inherits state from `FormField`.

### v0.22.0
- **Changed** Check indicator animation from scale-bounce to path-draw (stroke draws progressively). Indeterminate dash also draws in.
- **Fixed** Uncontrolled checkbox never showed checkmark — `checked` from props was `undefined`, so `isActive` was always `false`. Now tracks internal state.
- **Added** Hover state on unchecked checkbox (subtle background highlight).

### v0.18.0
- **Changed** Bouncy check indicator animation migrated to Framer Motion
- **Fixed** Icon sizing uses design tokens consistently

### v0.1.0
- **Added** Initial release
