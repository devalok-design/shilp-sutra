---
'@devalok/shilp-sutra': patch
---

Fix extra and dead Tab stops on Switch, BottomNavbar and interactive Card.

- **Switch** is one Tab stop. The thumb was a second one with no name, and a disabled switch could be reached through it.
- **BottomNavbar** items are one Tab stop each. Every link had an extra stop before it where Enter did nothing.
- **Card** with `interactive` and `onClick` now works from the keyboard: Enter and Space click it, and it is announced as a button unless it holds, or sits inside, another control. With one clickable Card inside another, the inner one is the button. An `interactive` card with no handler, such as one inside a link, is no longer a Tab stop. Your own `role`, `tabIndex` and `onKeyDown` still win.

If a test looks for the only button on a page, a clickable Card may now match too.
