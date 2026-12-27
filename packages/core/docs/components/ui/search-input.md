# SearchInput

- Import: @devalok/shilp-sutra/ui/search-input
- Server-safe: No
- Category: ui

A text field for search, with a search icon, a clear button and a loading state.

## Props
    size: "xs" | "sm" | "md" | "lg"
    loading: boolean (shows spinner instead of clear button)
    onClear: () => void (shows X button when value is non-empty)
    value: string
    onChange: ChangeEventHandler
    (plus standard input attributes except native "size")

## Defaults
    size: "md"

## Example
```jsx
<SearchInput
  value={query}
  onChange={(e) => setQuery(e.target.value)}
  onClear={() => setQuery('')}
  placeholder="Search tasks..."
  loading={isSearching}
/>
```

## Accessibility
- Renders a text input, so it needs a name. Pass `aria-label`, or put it in a FormField with a `<Label>`. A placeholder alone is a weak name.
- The clear button is announced as "Clear search" and can be reached with Tab. Focus goes back to the input after clearing.
- Escape does not clear the field.
- `loading` sets `aria-busy` on the input.

## Do and don't
- **Do** say what is being searched: "Search projects".
- **Do** pass `onClear`, so people can start again in one step.
- **Don't** use it to pick one item from a known list. Use Combobox.
- **Don't** leave an empty result blank. Show EmptyState with something to try.

## Composability
- Purpose-built variant of Input for search — renders the leading search icon and a contextual clear/loading trailing slot. For anything more custom, use Input with explicit `startSection` / `endSection`.
- **`onClear` makes the X button appear** only when `value` is non-empty. Pair them so users can reset.
- After `onClear` runs, focus moves to the input, so keyboard users are not dropped to `<body>` when the X button unmounts.
- **`loading={true}` swaps the clear button for a spinner** with `aria-busy="true"` on the input — useful for debounced/async search.
- Inside a `<FormField>` it picks up `state`, the helper text and the `<Label>`, because it renders Input.
- Keyboard: Escape is NOT wired to clear (the input is not `type="search"`). Reset via the X button, or handle Escape yourself and call your `value` setter.

## Gotchas
- HTML native "size" attribute is excluded — use CSS width instead
- Clear button only appears when both `onClear` is provided AND `value` is non-empty

## Changes
### v0.15.0
- **Changed** `lg` size font changed from `text-ds-lg` (18px) to `text-ds-md` (14px) — all input sizes now use 14px for consistency

### v0.2.0
- **Changed** `inputSize` prop renamed to `size` to match Input API

### v0.1.1
- **Fixed** Token compliance — replaced `pl-10 pr-9` and icon offsets with explicit arbitrary values

### v0.1.0
- **Added** Initial release
