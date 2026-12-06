---
'@devalok/shilp-sutra': patch
---

Combobox: Enter selects the single remaining match

Typing until one option was left and pressing Enter did nothing; the user had to
press ArrowDown first. Now, when nothing is highlighted and the search has
narrowed the list to exactly one selectable option, Enter selects it (in
`multiple` mode it toggles it, like any other selection). A highlighted option
still wins, and Enter still does nothing while several options match or the
only match is disabled.
