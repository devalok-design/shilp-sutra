---
'@devalok/shilp-sutra': patch
---

fix(markdown-viewer): stop inline code rendering a `node="[object Object]"` attribute

The `code` renderer spread every react-markdown prop onto the DOM `<code>`, including `node` (the syntax-tree object). Every inline code span in a `MarkdownViewer` therefore carried `node="[object Object]"` in the HTML (and React warned about it in development). The renderer now drops `node` before spreading. Nothing changes visually.
