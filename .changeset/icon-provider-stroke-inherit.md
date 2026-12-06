---
'@devalok/shilp-sutra': patch
---

`IconProvider stroke` now reaches the icons components draw for themselves

An app-wide `<IconProvider stroke="light">` lightened the `<Icon>`s a consumer
rendered directly, but the glyphs inside Button, IconButton, SidebarTrigger and
the RadioGroup indicator stayed at the regular stroke. Button (and TopBar,
BottomNavbar) wrap their content in their own `IconProvider` to set the icon
size, and a provider replaced the whole context, so the stroke was reset.

- `IconProvider` now inherits whatever it leaves unset from the provider above
  it. A provider that sets only `size` keeps the outer `stroke`, and the other
  way round. Values it does set still win.
- The RadioGroup indicator follows an ancestor provider's stroke. Without one it
  keeps the current weight.
- `SidebarTrigger` renders its `children` in place of the default glyph; before,
  children were dropped.
