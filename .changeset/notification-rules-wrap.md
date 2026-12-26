---
'@devalok/shilp-sutra': patch
---

NotificationPreferences rule rows now wrap on phones. The row could not wrap, so the tier select, switch and delete button ran past the card and the rule name was squeezed to 0px wide (measured in a 294px card: 315px of content in a 252px row). The controls now move to their own line under the name. Desktop layout is unchanged.
