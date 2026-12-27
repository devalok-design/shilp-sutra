---
'@devalok/shilp-sutra': patch
---

A screen reader now reads the field label on date, time and one-time-code fields. Inside a `FormField`:

- `DatePicker`, `DateRangePicker`, `DateTimePicker` and `TimePicker` are named by the `Label` plus the chosen value ("Due date Jul 24, 2026", before: "Change date, Jul 24, 2026"), are described by the helper text, and report the error and required state. Nothing changes on screen: an error does not tint the trigger. Outside a `FormField` the names are unchanged.
- `InputOTP` takes the `Label` as its name. It had none. Clicking the label now focuses the code input.

`DateTimePicker` and `TimePicker` no longer overwrite an `aria-label` you pass. The chosen hour, minute, second and AM/PM in `TimePicker` are announced as pressed: they used `aria-selected`, which a button cannot carry.
