---
'@devalok/shilp-sutra': patch
---

SearchInput: clearing keeps focus in the field

The clear button unmounts as soon as `value` is empty, and it took focus with
it, so a keyboard user who pressed it landed on `<body>` and had to tab back
from the top of the page. After `onClear` runs, focus now moves to the input.
