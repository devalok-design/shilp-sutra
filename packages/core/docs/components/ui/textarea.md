# Textarea

- Import: @devalok/shilp-sutra/ui/textarea
- Server-safe: No
- Category: ui

A multi-line text field that can be resized, with sizes and validation states.

## Props
    size: "xs" | "sm" | "md" | "lg"
    state: "default" | "error" | "warning" | "success"
    (plus standard textarea attributes except native "size")

## Defaults
    size: "md"

## Example
```jsx
<Textarea size="lg" state="error" placeholder="Describe the issue..." />
```

## Accessibility
- Renders a native `<textarea>` and needs a label. Inside FormField, a `<Label>` is connected for you. Elsewhere, match `<Label htmlFor>` to its `id`, or pass `aria-label`.
- `state="error"` sets `aria-invalid`.
- Inside FormField, `aria-describedby` points at the FormHelperText and `aria-required` follows `required`.
- Enter adds a new line. It does not submit the form.

## Do and don't
- **Do** size it for the length of answer you expect.
- **Do** say the limit in the helper text when there is one.
- **Don't** use it for a one-line answer. Use Input.
- **Don't** use a placeholder in place of a label. It disappears as soon as someone types.

## Composability
- **FormField auto-consumption:** Same pattern as Input — inside `<FormField>`, Textarea inherits `state`, `aria-describedby`, `aria-invalid`, `aria-required`. Explicit props override.
- **Resize:** Vertically resizable by default (`resize-y`); override with `className="resize-none"` if needed.
- **Label pairing:** Inside FormField, `<Label>` and Textarea share an `id` without any setup. Outside it, pair `<Label htmlFor="x" />` + `<Textarea id="x" />`.
- No IconProvider cascade (no icon slots — different from Input).

## Gotchas
- state="error" sets aria-invalid automatically; all sizes are vertically resizable
- Inside FormField: auto-inherits state, aria-describedby, aria-required from context (explicit props override)

## Changes
### v0.15.0
- **Changed** `lg` size font changed from `text-ds-lg` (18px) to `text-ds-md` (14px) — all input sizes now use 14px for consistency
- **Changed** `md` size font standardized to `text-ds-md` (14px)

### v0.8.0
- **Fixed** Now consumes FormField context automatically (`aria-describedby`, `aria-invalid`, `aria-required`)

### v0.4.2
- **Added** `textareaVariants` export

### v0.1.1
- **Fixed** Added `aria-invalid` for error state (matching Input pattern)

### v0.1.0
- **Added** Initial release
