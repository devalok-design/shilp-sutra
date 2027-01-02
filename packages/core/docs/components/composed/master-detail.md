# MasterDetail

- Import: @devalok/shilp-sutra/composed/master-detail
- Server-safe: No
- Category: composed

A list beside a detail panel on desktop. On small screens it shows one at a time, with a back button.

## Compound Components
MasterDetail (root), MasterDetail.List, MasterDetail.Detail, MasterDetail.ListItem

## Props

### MasterDetail (root)
    selected: string | null (CONTROLLED selected item id; omit for uncontrolled)
    defaultSelected: string | null (uncontrolled initial selection)
    onSelect: (value: string) => void (called with a row's `value` when chosen)
    label: string (accessible name for the listbox; default "Items")
    onBack: () => void (called when mobile back button is pressed)
    masterWidth: string (master panel width on desktop)
    breakpoint: "sm" | "md" | "lg" (below this, stacked mobile mode activates)
    emptyState: ReactNode (shown in the detail pane when nothing is selected)
    selectedMark: "icon" | "block" | "dot" | "tick" (how the open row is marked; default: the nearest `data-selected-mark` above it, else "icon". See [Choose how the current item is marked](../../recipes/customize-brand.md#choose-how-the-current-item-is-marked))
    selectedColor: "neutral" | "accent" (the colour of its words and icon; default: the nearest `data-selected-color` above it, else "neutral")
    onNavigate: (direction: "up" | "down") => void

Selection can be controlled (`selected`) or owned by the component
(`defaultSelected` + `onSelect`). With `value` on each ListItem, `active` /
`aria-selected` derive automatically — no need to hand-wire `active` + `onClick`.

### MasterDetail.ListItem
    value: string (row id — enables derived selection + auto-fires onSelect on activate)
    active: boolean (explicit highlight; omit to derive from value === selected)
    (extends ButtonHTMLAttributes)

## Defaults
    defaultSelected={null}, masterWidth="280px", breakpoint="md"

## Example
```jsx
<MasterDetail selected={selectedId} onBack={() => setSelectedId(null)}>
  <MasterDetail.List>
    {items.map((item) => (
      <MasterDetail.ListItem
        key={item.id}
        active={item.id === selectedId}
        onClick={() => setSelectedId(item.id)}
      >
        {item.name}
      </MasterDetail.ListItem>
    ))}
  </MasterDetail.List>
  <MasterDetail.Detail>
    {selectedId ? <ItemDetail id={selectedId} /> : <EmptyState />}
  </MasterDetail.Detail>
</MasterDetail>
```

## Accessibility
- The list has the `listbox` role, named by `label`. Each row is an `option`, and the open one is marked as selected.
- The list is one Tab stop. Up, Down, Home and End move between rows without opening them. Enter or Space opens a row.
- On desktop, focus stays on the row when it opens, and Tab continues into the detail.
- On small screens, opening a row removes the list and Back removes the detail, so focus is lost both times. Move it yourself: to a heading in the detail on open, and to the list on Back.
- The detail is a polite live region, so its new content is read out. Pass `aria-live="off"` to `MasterDetail.Detail` when the content is long.

## Do and don't
- **Do** give each row a `value`, and set `label` to what the list holds, such as "Messages".
- **Do** control `selected` and clear it in `onBack`. With `defaultSelected`, the Back button doesn't return to the list.
- **Don't** put buttons or links inside a row, because the row is already a button. Put actions in the detail.
- **Don't** use it to move between pages. Use Sidebar.

## Composability
- **Responsive list+detail layout.** Desktop: side-by-side panels. Mobile (below `breakpoint`): stacked, mutually exclusive (list OR detail, controlled by `selected`).
- **Compound structure:** `MasterDetail.List` contains `MasterDetail.ListItem[]` (interactive). `MasterDetail.Detail` holds the currently-selected view.
- **onBack is required for mobile** — renders the back button in Detail pane. Omitting it leaves users stranded once they drill into an item on mobile.
- **SSR gotcha:** Uses `window.matchMedia` — initial SSR render picks desktop mode; hydrates to mobile mode if viewport is narrow. If that causes layout shift, consider rendering this only after mount (via `useState(false)` + `useEffect`).
- **Pairs with EmptyState** — render EmptyState inside Detail when `selected === null` on desktop ("Pick an item to get started").

## Gotchas
- On mobile (below breakpoint), List and Detail are mutually exclusive — selecting an item hides the list
- The `onBack` callback is required for the mobile back button to appear in the Detail pane
- Uses `window.matchMedia` — SSR renders desktop layout initially, then hydrates to correct mode

## Changes
### Unreleased
- **Changed** The open row has heavier words and an arrow at its end, and no fill.
- **Added** `selectedMark`, to use a grey block, a dot or a tick instead of the arrow.
- **Added** `selectedColor`, to give its words and icon the accent colour of the theme.

