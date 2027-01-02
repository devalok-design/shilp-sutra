# Alert

- Import: @devalok/shilp-sutra/ui/alert
- Server-safe: No
- Category: ui

A message beside the thing it is about: a filled icon in the message's colour, an optional title, the text and an optional dismiss button. It has no box and no fill, so it reads as part of the page.

## Props
    variant: "subtle" | "solid" | "outline"
    color: "info" | "success" | "warning" | "error" | "neutral"
    size: "sm" | "md" | "lg"
    title: string (optional; the first words, in bold)
    onDismiss: () => void (optional, shows X button when provided)
    children: ReactNode (body text)

## Defaults
    variant="subtle", color="info", size="md"

## Example
```jsx
<Alert color="warning" title="4 days, and you have 2 left.">
  The other 2 will be unpaid.
</Alert>
```

On a row that has the problem, in a list of rows:
```jsx
<Alert size="sm" color="warning" role="note">Payroll waits for this company’s details</Alert>
```

## Before you use it
Many messages read better as part of the page. Take the first that fits:
1. **The page is about it** (wrong account, nothing here yet, all done): make it the heading, and make the way out the button.
2. **A field or a total causes it**: put an Alert right under that field or total. For one field that is not valid, use FormHelperText.
3. **One row has the problem**: put it on that row, with the button that fixes it. The heading only counts, such as "1 of 3 stops payroll".
4. **Something did not load**: put EmptyState where it would have been, with "Try again".
5. **It is about the whole app and will pass**, such as being offline: use `TopBar.Status`, and say it again beside Save when someone tries to save.
6. **It is always true about the page**: write it as a sentence under the heading, without an icon or a colour.

## Accessibility
- Has the `alert` role, so an alert that appears while someone is on the page is read out at once, interrupting other speech. One that is there when the page loads is usually not announced.
- Always there when the page opens, or on several rows? Pass `role="note"`, so that nothing interrupts.
- The colour and icon are not announced. Say what kind of message it is in the text, such as "Payment failed".
- The close button is announced as "Dismiss". After it is used, move focus to a sensible place in `onDismiss`, because the button is gone.

## Do and don't
- **Do** put it next to the thing it is about.
- **Do** say what happened, then what to do next.
- **Do** write the title as a sentence with a full stop. The text then runs on after it. A title without one, such as "Caution", gets its own line.
- **Do** put it under what it is about, above the button or beside it. **Don't** put it at the top of the page, away from both.
- **Don't** add a fill, a border or a line at the side to the default look.
- **Don't** use it for a message that goes away by itself. Use Toast.
- **Don't** use it for an error on one field. Use FormHelperText.

## Composability
- **Flat, not compound** — unlike Dialog/Card, there's no `<AlertTitle>` / `<AlertDescription>`. Use the `title` prop for the heading and `children` for the body text. This simplifies the API and prevents composition traps (missing title, out-of-order header parts).
- **Auto-icon by color:** Icon is selected automatically from color (info→circle, success→check, warning→triangle, error→alert). There is no prop to change it.
- **Role=alert:** Announces assertively to screen readers. Don't show several at once: each one is read out in turn.
- **Dismissal pattern:** Pass `onDismiss` for user-dismissable alerts; the library tracks the exit animation before calling back. For persistent alerts (system state), omit `onDismiss`.
- **Not for transient messages** — use Toast for transient/time-limited notifications and Banner for page-level announcements. Alert is inline, in-flow, block-level.

## Gotchas
- NOT a compound component — use title prop, NOT <AlertTitle>
- DO NOT use variant="destructive" — use color="error"
- Renders role="alert" automatically
- Icon is auto-selected by color (info=circle, success=check, warning=triangle, error=alert)
- In a flex row, give the column around the Alert `min-w-0`. Without it, a long file name widens the column instead of breaking.
- `subtle` has no padding and no edge, so it lines up with the text around it. For a box, use `variant="outline"`

## Changes
### Unreleased
- **Changed** The default look (`subtle`) has no fill, no border and no padding. The icon is filled and is the only coloured part. Title and text have the same size.
- **Changed** A title that ends as a sentence is followed by the text on the same line.
- **Fixed** A long word or file name breaks instead of running out of its container.
- **Changed** `outline` and `solid`: a filled icon closer to the text, no gap between title and text, and the dismiss button at the top instead of in the middle. A `lg` title is body text, no longer a heading. `outline` text without a title has no colour.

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
