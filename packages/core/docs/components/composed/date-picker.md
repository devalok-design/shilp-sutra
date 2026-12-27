# DatePicker

- Import: @devalok/shilp-sutra/composed/date-picker
- Server-safe: No
- Category: composed

Date, date range, time and date-time pickers that open in a popover, plus the calendar grid they are built from.

## Props

### DatePicker
    valueType: "date" | "string" (default: "date") — string mode switches value/onChange/minDate/maxDate to YYYY-MM-DD strings
    value?: Date | null ('YYYY-MM-DD' | null when valueType="string")
    onChange?: (date: Date | null) => void ((value: 'YYYY-MM-DD' | null) => void when valueType="string")
    placeholder: string (default: "Pick a date")
    formatStr: string (default: "MMM d, yyyy")
    minDate: Date (Date | 'YYYY-MM-DD' when valueType="string")
    maxDate: Date (Date | 'YYYY-MM-DD' when valueType="string")
    disabledDates: (date: Date) => boolean
    className: string
    timeZone: string (IANA name such as Asia/Kolkata; default: the device's zone) — what today means for presets, showRelative and the today marker
    presets: "forward" | DatePreset[] — quick picks beside the calendar, each showing its real date. DatePreset = { label: string, get: (today: 'YYYY-MM-DD') => 'YYYY-MM-DD' }
    clearable: boolean (default: false) — adds a Clear date action while a date is set; calls onChange(null)
    trigger: "field" | "inline" (default: "field") — inline is a line of text (Due 24 Jul 2026) for property panels
    prefix: string — word before the date, e.g. Due
    showRelative: boolean (default: false) — appends · 155 days overdue / · in 3 days / · today
    displayFormat: string | ((value: 'YYYY-MM-DD') => string) — overrides formatStr; patterns use fixed English months (Sep, never Sept). Default d MMM yyyy when trigger is inline
    weekStartsOn: 0 | 1 (default: 0) — 0 = Sunday, 1 = Monday

### DateRangePicker
    startDate?: Date | null
    endDate?: Date | null
    onChange?: (range: { start: Date | null, end: Date | null }) => void
    placeholder: string (default: "Pick a date range")
    formatStr: string (default: "MMM d, yyyy")
    minDate: Date
    maxDate: Date
    disabledDates: (date: Date) => boolean
    presets: PresetKey[] (shows quick-select sidebar)
    numberOfMonths: number (default: 1)

### DateTimePicker
    value: Date | null
    onChange: (date: Date | null) => void
    minDate: Date
    maxDate: Date
    disabledDates: (date: Date) => boolean
    timeFormat: "12h" | "24h"
    minuteStep: number
    placeholder: string
    className: string

### TimePicker
    value?: Date | null (time stored as a Date object)
    onChange?: (date: Date) => void
    format: "12h" | "24h" (default: "12h")
    minuteStep: number (default: 1)
    secondStep: number (default: 1)
    showSeconds: boolean (default: false)
    placeholder: string (default: "Pick a time")
    disabled: boolean (default: false)
    className: string

### CalendarGrid
    currentMonth: Date (REQUIRED)
    selected?: Date | null
    rangeStart?: Date | null
    rangeEnd?: Date | null
    hoverDate?: Date | null
    onSelect: (date: Date) => void (REQUIRED)
    onHover?: (date: Date | null) => void
    onMonthChange: (date: Date) => void (REQUIRED)
    onHeaderClick?: () => void
    disabledDates: (date: Date) => boolean
    minDate: Date
    maxDate: Date
    hidePrevNav: boolean
    hideNextNav: boolean
    events: CalendarEvent[] — { date: Date, color?: string, label?: string }
    weekStartsOn: 0 | 1 (default: 0)
    today: Date (default: new Date()) — the day marked as today; pass one to follow another time zone

### YearPicker
    currentYear: number (REQUIRED)
    selectedYear: number
    onYearSelect: (year: number) => void (REQUIRED)
    minDate: Date
    maxDate: Date

### MonthPicker
    currentYear: number (REQUIRED)
    selectedMonth: number (0-11)
    onMonthSelect: (month: number) => void (REQUIRED)
    minDate: Date
    maxDate: Date

### Presets
    presets: PresetKey[] (REQUIRED)
    onSelect: (start: Date, end: Date) => void (REQUIRED)
    className: string

PresetKey: 'today' | 'yesterday' | 'last7days' | 'last30days' | 'thisMonth' | 'lastMonth' | 'thisYear'

### Date-only helpers
Import from `@devalok/shilp-sutra/ui/lib/date-utils` (no date-fns needed). All work on 'YYYY-MM-DD' strings with UTC field maths, so a day never shifts with the device's time zone:

    type DateOnly = string ('YYYY-MM-DD')
    isDateOnly(value) => boolean (rejects 2026-02-31 and timestamps)
    todayIn(timeZone?, now?) => DateOnly
    addDays(d, n) / addMonths(d, n) (same day, clamped: 31 Jan + 1 = 28/29 Feb)
    nextWeekday(d, weekday) (strictly after d; 0 = Sunday … 6 = Saturday)
    weekdayOf(d) / diffDays(a, b) (a - b in whole days)
    relativeLabel(d, today) => { text: "155 days overdue" | "in 3 days" | ..., overdue, soon }
    formatDateOnly(d, pattern = 'd MMM yyyy') / formatDMY(d, { year?, weekday? }) ("24 Jul 2026", "Sat 26 Dec")
    parseDateOnly(d) => Date (local midnight) / toDateOnly(date) => DateOnly (the device's day)

`FORWARD_DATE_PRESETS` (from the date-picker entry) is the `presets="forward"` list: Today, Tomorrow, Next Monday, In 1 week, In 2 weeks, Next month (same date next month).

### useCalendar hook
    useCalendar(initialMonth?: Date) => { currentMonth, setCurrentMonth, goToPreviousMonth, goToNextMonth, goToMonth, goToYear }

## Defaults
    DatePicker: placeholder="Pick a date", formatStr="MMM d, yyyy", valueType="date", trigger="field", weekStartsOn=0, clearable=false, showRelative=false
    DateRangePicker: placeholder="Pick a date range", formatStr="MMM d, yyyy", numberOfMonths=1
    TimePicker: format="12h", minuteStep=1, secondStep=1, showSeconds=false

## Example
```jsx
<DatePicker value={date} onChange={setDate} placeholder="Select date" />

<DateRangePicker
  startDate={start}
  endDate={end}
  onChange={({ start, end }) => { setStart(start); setEnd(end); }}
/>

<DateTimePicker value={dateTime} onChange={setDateTime} timeFormat="12h" minuteStep={15} />

<TimePicker value={time} onChange={setTime} format="24h" minuteStep={15} />

// A task's due date: a 'YYYY-MM-DD' day, today in India time, quick picks, Monday start
<DatePicker
  valueType="string"
  value={task.dueDate}
  onChange={(day) => saveDueDate(day)}
  trigger="inline"
  prefix="Due"
  placeholder="Set due date"
  showRelative
  presets="forward"
  clearable
  timeZone="Asia/Kolkata"
  weekStartsOn={1}
/>
```

## Accessibility
- Opening DatePicker moves focus to the chosen day, or to today. On a phone it opens as a bottom sheet, and focus starts on "Previous month". Arrow keys move by day and week, Home goes to the start of the week, and PageUp and PageDown change the month.
- Enter picks the day, closes the calendar and returns focus to the button. Escape closes it without a change. On a phone it is a bottom sheet, and focus goes back the same way.
- Each day is announced in full, such as "Saturday, December 26, 2026".
- Inside FormField, the button is announced as the label and the value: "Due date Feb 1, 2027". It also gets the helper text, the error and "Required". Clicking the label does not open the calendar.
- On its own, the button is announced by its placeholder, then as "Change date, Feb 1, 2027". Say which date it is in `placeholder`, such as "Pick a due date".
- In TimePicker, the chosen hour and minute are announced as pressed buttons in the lists.

## Do and don't
- **Do** use `minDate`, `maxDate` or `disabledDates` to rule out days that can't be chosen, and say why next to the field.
- **Do** offer `presets` when people mostly pick a day close to today.
- **Don't** use it for a date of birth or another day far in the past. Use an Input, or three.
- **Don't** make people pick a range with two DatePickers. Use DateRangePicker.

## Composability
- **7 sub-components in one kit:** DatePicker, DateRangePicker, DateTimePicker, TimePicker, CalendarGrid, MonthPicker, YearPicker, Presets. Built on Popover (trigger + calendar content) + date-fns.
- **Layered abstractions:**
  - High-level: DatePicker / DateRangePicker / DateTimePicker / TimePicker (use these 95% of the time — Popover-wrapped, single-field pickers with formatted value display).
  - Low-level: CalendarGrid / MonthPicker / YearPicker (use for custom picker layouts, inline calendars, dashboards with embedded date selection).
- **useCalendar hook** manages month navigation state — use it when building custom picker UI (e.g. inline calendar with custom header).
- **Presets component** is standalone — drop it next to a DateRangePicker's calendar for quick-select sidebars (Today / Last 7 days / This month / etc.).
- **Events on calendar:** CalendarGrid accepts `events: { date, color, label }[]` — renders up to 3 colored dots per day cell. Useful for availability / booked-days highlights.
- **min/max/disabledDates** are shared contract across the whole family — pass the same bounds config to any date picker variant.

## Gotchas
- For a day with no time (due dates, birthdays), use `valueType="string"`. A `Date` is a moment, and `new Date('2026-07-24')` is read as UTC midnight, which is 23 Jul in any zone west of UTC. The string mode never builds a Date from the string that way.
- A `valueType="string"` value that is not a real 'YYYY-MM-DD' day (e.g. '24/07/2026' or an ISO timestamp) is logged with `console.error` and shown as no date.
- `showRelative` reads like a due date ("overdue"); it suits deadlines, not dates of birth.
- Presets and Clear date follow min/max/disabledDates: a preset whose day is unavailable is disabled.
- The quick-pick column is one Tab stop; ArrowUp/ArrowDown/Home/End move inside it, Clear date included.
- TimePicker stores time inside a Date object — only hours/minutes/seconds are meaningful
- CalendarGrid is a low-level building block — prefer DatePicker/DateRangePicker for most use cases
- MonthPicker month values are 0-indexed (Jan=0, Dec=11) — same as JavaScript `Date.getMonth()`
- YearPicker displays a 12-year grid based on the decade of `currentYear`
- CalendarGrid supports up to 3 event dots per day cell
- useCalendar is a convenience hook for managing calendar month state

## Changes
### Unreleased
- **Added** `valueType="string"` ('YYYY-MM-DD' value in and out), `timeZone`, `presets` ("forward" or `{ label, get }[]`), `clearable`, `trigger="inline"`, `prefix`, `showRelative`, `displayFormat`, `weekStartsOn` on DatePicker; `weekStartsOn` and `today` on CalendarGrid; date-only helpers in `ui/lib/date-utils`; `FORWARD_DATE_PRESETS`. All optional, defaults unchanged.
- **Changed** Reopening a DatePicker shows the month of the chosen date (it showed the last month browsed).

### v0.18.0
- **Fixed** Added `aria-label` to DatePicker/DateRangePicker trigger buttons

### v0.4.2
- **Changed** DateRangePicker default `formatStr` from `'MMM d'` to `'MMM d, yyyy'`

### v0.1.0
- **Added** Initial release
