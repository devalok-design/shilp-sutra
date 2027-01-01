---
"@devalok/shilp-sutra": patch
---

`ResponsiveModal`: `snapPoints` and `defaultSnapPoint` work on a phone. The sheet always opened at the tallest stop, and any drag down closed it. It now opens at the stop you set and moves between the stops. When Tab reaches something below the screen, the sheet opens up. A sheet that is dragged a little and let go moves back, with and without snap points, and so does one that your app does not let close.

A modal with a `defaultSnapPoint` below the last one opens lower than before, as the docs say. With `dismissable={false}` or reduced motion the sheet cannot be dragged, so there it still opens at the tallest stop.
