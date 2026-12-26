---
"@devalok/shilp-sutra": patch
---

`Toaster`: toasts close on time again after a keyboard user leaves them with Tab. Before, pressing Alt+T (the toast hotkey) and then Tab out left the toast on screen indefinitely (still there 13 s later with the default 5 s duration), because sonner pauses timers while its list is expanded and collapses it only on mouseleave or Escape. The wrapper now collapses the list when focus leaves it and the pointer is not over it, so the toast closed at about 5 s in the same test. Hovering still pauses, and Escape still resumes. Nothing changes on screen.
