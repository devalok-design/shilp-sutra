# AvatarGroup

- Import: @devalok/shilp-sutra/composed/avatar-group
- Server-safe: No
- Category: composed

A row of overlapping avatars that collapses anyone past the limit into a "+N" badge, with a name tooltip on each face.

## Props
    users: AvatarUser[] (REQUIRED) — { name: string, image?: string | null, ring?: AvatarRing }
    max: number (default: 4, overflow shows "+N" badge)
    size: "xs" | "sm" | "md" | "lg" | "xl"
    showTooltip: boolean (default: true)
    borderColor: "surface-base" | "surface-panel" (default: "surface-panel") — overlap border color
    onOverflowClick: () => void — makes the "+N" badge interactive (button)
    renderAvatar: (user: AvatarUser, index: number) => ReactNode — custom avatar render
    expandDirection: "left" | "right" (default: "right") — direction group expands on hover
    expandAmount: "compact" | "default" | "wide" (default: "default") — how far group spreads

## AvatarUser Type
    name: string (REQUIRED)
    image?: string | null
    ring?: "none" | "lead" | "admin" | "client" — role ring per user in group
    indicator?: "lead" | "admin" | ReactNode — small dot indicator at top-right of avatar

## Defaults
    size="md", max=4, showTooltip=true, borderColor="surface-panel", expandDirection="right", expandAmount="default"

## Example
```jsx
<AvatarGroup
  users={[
    { name: 'Alice', image: '/alice.jpg', ring: 'lead' },
    { name: 'Bob', ring: 'admin' },
  ]}
  max={3}
  size="md"
  borderColor="surface-base"
  onOverflowClick={() => setShowAll(true)}
/>
```

## Accessibility
- The row is a group named by its size, such as "6 team members". Set `label` to say who they are: "Reviewers".
- Each avatar is a button named after the person, even with `showTooltip={false}`. Tab stops on every visible avatar and on the "+N" badge, and focus shows the tooltip.
- The "+N" badge is announced as "2 more members". Without `onOverflowClick`, pressing it does nothing and the names are only in its tooltip.
- `ring` and `indicator` are visual only. Write the role in text where it matters.
- The avatars do not spread apart when someone has asked for reduced motion.

## Do and don't
- **Do** keep `max` low, since every visible avatar is one more Tab stop.
- **Do** use `onOverflowClick` to open the full list in a Popover or Dialog.
- **Don't** put a link or button inside `renderAvatar`. It is already inside a button. Use separate Avatars for people who can be clicked.
- **Don't** use it when people must read every name. Show a list with Avatar and the name.

## Composability
- **Built on ui/Avatar** — each slot is an Avatar with overlap + border + optional Tooltip.
- **Wraps TooltipProvider internally** — don't add another.
- **renderAvatar** escape hatch for custom shapes. Wrapper handles overlap/border positioning; your renderer sets size + shape.
- **borderColor** must match the surface the group sits on (`surface-panel` on Card, `surface-base` on page bg). Mismatch = visible seam.
- **Overflow:** +N badge with optional `onOverflowClick` → pair with a Popover/Sheet for "show all members".
- Per-user `ring` (lead/admin/client) surfaces Avatar's ring semantic at group level — use for role/presence hints.

## Gotchas
- Wraps TooltipProvider internally — no need to add one yourself
- Users beyond `max` are collapsed into a "+N" overflow badge
- Missing `image` falls back to initials derived from `name`
- Avatars spread apart on hover and on keyboard focus — parent must not clip overflow
- `borderColor` should match the surface the group sits on (`surface-base` on page bg, `surface-panel` on cards)
- `renderAvatar` wrapper is positioning-only — pass `size` directly to your Avatar (do NOT use `className="h-full w-full"`)

## Changes
### v0.29.0
- **Added** `indicator` prop on AvatarUser: `"lead"` (warning dot) | `"admin"` (accent dot) | ReactNode (custom indicator) — animated dot at the top-right corner of each avatar

### v0.22.3
- **Fixed** `renderAvatar` wrapper no longer clips consumer Avatar content (removed overflow-hidden, border, and size classes from wrapper)
- **Fixed** Removed redundant text-size classes from wrapper — Avatar handles font scaling internally

### v0.21.0
- **Added** `xs` and `xl` size variants
- **Added** `borderColor` prop for overlap border matching surface context
- **Added** `onOverflowClick` prop making the overflow badge an interactive button
- **Added** `renderAvatar` prop for custom per-avatar rendering
- **Added** `AvatarUser.ring` field for per-user role rings in groups

### v0.1.0
- **Added** Initial release
