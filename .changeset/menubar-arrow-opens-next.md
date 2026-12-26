---
'@devalok/shilp-sutra': patch
---

Menubar: with a menu open, ArrowRight and ArrowLeft now open the next or previous menu (wrapping at the ends), as the WAI-ARIA menubar pattern requires. Before, pressing ArrowRight from the open "File" menu closed it, moved focus to the "Edit" trigger and left no menu open (0 open menus 1.2 s later, measured in Chromium). The menu closing with its exit animation was still mounted, treated the new menu taking focus as a focus-outside, and closed the whole menubar. Only the open menu can close the menubar now.
