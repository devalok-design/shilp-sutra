# Alert

- Import: @devalok/shilp-sutra/ui/alert
- Server-safe: No
- Category: ui

An inline message for information, success, warnings or errors, with an optional title and dismiss button.

## Props
    variant: "subtle" | "solid" | "outline"
    color: "info" | "success" | "warning" | "error" | "neutral"
    size: "sm" | "md" | "lg"
    title: string (optional)
    onDismiss: () => void (optional, shows X button when provided)
    children: ReactNode (body text)

## Defaults
    variant="subtle", color="info", size="md"

## Example
```jsx
<Alert color="error" title="Save failed" onDismiss={() => setError(null)}>
  Your changes could not be saved.
</Alert>
```

## Accessibility
- Has the `alert` role, so an alert that appears while someone is on the page is read out at once, interrupting other speech. One that is there when the page loads is usually not announced.
- The colour and icon are not announced. Say what kind of message it is in the text, such as "Payment failed".
- The close button is announced as "Dismiss". After it is used, move focus to a sensible place in `onDismiss`, because the button is gone.

## Do and don't
- **Do** put it next to the thing it is about.
- **Do** say what happened, then what to do next.
- **Don't** use it for a message that goes away by itself. Use Toast.
- **Don't** use it for an error on one field. Use FormHelperText.

## Composability
- **Flat, not compound** — unlike Dialog/Card, there's no `<AlertTitle>` / `<AlertDescription>`. Use the `title` prop for the heading and `children` for the body text. This simplifies the API and prevents composition traps (missing title, out-of-order header parts).
- **Auto-icon by color:** Icon is selected automatically from color (info→circle, success→check, warning→triangle, error→alert). Pass a custom `icon` prop to override.
- **Role=alert:** Announces assertively to screen readers. Don't show several at once: each one is read out in turn.
- **Dismissal pattern:** Pass `onDismiss` for user-dismissable alerts; the library tracks the exit animation before calling back. For persistent alerts (system state), omit `onDismiss`.
- **Not for transient messages** — use Toast for transient/time-limited notifications and Banner for page-level announcements. Alert is inline, in-flow, block-level.

## Gotchas
- NOT a compound component — use title prop, NOT <AlertTitle>
- DO NOT use variant="destructive" — use color="error"
- Renders role="alert" automatically
- Icon is auto-selected by color (info=circle, success=check, warning=triangle, error=alert)

## Changes
### v0.38.0
- **Removed** (BREAKING) `variant="filled"` deprecated alias. Use `variant="solid"`.

### v0.31.0
- **Added** `size` prop: `sm | md | lg`. Default `md` (non-breaking).

### v0.18.0
- **Changed** Exit animation migrated to Framer Motion
- **Fixed** `onDismiss` JSDoc documenting it fires after exit animation completes
- **Changed** OKLCH color token migration

### v0.3.1
- **Fixed** AlertProps uses `Omit<HTMLAttributes, 'color'>` to resolve TypeScript conflict with CVA `color` variant

### v0.3.0
- **Changed** (BREAKING) `variant` prop renamed to `color` for semantic intent

### v0.1.0
- **Added** Initial release
