---
'@devalok/shilp-sutra': patch
---

Keyboard focus rings are no longer cut off or hidden in nine components

A sweep of every story at 1280 px and 390 px measured each focus ring against
the containers that clip it and the neighbours that paint over it.

- **TreeView:** nested rows draw their ring inside the row (`ring-inset`). The
  collapse wrapper's `overflow-hidden` cut 2 px off the top, left and right.
- **Collapsible:** `CollapsibleContent` clips only while its height animates.
  Once settled open it no longer cuts the 4 px ring of a field flush against its
  edge (seen in FormSection). Content mounted already open settles on its first
  frame.
- **FilePreview** (audio): the volume slider's wrapper stops clipping while it
  holds focus, so the handle's ring (3 px cut before) shows in full.
- **ScheduleView:** event blocks draw their ring inside the block, like the slot
  buttons already did. An event in the first hour lost the ring's top 2 px.
- **AvatarGroup:** the focused avatar now comes in front. An inline `z-index`
  beat the existing `focus-visible:z-30`, so the neighbour painted over the ring;
  the stack order now goes through a CSS variable. The same dead class meant
  `hover:z-30` never applied either; hovered avatars now come in front too.
- **ButtonGroup** (attached): a focused button gets a 2 px halo in the ring-offset
  colour outside its ring, so the ring stays visible where it lands on a
  same-colour neighbour (accent ring on accent fill was 1:1, now 5.4:1 against
  the halo).
- **AlertDialogFooter, DialogFooter, SheetFooter:** the stacked phone layout gets
  an 8 px gap (`gap-ds-03` replaces `sm:space-x-ds-03`, same 8 px in the row
  layout). The buttons touched, so the focused one's ring ran into or under its
  neighbour. This is the one change visible without focus: stacked footer
  buttons below 640 px are 8 px apart.

Measured on these components' stories: focus stops with a clipped ring 140 to 12
(the 12 are TreeView rows hidden inside collapsed groups, a separate issue);
stops whose ring a neighbour hides or swallows 275 to 0.
