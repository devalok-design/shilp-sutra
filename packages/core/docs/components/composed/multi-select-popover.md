# MultiSelectPopover

- Import: @devalok/shilp-sutra/composed/multi-select-popover
- Server-safe: No
- Category: composed

A searchable popover for picking several items, with sections, a selection limit and optional server-side search.

## Props
    items: MultiSelectItem[] (flat list — use `groups` for grouped rendering)
    groups: MultiSelectGroup[] (grouped items with section headers)
    value: string[] (currently selected item IDs)
    onValueChange: (ids: string[]) => void
    searchPlaceholder: string
    onSearch: (query: string) => Promise<MultiSelectItem[]> (async search — replaces local filter)
    searchDebounce: number (debounce for async search in ms)
    renderItem: (item: MultiSelectItem, selected: boolean) => ReactNode (custom item renderer)
    emptyMessage: string (message when no items match)
    maxSelections: number (cap on selections)
    align: "start" | "center" | "end"
    width: string | number (popover width)
    children: ReactNode (trigger element)

### MultiSelectItem
    id: string
    label: string
    image?: string
    description?: string
    disabled?: boolean

### MultiSelectGroup
    label: string
    items: MultiSelectItem[]

## Defaults
    searchPlaceholder="Search...", searchDebounce={300}, emptyMessage="No results found", align="start", width={240}

## Example
```jsx
<MultiSelectPopover
  items={[
    { id: '1', label: 'Alice', image: '/alice.jpg' },
    { id: '2', label: 'Bob' },
  ]}
  value={selected}
  onValueChange={setSelected}
>
  <Button>Assign members</Button>
</MultiSelectPopover>
```

## Accessibility
- Opening it moves focus to the search field, which is named "Search" whatever `searchPlaceholder` says. Escape closes it and focus goes back to the trigger. On a phone it is a bottom sheet, and focus is lost when it closes.
- Up and Down arrows move the highlight and wrap around at the ends. Enter selects or clears the highlighted item, and the list stays open. Tab also reaches each item.
- Selected items are marked with `aria-selected` and a check icon, not by color alone.
- The panel has no name on wider screens. Pass `aria-label` to MultiSelectPopover to add one. On phones it opens as a bottom sheet titled "Options".
- Group headings are plain text and are not tied to their items. The empty message is not announced.

## Do and don't
- **Do** show how many items are chosen on the trigger, such as "Tags: 2".
- **Do** say the limit near the trigger when you set `maxSelections`. The oldest choice is dropped without a message.
- **Don't** use it as a labelled field in a form. Use Combobox with `multiple`.
- **Don't** use it for a list of actions. Use DropdownMenu.

## Composability
- **Generalized multi-select popover** — picks from a fixed list (items) or grouped list (groups), with search, async search, and custom rendering.
- **Items vs groups (mutually exclusive):** Pass `items` for flat lists, `groups` for sectioned lists. Don't pass both.
- **Async search via onSearch:** When provided, local filtering is disabled — the callback owns filtering and returns a new list. `searchDebounce` (default 300ms) throttles calls.
- **renderItem escape hatch:** Pass `(item, selected) => ReactNode` for custom item rendering (avatar + multi-line descriptions, etc.). Built-in default renders image + label + description.
- **maxSelections behavior:** At the limit, clicking a new item REPLACES the oldest selection (FIFO). `maxSelections={1}` effectively acts as single-select.
- **MultiSelectPopover vs Combobox vs MemberPicker:**
  - Combobox = form-field multi-select (typeahead + selection in place)
  - MultiSelectPopover = button-triggered popup for bulk selection (good for "Assign to" / "Add tags" scenarios)
  - MemberPicker = MultiSelectPopover specialized for team-member UI

## Gotchas
- Supply either `items` (flat) or `groups` (sectioned), not both
- When `onSearch` is provided, local filtering is disabled — the callback must return results
- Search state resets when the popover closes
- `maxSelections: 1` acts as single-select — clicking a new item replaces the current one

## Changes

### v0.27.2
- **Fixed** `maxSelections` at limit now replaces oldest selection instead of blocking. Single-select (`maxSelections: 1`) swaps in the new value.

### v0.26.0
- **Added** Initial release
