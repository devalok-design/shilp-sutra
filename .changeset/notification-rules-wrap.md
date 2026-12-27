---
'@devalok/shilp-sutra': patch
---

NotificationPreferences rule rows now wrap in narrow cards: phones, and narrow dialogs or side panels on desktop. The row could not wrap, so the tier select, switch and delete button ran past the card and the rule name was squeezed to 0px wide (measured in a 294px card: 315px of content in a 252px row). The controls now move under the name when they do not fit beside it. Cards wider than about 550px look the same as before.
