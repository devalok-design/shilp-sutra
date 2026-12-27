---
"@devalok/shilp-sutra": patch
---

`InlineEdit`: typing right after focus no longer loses the first character. The field selects its text one frame after focus, so a character typed before that frame was selected too and the next one replaced it: "Call back" saved as "all back". The first key now selects the old text before it types.
