---
'@devalok/shilp-sutra': patch
---

AI `text` and `error` blocks now show markdown lists, headings, code and links correctly without `@tailwindcss/typography`. They relied on `prose` classes, which do nothing unless the app has that plugin: bullets and numbers disappeared (`list-style-type: none`). They are now styled with the design system's own tokens, the same look as `MarkdownViewer`. If your app has the plugin, its `prose` styles no longer apply to these two blocks.
