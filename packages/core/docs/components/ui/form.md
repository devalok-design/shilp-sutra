# FormField / FormHelperText / useFormField

- Import: @devalok/shilp-sutra/ui/form
- Server-safe: No
- Category: ui

Wraps a form control with its helper text and validation state, and connects them for screen readers.

## Props
### FormField
    state: "helper" | "error" | "warning" | "success" (default: "helper")
    helperTextId: string (auto-generated if omitted)
    required: boolean

### FormHelperText
    state: "helper" | "error" | "warning" | "success" (inherits from FormField context)

## Types
    FormHelperState = 'helper' | 'error' | 'warning' | 'success'

## Hook
    useFormField() => { state, helperTextId, inputId, labelId, required }

## Defaults
    state: "helper"

## Example
```jsx
<FormField state="error">
  <Label htmlFor="email">Email</Label>
  <Input id="email" state="error" />
  <FormHelperText>Please enter a valid email.</FormHelperText>
</FormField>
```

## Accessibility
- FormField connects three things: the label to the field, the helper text to the field, and the error or required state to the field.
- **Label:** `<Label>` names Input, Textarea, NumberInput, Select, Combobox, Autocomplete, Checkbox, Switch, RadioGroup, ColorInput and a Slider with one thumb. InputOTP needs a matching `id`, and DatePicker and FileUpload are not connected.
- **Helper text:** it is read out after the field's name when someone reaches the field.
- **Error:** with `state="error"`, the field is announced as invalid. The helper text gets the `alert` role, so an error that appears is read out at once.

## Do and don't
- **Do** use one FormField for each field.
- **Do** write errors that say how to fix the problem: "Enter an email address, like name@example.com".
- **Do** move focus to the first field with an error after a failed submit.
- **Don't** show an error while someone is still typing. Wait until they leave the field.
- **Don't** rely on the red border. Always add the text.

## Composability
The FormField/useFormField pair is the central a11y wiring pattern. Components that consume it automatically become accessible inside a FormField without any explicit ARIA work on your end.

**FormField cascades through context to:**
- **Input, Textarea, NumberInput, InputOTP** — auto-receive `aria-describedby` (wired to FormHelperText's id), `aria-invalid` (when state="error"), and `aria-required` (when required=true).
- **FormHelperText** — auto-reads `state` and `helperTextId` from context; renders `role="alert"` on error so screen readers interrupt.
- **Label** — takes the field's id from context, so `<Label>` and the control are connected without `htmlFor` or `id`. If you do pass them, pass both.

**Explicit props always override context.** Setting `state="error"` on an Input inside a FormField with `state="helper"` makes only that Input look errored.

**Nesting is NOT supported.** Don't nest FormField inside FormField: a control reads only the closest one.

**Consuming context in your own components:**
```tsx
const field = useFormField()  // { state, helperTextId, inputId, labelId, required }, or {} outside a FormField
// Thread field?.state onto your control's state prop,
// and field?.helperTextId onto aria-describedby.
```

## Gotchas
- getFormFieldA11y() was REMOVED — use useFormField() hook instead
- FormHelperText auto-reads state and id from FormField context
- FormHelperText renders role="alert" when state="error"
- Don't nest FormField components — one FormField per field
- InputOTP does not take its id from FormField: set `inputId` on FormField and the same `id` on InputOTP

## Changes
### v0.18.0
- **Fixed** Wrapped FormField context provider value in `useMemo` for performance

### v0.8.0
- **Fixed** Input/Textarea now consume FormField context automatically (`aria-describedby`, `aria-invalid`, `aria-required`)

### v0.3.0
- **Added** `useFormField()` hook for automatic aria-describedby wiring
- **Changed** (BREAKING) FormField auto-wires `aria-describedby` via context. `getFormFieldA11y()` removed

### v0.1.0
- **Added** Initial release
