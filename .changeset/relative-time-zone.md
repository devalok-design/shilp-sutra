---
"@devalok/shilp-sutra": minor
---

`formatRelativeTime` takes `{ timeZone }`, so a server and a browser print the same day for dates older than a week. `ActivityFeed`, `groupItemsByTime` and `NotificationCenter` take `timeZone` too, for the printed days and the Today and Yesterday groups. Without it the device's own zone is used, as before. ActivityFeed also groups correctly in the days after a clock change, where a late item could show under Yesterday a day too long.
