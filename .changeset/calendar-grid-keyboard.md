---
'@devalok/shilp-sutra': patch
---

DatePicker, DateRangePicker, DateTimePicker: the calendar works with the keyboard and reads as weeks

Opening a picker now puts focus on the selected day (or today) instead of the
"Previous month" button, and the calendar is one Tab stop instead of one per
day (March 2026 went from 32 Tab stops in the grid, the grid itself plus 31
days, to 1). Arrow keys move by day and week and carry on into the next or
previous month without losing focus; before, crossing a month edge changed the
month and dropped focus. New keys: PageUp/PageDown move a month,
Shift+PageUp/PageDown a year. Home/End now go to the start/end of the week
(they went to the start/end of the month), the usual calendar convention.
Disabled days are skipped instead of stopping the arrow. Days get the house
focus ring (they had none).

For screen readers: every week is a `role="row"` with the weekday headers in a
row of their own, so the grid is read as a table of weeks (axe
`aria-required-children` / `aria-required-parent`, both critical, are gone).
Weekday headers say "Sunday", not "Su"; today is `aria-current="date"`; the
invisible days of the neighbouring months are hidden; the month title is
announced as "March 2026, switch to month/year view" instead of only
"Switch to month/year view"; and each picker's popover is named ("Choose a
date", "Choose a date range", "Choose a date and time"), fixing axe
`aria-dialog-name` on the open picker.

No API change and no change to how the calendar looks. The week still starts
on Sunday.
