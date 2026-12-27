# FilterBar

- Import: @devalok/shilp-sutra/composed/filter-bar
- Server-safe: No
- Category: composed

A toolbar for filtering lists: a search field, single and multiple select filters, and a control that clears them all.

## Exports
FilterBar, FilterSelect, FilterMultiSelect

## Props

### FilterBar
    searchValue: string
    onSearchChange: (value: string) => void (renders SearchInput when provided)
    searchPlaceholder: string
    onClearAll: () => void (renders "Clear all" button when provided)
    size: "xs" | "sm" | "md" (propagated to all child controls via context)
    children: ReactNode (FilterSelect / FilterMultiSelect controls)

### FilterSelect
    label: string
    value: string
    onValueChange: (value: string) => void
    options: { value: string; label: string }[]
    allLabel: string (label for the "all" option)

### FilterMultiSelect
    label: string
    value: string[]
    onValueChange: (values: string[]) => void
    options: { value: string; label: string }[]

## Defaults
    size="sm", searchPlaceholder="Search...", allLabel="All"

## Example
```jsx
<FilterBar searchValue={search} onSearchChange={setSearch} onClearAll={clearFilters}>
  <FilterSelect
    label="Status"
    value={status}
    onValueChange={setStatus}
    options={[{ value: 'active', label: 'Active' }, { value: 'done', label: 'Done' }]}
  />
  <FilterMultiSelect
    label="Assignees"
    value={assignees}
    onValueChange={setAssignees}
    options={memberOptions}
  />
</FilterBar>
```

## Accessibility
- Has the `toolbar` role, named "Filters". Pass `aria-label` to change the name when a page has more than one.
- Tab moves from one control to the next. Arrow keys do not move between them.
- The search field is named by `searchPlaceholder`. Its clear button returns focus to the field.
- `FilterSelect` is named by `label` and reads its current value. `FilterMultiSelect` reads its label and the number chosen, such as "Owner 2".
- FilterBar does not announce that the list changed. Put the result count in an element with `role="status"`.

## Do and don't
- **Do** say what is being searched in `searchPlaceholder`: "Search projects".
- **Do** pass `onClearAll`, so people can start again in one step.
- **Don't** leave an empty result blank. Show EmptyState with a way to clear the filters.
- **Don't** use it to switch between views of the same data. Use SegmentedControl.

## Composability
- **FilterBar + FilterSelect + FilterMultiSelect** — three-part kit. FilterBar is the toolbar container; FilterSelect/FilterMultiSelect are the individual filter controls.
- **size propagates via context** from FilterBar to every FilterSelect/FilterMultiSelect child. Don't set size on individual filters.
- **Children can be nested.** Size comes from React context, so filters still get it inside extra wrappers.
- **Active filter highlight:** FilterSelect/FilterMultiSelect auto-show an accent border when their value is set (non-empty array for multi, non-"all" for single).
- **Pair with DataTable or any list:** FilterBar sits above a DataTable/list; `searchValue` + `onSearchChange` drive global filter; individual filters drive column filters via your own state management.
- **"Clear all" convention:** Passing `onClearAll` renders a Reset button that's your escape hatch — implement it to clear all filter state in one call.

## Gotchas
- FilterSelect and FilterMultiSelect must be inside FilterBar, at any depth, to inherit its size
- FilterSelect uses `"all"` as the sentinel value for "no filter" — do not use `"all"` as a real option value
- Active filters get an accent border highlight automatically
