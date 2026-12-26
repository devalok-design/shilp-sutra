---
"@devalok/shilp-sutra": patch
---

Sheet: the panel no longer slides in from off-screen when the operating system asks for reduced motion.

Before, `SheetContent` slid the full panel width (`x: 100%` to `0`) even with `prefers-reduced-motion: reduce`, because it was not wrapped in `MotionPreference` the way `DialogContent` is. Now it follows the OS setting by default: under reduced motion the panel appears in place and only the backdrop fades. A mounted `MotionProvider` still decides, including `reducedMotion={false}`.
