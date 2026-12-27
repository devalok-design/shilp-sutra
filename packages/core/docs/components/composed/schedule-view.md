# ScheduleView

- Import: @devalok/shilp-sutra/composed/schedule-view
- Server-safe: No
- Category: composed

A day or week calendar grid that places events in time slots, with click handlers for events and empty slots.

## Props
    view: "day" | "week" (REQUIRED)
    date: Date (REQUIRED — current day or any date in target week)
    events: ScheduleEvent[] (REQUIRED) — { id, title, start: Date, end: Date, color? }
    onEventClick?: (event: ScheduleEvent) => void
    onSlotClick?: (start: Date, end: Date) => void
    startHour?: number (default: 8)
    endHour?: number (default: 18, exclusive)
    slotDuration?: number (minutes, default: 30)
    selectedEventId?: string (rings the active event)
    renderEvent?: (event) => ReactNode (custom event body)
    header?: ReactNode (toolbar slot above the grid)
    emptyState?: ReactNode (shown when events is empty)
    height?: number | string (grid body height, default 480)

Event colors: "accent" | "success" | "warning" | "error" | "info" | "neutral"

## Defaults
    startHour=8, endHour=18, slotDuration=30, height=480

## Example
```jsx
<ScheduleView
  view="week"
  date={new Date()}
  events={calendarEvents}
  onEventClick={(e) => openEvent(e.id)}
/>
```

## Accessibility
- The grid is a region named by its date, such as "Week schedule starting January 12, 2026".
- Each event is a button named by its title and times, such as "Design review, 10:00 AM to 11:00 AM". The name leaves out the day, the colour and anything `renderEvent` adds.
- Tab moves through the events day by day, and Enter or Space opens one. Arrow keys don't move between events.
- With `onSlotClick`, the empty slots are buttons too. They share one Tab stop, and arrow keys move between them.
- The selected event has `aria-pressed`. Its ring is thin and low in contrast, so show what is selected outside the grid as well.

## Do and don't
- **Do** put the meaning in the event title, since the colour isn't read out.
- **Do** pass `onEventClick`. Events are buttons even without it, and then they do nothing.
- **Don't** squeeze the week view onto a phone. Use `view="day"`.
- **Don't** use it to pick a date. Use DatePicker.

## Composability
- **Day / Week calendar view** for time-block display (meetings, shifts, availability). Not a full calendar app — no month view, no drag-to-create.
- **Event data is consumer-owned:** You pass `events` as an array; ScheduleView doesn't fetch, doesn't cache, doesn't expand recurring events. All scheduling logic lives in your app.
- **Event click + slot click** — `onEventClick` for existing events; `onSlotClick` for creating new events (fires with start/end of the empty slot). **Slots are only interactive (focusable + keyboard-navigable) when `onSlotClick` is set** — otherwise they render as inert grid lines with no tab stops. Events are focusable buttons either way.
- **Keyboard (interactive slots):** roving tabindex — Arrow keys move between slots (up/down within a day, left/right across days, RTL-aware), Home/End jump within the day; only one slot is in the tab order at a time.
- **Overlapping events** are partitioned into side-by-side columns automatically so double-booked times stay legible.
- **Live now-line** ticks every minute and scrolls into view on mount.
- **`renderEvent`** customizes the event block body; **`header`** adds a toolbar; **`selectedEventId`** rings the active event; **`emptyState`** shows when there are no events.
- **Composes the DS card shell tokens** (`surface-panel` + `rounded-surface` + border) and is RTL-safe (logical properties throughout).
- **Color vocabulary matches the DS** — `accent/success/warning/error/info/neutral`. Map your event types to these at the data layer.
- **endHour is exclusive:** `endHour=18` means the last visible slot starts at 17:30 (with 30min slots). Match your UX expectation: for 9 to 5, pass `startHour={9}` and `endHour={17}`.
- **Pairs with date-picker/composed** — use DatePicker or DateRangePicker to choose which date to show; pass that as ScheduleView's `date`.

## Gotchas
- `endHour` is exclusive — `endHour=18` means the last visible slot starts at 17:30 (with default 30min slots)
- `onSlotClick` fires when clicking an empty time slot — useful for creating new events
- Events that span outside `startHour`/`endHour` may be clipped

## Changes
### v0.53.0
- **Changed** Read-only schedules no longer flood the tab order — slots are interactive only when `onSlotClick` is set; otherwise inert grid lines. Interactive slots use roving tabindex + Arrow/Home/End keyboard navigation (RTL-aware).
- **Changed** Overlapping events now lay out in side-by-side columns instead of stacking illegibly. The now-line ticks live (per-minute) and scrolls into view; shell uses the `surface-2` card tier (fixed the prior `surface-panel` + dead-`border-card-strong` regression); layout uses logical (RTL-safe) properties; magic-number sizes tokenized.
- **Added** `selectedEventId`, `renderEvent`, `header`, `emptyState`, and `height` props.

### v0.49.0
- **BREAKING** `ScheduleEvent.color` value `"primary"` renamed `"accent"` (DS colour vocabulary). It was the default, so untyped events are unaffected.
- **Added** keyboard focus rings on slot cells + event blocks; current-time indicator uses the shared `<Dot>`.

### v0.1.0
- **Added** Initial release
