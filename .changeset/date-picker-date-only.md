---
'@devalok/shilp-sutra': minor
---

DatePicker: date-only values, quick picks with real dates, an inline "Due 24 Jul 2026" trigger, time zone and Monday start

For a person using the app: a due date can now be picked from quick picks that
show the day they mean ("Next Monday  Mon 28 Dec"), the date reads day first
("Due 24 Jul 2026 · 155 days overdue"), and the week can start on Monday.

New optional DatePicker props (defaults unchanged, so existing pickers look
and behave the same):

- `valueType="string"`: value in and out is a `'YYYY-MM-DD'` day, with
  `onChange(value: string | null)` and string `minDate`/`maxDate`. The day never
  shifts with the device's time zone: a browser in Los Angeles and one in
  India both get `'2026-07-24'` back for 24 Jul (tested with the device zone set
  to America/Los_Angeles and America/New_York).
- `timeZone`: what "today" is for the presets, `showRelative` and the calendar's
  today marker. At 01:30 IST on 27 Dec, `timeZone="Asia/Kolkata"` makes Today
  27 Dec; the device default would say 26 Dec on a UTC server.
- `presets="forward"` (Today, Tomorrow, Next Monday, In 1 week, In 2 weeks,
  Next month = same date next month) or your own `{ label, get(today) }[]`.
  Each row shows its real date; a preset outside min/max is disabled. The list
  is one Tab stop, with ArrowUp/ArrowDown inside it.
- `clearable`: a "Clear date" action that calls `onChange(null)`.
- `trigger="inline"`, `prefix` and `showRelative`: a line of text such as
  "Due 24 Jul 2026 · 155 days overdue" (red when overdue, amber within 3 days).
- `displayFormat`: a pattern with fixed English month names, so September
  prints "Sep" (Intl's en-IN and en-GB now print "Sept"), or a function of the
  `'YYYY-MM-DD'` day.
- `weekStartsOn` (0 = Sunday, the default; 1 = Monday), also on CalendarGrid,
  which gains a `today` prop.

New exports: date-only helpers from `@devalok/shilp-sutra/ui/lib/date-utils`
(`todayIn`, `addDays`, `addMonths`, `nextWeekday`, `weekdayOf`, `diffDays`,
`relativeLabel`, `formatDateOnly`, `formatDMY`, `isDateOnly`, `parseDateOnly`,
`toDateOnly`, type `DateOnly`; no date-fns needed), and `FORWARD_DATE_PRESETS`,
`DatePreset`, `DatePickerStringProps` from `composed/date-picker`.

One small behaviour change: reopening a DatePicker now shows the month of the
chosen date, where it used to show the last month browsed, so focus lands on
the chosen day.
