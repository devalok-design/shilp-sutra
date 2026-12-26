---
'@devalok/shilp-sutra': patch
---

RichChatInput: each composer can carry its own screen-reader name

The composer box is a `role="region"` landmark hard-labelled "Message
composer". With several on one page (a thread reply plus a new-message box, or
the Storybook All Variants story) screen-reader users got a landmark list of
identical "Message composer" entries and could not tell them apart (axe
`landmark-unique`). `aria-label` / `aria-labelledby` passed to RichChatInput
landed on the role-less outer wrapper, where they named nothing.

They now name the composer region; `aria-labelledby` wins when both are given.
With neither, the name stays "Message composer", so existing pages are
unchanged. Types are unchanged (both were already accepted via
`HTMLAttributes`); the props are now documented.
