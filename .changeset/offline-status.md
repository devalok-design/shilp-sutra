---
"@devalok/shilp-sutra": minor
---

**Words in the top bar while something is wrong with the whole app.**

- `TopBar.Status` shows an icon and a few words, such as "Offline. You can read, but not save yet", and shorter words on a phone. With `short`, the bar keeps its height on a phone, and a screen reader reads the words out when they appear.
- `useOnline()` tells whether the device has a network. Import it from `@devalok/shilp-sutra/hooks/use-online`.

Nothing changes where these are not used.
