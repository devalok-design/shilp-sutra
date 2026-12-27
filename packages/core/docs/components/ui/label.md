# Label

- Import: @devalok/shilp-sutra/ui/label
- Server-safe: No
- Category: ui

The text label for a form control, with a required marker.

## Props
    required: boolean (shows red asterisk)
    htmlFor: string
    (plus standard Radix Label props)

## Example
```jsx
<Label htmlFor="email" required>Email Address</Label>
```

## Accessibility
- Inside FormField, the label is connected to the field without any ids. It also takes `required` from FormField.
- Outside FormField, give the field an `id` and pass the same value as `htmlFor`.
- Clicking the label focuses the field, or ticks a checkbox, so it makes small controls easier to hit.
- The asterisk is hidden from screen readers. They hear "required" from the field, which needs `required` on FormField or on the field.

## Do and don't
- **Do** give every field a label that stays visible.
- **Do** keep it to a few words, and put the rest in FormHelperText.
- **Don't** use a placeholder in its place.
- **Don't** put a link or a button inside a label. Clicking it also triggers the field.

## Composability
- **Inside FormField, no ids are needed:** `<Label>` takes the field's id from FormField. Pass `htmlFor` yourself only outside FormField, or to point at a different control.
- Radix Label primitive underneath: clicking the Label focuses its associated control.
- `required` on Label only renders the red asterisk; it does not set `aria-required` on the control. `required` on FormField does both.
- Works with any input-like component in the library — pair with Input, Textarea, NumberInput, Checkbox, Radio, Switch, Select, Combobox, Autocomplete.

## Gotchas
- An explicit `htmlFor` wins over FormField, so it must match the `id` on the control

## Changes
### v0.2.0
- **Fixed** Children rendering verified and covered by tests — issue was caused by `@primitives` type leak, not a runtime bug

### v0.1.0
- **Added** Initial release
