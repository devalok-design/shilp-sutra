---
'@devalok/shilp-sutra': patch
---

Content no longer runs past the screen or its container on a 390 px phone, and the NotificationCenter popover stays inside the window. Desktop layouts at 1280 px are pixel-identical.

- **Pagination**: `PaginationContent` wraps onto a second line (centred) instead of overflowing. `PaginationNav` with `siblingCount={2}` needed 436 px and pushed the page sideways; it now fits.
- **DateRangePicker** with `presets`: in the phone bottom sheet (below `sm`) the presets become a wrapping chip row above the calendar, and multiple months stack. Before, the sheet held 696 px of content in 390 px and cut off Saturday. DOM and Tab order are unchanged.
- **NotificationCenter**: the popover caps its height at `--radix-popover-content-available-height` (8 px collision padding) and the list scrolls inside. Before, with the bell mid-page in a 1280x800 window, the panel ran 117-133 px off the window.
- **TopBar**: with a `TopBar.Center` zone, the centre column now gives up width first (`1fr minmax(0,auto) 1fr`, children capped at `max-w-full`). Before, a 320 px search made the page 516 px wide on a 390 px phone and pushed the avatar off screen. The avatar trigger is `rounded-pill`, so its focus ring is round.
