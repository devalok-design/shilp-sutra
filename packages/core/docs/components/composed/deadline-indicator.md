# DeadlineIndicator

- Import: @devalok/shilp-sutra/composed/deadline-indicator
- Server-safe: No
- Category: composed

A due-date label that updates itself and moves from green to yellow to red as the deadline gets close or passes.

## Props
    deadline: Date | string (deadline timestamp)
    warningThreshold: number (minutes before deadline to show warning color)
    criticalThreshold: number (minutes before deadline to show critical/error color)
    format: "relative" | "absolute"
    showIcon: boolean (show clock icon prefix)

## Defaults
    warningThreshold={1440} (24h), criticalThreshold={240} (4h), format="relative", showIcon={false}

## Example
```jsx
<DeadlineIndicator deadline={task.dueDate} />
<DeadlineIndicator deadline="2026-03-20T17:00:00Z" showIcon format="absolute" />
<DeadlineIndicator deadline={task.dueDate} warningThreshold={2880} criticalThreshold={480} />
```

## Accessibility
- Renders plain text, such as "3h left" or "Overdue by 2h", so the relative format does not depend on colour.
- With `format="absolute"`, only colour, weight and the pulse show that a date is close or past. Add a word such as "Overdue" next to it.
- In the relative format, the exact date is in a tooltip that opens on hover. The text can't take focus, so keyboard users don't get it.
- Critical and overdue text pulses. The pulse stops when someone has asked for reduced motion.
- Changes to the text are not announced.

## Do and don't
- **Do** set the thresholds to match the work: days for an invoice, hours for a support reply.
- **Do** show the full date in text on the page where people act on it.
- **Don't** use it for something that already happened. Use a `<time>` element, or ActivityFeed for a list of events.
- **Don't** use it for a task that is finished, since it will go on to say "Overdue". Use StatusBadge.

## Composability
- **Inline status** — renders a colored text label ("2d left" / "3h left" / "Overdue by 1d") with optional clock icon prefix.
- **Threshold-driven color:** `warningThreshold` + `criticalThreshold` drive the green→yellow→red progression. Tune per use case (billing deadlines vs. task due dates have different urgency cadences).
- **Composes inside Card, StatusBadge, DataTable cells** — anywhere a short inline deadline string fits.
- **Updates itself** — re-renders every 60 seconds. `refreshInterval` (ms) changes that; `0` turns it off.
- For static absolute timestamps (not relative), set `format="absolute"` — useful when you want the exact date rendered with semantic color coding.

## Gotchas
- Color is semantic: green (on-track) -> yellow (warning threshold) -> red (critical/overdue)
- Overdue deadlines show bold red text with "Overdue by Xd/h/m"
- Relative format uses `Date.now()` at render time, so it can be up to one `refreshInterval` old
- On a page built ahead of time or rendered on the server, the HTML holds the time left from when it was built. The current time and color replace it as soon as the page is ready
