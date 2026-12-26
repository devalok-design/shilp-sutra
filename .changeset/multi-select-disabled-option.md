---
'@devalok/shilp-sutra': patch
---

fix(multi-select-popover): a disabled option now looks disabled, in `MultiSelectPopover` and in `MemberPicker` and `FilterMultiSelect`, which render through it. The row's entrance animation ended on an inline `opacity: 1` that beat `disabled:opacity-action-disabled`: measured in Chromium, a disabled row's computed opacity was `1`; it is now `0.45` (`--action-disabled-opacity`), enabled rows stay `1`. Also moves the list `key` to the element the map returns (`MotionPreference`), which removes React's "Each child in a list should have a unique key" warning when the list opens.
