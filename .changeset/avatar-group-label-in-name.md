---
"@devalok/shilp-sutra": patch
---

**AvatarGroup: avatar names now contain the visible initials (WCAG 2.5.3 Label in Name).** Each avatar button used `aria-label={user.name}`, so a button showing "AS" was named "Alice Smith" and a speech-input user saying "click AS" could not reach it. The default avatar now drops the `aria-label` and carries the full name as visually hidden text after the initials, so its name reads "AS Alice Smith" (just "Alice Smith" once the image loads). Avatars drawn through `renderAvatar` keep `aria-label={user.name}`, since their content is the consumer's.
