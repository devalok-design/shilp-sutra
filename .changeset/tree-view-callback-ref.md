---
'@devalok/shilp-sutra': patch
---

TreeView: arrow keys work when you pass a callback ref

`TreeView` read its DOM node through the forwarded `ref`. A callback ref has no
`.current`, so with one attached every navigation key (arrows, Home, End) did
nothing. TreeView now keeps its own ref and forwards the node to yours, whether
it is a callback or an object ref.
