---
"@devalok/shilp-sutra": patch
---

`RichChatInput`: Enter now works in the emoji list, and the Quote button works.

- **Emoji list.** With the `:` list open, Enter picks the highlighted emoji. Before, it sent the message with the half-typed `:name` in it. Ctrl/Cmd+Enter still sends and Shift+Enter still adds a line.
- **Nothing to pick.** When the `@` or `:` list has no match, Enter sends the message (or adds a line with `enterBehavior="newline"`). Before, a message such as `Ask @nobody` could not be sent with Enter. While `onMentionSearch` is still running, Enter waits. `RichTextEditor` gets the same fix: Enter adds a line there.
- **Text smileys.** `:)`, `:(` and `:-D` no longer open the emoji list, where they matched flags or picked an emoji. `:-1` still does. This also applies to `RichTextEditor`. In `RichChatInput`, one letter after the colon highlights nothing, so `:D` and `:p` are sent as typed; press an arrow key to pick from the list. `createEmojiSuggestion` takes an optional `minQueryToPick` for this (default `0`, as before).
- **Quote button.** It threw `toggleBlockquote is not a function`. It now turns the line into a quote, and `onSubmit` receives a `<blockquote>` in `html`, which `RichTextViewer` renders. As in `RichTextEditor`, typing `> ` at the start of a line also starts a quote. If you clean the HTML before you store or show it, allow `blockquote`.
