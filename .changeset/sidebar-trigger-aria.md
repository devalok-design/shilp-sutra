---
'@devalok/shilp-sutra': patch
---

`SidebarTrigger` now tells assistive technology what it controls and whether it is open

The trigger toggled the sidebar but exposed neither its state nor its target.
It now sets `aria-expanded` (the mobile sheet's state on mobile, the panel's on
desktop), `aria-controls` pointing at the sidebar panel, and
`aria-keyshortcuts="Control+B Meta+B"` for the built-in shortcut. Pass
`aria-label` to change the "Toggle Sidebar" name and `aria-keyshortcuts` to
change the hint. `useSidebar()` also returns the panel's `sidebarId`.
