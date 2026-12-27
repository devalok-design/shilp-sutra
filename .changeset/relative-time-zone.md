---
"@devalok/shilp-sutra": minor
---

`formatRelativeTime` takes `{ timeZone }`, so a server and a browser print the same day for dates older than a week. `ActivityFeed`, `groupItemsByTime` and `NotificationCenter` take `timeZone` too, for the printed days and the Today and Yesterday groups. Without it nothing changes.
