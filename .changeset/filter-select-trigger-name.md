---
'@devalok/shilp-sutra': patch
---

FilterBar: each FilterSelect dropdown is announced with its filter name

A screen reader reached a `FilterSelect` trigger and heard only "combobox, All"
(or the chosen value), never "Status" or "Priority": the trigger is
`role="combobox"`, which takes no name from its visible text, and nothing else
named it. axe `button-name` failed on the FilterBar Default, With Multi Select
and Compact XS stories (2 triggers each). The trigger now carries the filter's
`label` as its accessible name, so it reads "Status, combobox, All". No visual
change. `FilterMultiSelect` was already named by its visible label.
