# Switch

- Import: @devalok/shilp-sutra/ui/switch
- Server-safe: No
- Category: ui

A toggle for a setting that takes effect right away, with sizes, colors and error states.

## Props
    checked: boolean
    onCheckedChange: (checked: boolean) => void
    state: "default" | "error" | "warning" | "success" (validation border/checked-track tint; error sets aria-invalid. Inherited from FormField when omitted. Distinct from `color`, the ON-track tint)
    disabled: boolean
    size: "sm" | "md" | "lg"
    color: "accent" | "success" | "warning"
    thumbIcon: ReactNode (icon rendered inside the thumb)

## Defaults
    size="md", color="accent"

## Example
```jsx
<Switch checked={enabled} onCheckedChange={setEnabled} />
<Switch size="lg" color="success" thumbIcon={<IconCheck size={14} />} />
```

## Accessibility
- Has the `switch` role and is announced as on or off. Space and Enter both toggle it. It is one Tab stop, and Tab skips it when it is disabled.
- It has no label of its own. Inside FormField, a `<Label>` is connected for you. Elsewhere, match `<Label htmlFor>` to its `id`.
- `state="error"` sets `aria-invalid`. Inside FormField it also picks up the helper text and `required`.
- The thumb moves without animation when someone has asked for reduced motion.

## Do and don't
- **Do** use it for a setting that applies at once, such as notifications.
- **Do** name the setting and leave the label the same in both states: "Email notifications".
- **Don't** use it in a form that needs a Save button. Use Checkbox.
- **Don't** put "On" or "Off" in the label. Screen readers already announce the state.

## Composability
- Radix Switch primitive — `checked` / `onCheckedChange` / `defaultChecked` standard control model.
- **FormField integration:** Inside a `<FormField>`, Switch picks up `state`, `aria-describedby` (the FormHelperText), `aria-required` and the `id` its `<Label>` points at. Props you pass yourself win.
- **thumbIcon slot:** Any ReactNode renders inside the thumb circle — commonly used for check/X glyphs that animate with the thumb position.
- **Label pairing:** Outside FormField, pair it with `<Label htmlFor="x" />` + `<Switch id="x" />`, or wrap both in a `<label>` for click-to-toggle.

## Gotchas
- Use `state="error"` for validation (matches Checkbox)
- `state` overrides `color` on the checked track

## Changes
### v0.49.0
- **BREAKING** Removed the `error: boolean` prop; use `state` (`FieldState = "default" | "error" | "warning" | "success"`). Migrate `<Switch error />` → `<Switch state="error" />`. Gains `warning`/`success` and inherits from `FormField`. (`color` is unchanged — it's the ON-track tint, not validation.)

### v0.29.0
- **Added** `size` prop: `"sm"` (18px track) | `"md"` (24px, default) | `"lg"` (28px track)
- **Added** `color` prop: `"accent"` (default) | `"success"` | `"warning"` for checked-state color
- **Added** `thumbIcon` prop — renders any ReactNode inside the thumb circle (e.g., check icon)

### v0.18.0
- **Changed** Migrated to Framer Motion spring thumb animation
- **Fixed** Added visible border on unchecked state (`border-surface-border-strong`) — was borderless, making unchecked state hard to see

### v0.4.2
- **Fixed** `React.ComponentRef` changed to `React.ElementRef` for consistency

### v0.3.0
- **Added** `SwitchProps` type export
- **Added** `error` prop (matches Checkbox API)

### v0.1.0
- **Added** Initial release
