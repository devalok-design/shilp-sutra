---
'@devalok/shilp-sutra': patch
---

EmojiPicker: the emoji grid is reachable with Tab, and its row and column numbers are valid

The scrolling emoji area is now a real Tab stop named "Emoji" with the
design-system focus ring; from there the arrow keys move the highlight and
Enter picks it. Before, it had no tabindex and no name (axe
`scrollable-region-focusable`): Chrome and Firefox made it focusable on their
own (unnamed, browser outline), Safari skips scrollers, so there the grid was
only reachable by typing in the search field first.

The grid's rows and cells also told screen readers they were row 0 / column 0
(frimousse emits 0-based `aria-rowindex` / `aria-colindex`; ARIA requires
1-based, axe `aria-valid-attr-value`). Both now start at 1. A scroll margin on
each row keeps frimousse's arrow-key scrolling aligned with the shifted numbers:
in a test of 40 rows down and back up, the highlighted emoji stayed fully
inside the scroller (without the margin it slipped 15-37 px below the bottom).
The scroller is `role="group"` with the label "Emoji", so several pickers on
one page add no landmarks.
Only keyboard focus moves the highlight to the first emoji: clicking a category
header or empty space keeps the scroll position.
