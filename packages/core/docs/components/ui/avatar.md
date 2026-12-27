# Avatar

- Import: @devalok/shilp-sutra/ui/avatar
- Server-safe: No
- Category: ui

A person's photo, or their initials when there is none, with sizes, shapes, a status dot and a badge slot.

## Props
    size: "xs" | "sm" | "md" | "lg" | "xl"
    shape: "circle" | "square" | "rounded"
    status: "online" | "offline" | "busy" | "away"
    ring: "none" | "lead" | "admin" | "client" (default: "none") — Role ring with semantic colors
    badge: number | "dot" | ReactNode — Badge overlay at top-right
    loading: boolean (default: false) — Skeleton shimmer state

## Compound Components
    Avatar (root with size/shape/status/ring/badge/loading)
      AvatarImage (src, alt)
      AvatarFallback (children = initials text, colorSeed?: string)

## AvatarFallback Props
    colorSeed: string — Deterministic color seed for consistent background color across renders

## Defaults
    size="md", shape="circle", ring="none", loading=false

## Example
```jsx
<Avatar size="lg" status="online" ring="lead" badge={3}>
  <AvatarImage src={user.photoUrl} alt={user.name} />
  <AvatarFallback colorSeed={user.id}>JD</AvatarFallback>
</Avatar>
```

## Accessibility
- `AvatarImage` is announced by its `alt`. If the photo fails to load, the `alt` goes with it and only the initials are read.
- Initials alone don't say who it is. With no name beside it, pass `role="img"` and `aria-label` with the person's name to `Avatar`. With the name beside it, use `alt=""` so it isn't read twice.
- `status` is announced as "Online", "Offline", "Busy" or "Away". On screen the four differ by colour alone.
- A number in `badge` is announced as "3 notifications". `badge="dot"` and `ring` are not announced.
- The loading skeleton is hidden from screen readers.

## Do and don't
- **Do** include `AvatarFallback`, so a missing photo still shows initials.
- **Do** write the role or status in words nearby when it matters. `ring` shows it by colour only.
- **Don't** use `badge` for something other than notifications, since it is announced that way. Use Badge.Indicator and put the meaning in the control's label.
- **Don't** overlap several avatars by hand. Use AvatarGroup.

## Composability
- **Two internal contexts cascade to AvatarFallback:**
  - `AvatarSizeContext` — carries the Avatar's `size` so AvatarFallback's font size scales without re-specifying (xs and sm → `text-body-xs`, md → `text-body-sm`, lg → `text-body-md`, xl → `text-heading-xs`)
  - `AvatarShapeContext` — carries `shape` so AvatarFallback inherits the same border-radius (critical for `shape="square"` / `shape="rounded"` — without context the fallback would always be `rounded-ds-full` regardless of parent)
- **Status + Ring + Badge are independent** — you can stack all three on one Avatar. They render in separate layers so they don't conflict visually.
- **Use with AvatarGroup:** AvatarGroup takes a `users` array and renders its own Avatars at its `size`. It doesn't take Avatar children.
- **AvatarFallback colorSeed:** Deterministic background color from the seed string — identical user IDs produce identical backgrounds across renders. Useful for user-identifying avatars without photos.
- **Ring offset color:** The ring renders with `ring-offset` matching the current surface — it assumes the Avatar sits on `bg-surface-panel`. On other backgrounds, add a ring-offset className to compensate.

## Gotchas
- Status dot renders with role="img" and aria-label (accessible, not decorative)
- Dot size scales automatically with avatar size
- AvatarFallback font size scales automatically with avatar size (via AvatarSizeContext)
- AvatarFallback shape inherits from Avatar (via AvatarShapeContext) — setting `rounded-*` on AvatarFallback directly conflicts with the context
- Ring offset color matches the surface context — ensure it sits on the expected background
- Badge is hidden when value is `0` (falsy); use `"dot"` for presence without a count
- The status dot is static. It does not pulse

## Changes
### v0.22.3
- **Fixed** AvatarFallback text now auto-scales with avatar size — xs gets `text-[9px]`, sm `text-ds-xs`, md `text-ds-sm`, lg `text-ds-md`, xl `text-ds-lg`

### v0.22.0
- **Fixed** Fallback always rendered `rounded-ds-full` regardless of `shape` prop. Now uses `AvatarShapeContext` to inherit the correct border-radius from `shape="square"` or `shape="rounded"`.

### v0.21.0
- **Added** `ring` prop with semantic role colors (`lead`, `admin`, `client`)
- **Added** `badge` prop for numeric, dot, or custom ReactNode overlay at top-right
- **Added** `loading` prop for skeleton shimmer placeholder state
- **Added** `AvatarFallback.colorSeed` for deterministic fallback background colors

### v0.1.0
- **Added** Initial release with CVA size variants (xs-xl) and status indicator badge
