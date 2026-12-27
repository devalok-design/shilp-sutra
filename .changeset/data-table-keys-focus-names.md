---
"@devalok/shilp-sutra": patch
---

`DataTable`: keyboard focus, names and announcements. Nothing changes on screen at rest, and there are no new props.

- **Pagination keeps focus.** Pressing Next up to the last page, or Previous back to the first, disabled the focused button and dropped focus to `<body>`. Focus now moves to the "Page 3 of 3" text, which a screen reader reads out. If your `onPageChange` moves focus, it stays there. That text has `tabIndex={-1}`, so it is not a Tab stop, and its focus ring shows for keyboard use only.
- **Row checkboxes are named after their row.** Every one was "Select row". Now it is "Select row" plus what the row's first data cell shows, for example "Select row EMP-001", in the table and in `mobileView="card"`. If that cell has no text, the name stays "Select row".
- **The Columns button's name contains its visible word**, so voice control can press it: "Columns: toggle column visibility" (was "Toggle column visibility").
- **Search results are announced.** With `globalFilter`, a screen reader hears "3 rows found" or "No rows found" after a pause in typing. With server-side `pagination` it says "on this page", because the search only sees the loaded page.
- **No more React missing-key error** from every `DataTable` header. Header cells also keep their identity when a column is hidden or shown.

Tests that look up these controls by their exact old names need a looser match, for example `getByRole('checkbox', { name: /^Select row/ })`. `getByLabelText('Select row')` still works. With `globalFilter`, the table adds an element with `role="status"`, so `getByRole('status')` may match more than one.
