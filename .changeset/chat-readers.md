---
"@devalok/shilp-sutra": minor
---

One box for team notes and client messages. `RichChatInput` takes `readers`: a switch above the box, with the reader named in the prompt, beside the switch and on the send button. It starts with the team, goes back to the team after every message, and never picks a reader marked `outside` by itself. `draft` and `onDraftChange` keep an unsent message together with its reader. `Message.Undo` shows the seconds in which a message can still be taken back.

What looks different: `Message highlight="internal"` has no tint. The note is set in, smaller and without a bubble, and says "to the team" after the name (`audience` on `Message.Author` changes it). Remove your own "Internal" badge. Chat bubbles have a thin outline.

Fixes: a `RichChatInput` that opens with `content` can send it at once, its prompt follows a changed `placeholder`, a transcript that arrives after Cancel no longer lands in the next message, a long label in SplitButton no longer pushes the arrow out, and the selected option of SegmentedControl shows in high contrast.
