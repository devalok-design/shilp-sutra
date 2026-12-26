---
"@devalok/shilp-sutra": patch
---

**NotificationCenter: row dividers render again.** Each row sits alone inside its own animation wrapper, so the row's `last:border-b-0` matched every row and no divider was ever drawn. The last-row check now lives on the wrapper, so every row but the last in each group keeps its `border-b`. In `recede`, adjacent unread rows (light) and adjacent read rows (dark) are separated again instead of merging into one block.
