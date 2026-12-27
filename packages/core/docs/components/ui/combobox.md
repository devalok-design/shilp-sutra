# Combobox

- Import: @devalok/shilp-sutra/ui/combobox
- Server-safe: No
- Category: ui

A searchable select for one or several options. The value always comes from the list.

## Props
    options: ComboboxOption[] (REQUIRED) — { value: string, label: string, description?: string, icon?: ReactNode, disabled?: boolean }
    size: "xs" | "sm" | "md" | "lg" (trigger height)
    state: "default" | "error" | "warning" | "success" (validation border tint; error sets aria-invalid. Inherited from FormField when omitted)
    DISCRIMINATED UNION — type depends on `multiple` flag:
    Single (default): multiple?: false, value?: string, onValueChange: (value: string) => void
    Multiple: multiple: true, value?: string[], onValueChange: (value: string[]) => void
    placeholder: string (default: "Select...")
    searchPlaceholder: string (default: "Search...")
    emptyMessage: string (default: "No results found")
    disabled: boolean
    className: string (wrapper div — the positioning container, NOT the trigger)
    triggerClassName: string (the actual Popover trigger button)
    accessibleLabel: string (custom aria-label for trigger, falls back to placeholder)
    maxVisible: number (default: 6, max dropdown items before scroll)
    renderOption: (option, selected) => ReactNode

## Defaults
    size="md", placeholder="Select...", searchPlaceholder="Search...", emptyMessage="No results found", maxVisible=6

## Example
```jsx
<Combobox
  multiple
  options={tagOptions}
  value={selectedTags}
  onValueChange={setSelectedTags}
  placeholder="Select tags..."
/>
```

## Accessibility
- The trigger has the `combobox` role. Enter, Space or Down arrow opens the list and moves focus to the search box.
- Up and Down arrows move through the options and stop at the ends. Home and End go to the first and last option. Enter picks one, and Escape closes the list and returns focus to the trigger.
- Inside FormField it is named by the `<Label>`. Elsewhere, pass `accessibleLabel`. If you pass neither, the placeholder becomes the name.
- With `multiple`, the list is announced as allowing more than one choice.

## Do and don't
- **Do** use it when the list is long enough that people would rather type than scroll.
- **Do** write an empty message that says what to try next.
- **Don't** use it for a handful of options. Use Select or RadioGroup.
- **Don't** use it when people may type a value that isn't in the list. Use Autocomplete.

## Composability
- **Combobox vs Autocomplete vs Select:** Combobox = typeahead search + forced selection (the user picks from filtered options). Autocomplete = typeahead + free text allowed. Select = no typeahead, click-to-open with fixed options. Pick by user behavior, not visual style.
- **Single vs multi mode** is a discriminated union — `multiple: true` changes the shape of value (`string[]`) and onValueChange. TypeScript enforces the pairing.
- **Multi-select pills:** Capped at 2 visible + "+N more" overflow regardless of `maxVisible`. Clicking the +N opens a popover list of all selected items (handled by the component).
- **className vs triggerClassName:** className lands on the wrapper (positioning); triggerClassName lands on the trigger button (styling the control). Know which you need.
- **Portal + z-popover (1400):** content stacks above Dialog/Sheet; works inside scrolling containers without clipping.
- **renderOption:** For complex option rendering (avatar + label + description), pass `renderOption: (option, selected) => <YourCustom />`. The selected state is a boolean flag.
- **FormField:** Inside a `<FormField>`, Combobox picks up `state`, `aria-describedby`, `aria-required` and the `<Label>` as its name. Props you pass yourself win.

## Gotchas
- Enforces selection from list (unlike Autocomplete which allows free text)
- Keyboard: ArrowUp/Down/Home/End move the highlight and Enter selects it. When nothing is highlighted and the search leaves exactly one selectable option, Enter selects that option
- In multi mode, selected items appear as pills with "+N more" overflow (capped at 2 visible pills regardless of `maxVisible`)
- `className` vs `triggerClassName`: `className` lands on the wrapper div (useful for width/positioning); `triggerClassName` lands on the actual Popover trigger button (useful for styling the control itself)
- Dropdown content is portalled to document.body — parent styles like `overflow: hidden` don't clip it, and container-scoped test queries won't find it

## Changes
### v0.49.0
- **Added** `state` prop (`FieldState = "default" | "error" | "warning" | "success"`) — unified field-state API. Renders a validation border tint + sets `aria-invalid`; inherits from `FormField` when omitted. (Additive — Combobox had no prior validation prop.)

### v0.18.0
- **Added** `accessibleLabel` prop — custom aria-label for trigger, falls back to placeholder

### v0.14.0
- **Changed** z-index promoted from `z-dropdown` (1000) to `z-popover` (1400) — fixes dropdown rendering behind Sheet/Dialog overlays

### v0.8.0
- **Changed** (BREAKING) Props now use discriminated union — `multiple: true` requires `value: string[]` and `onValueChange: (value: string[]) => void`

### v0.3.0
- **Changed** (BREAKING) `onChange` renamed to `onValueChange`
- **Changed** Now extends HTMLAttributes — accepts all standard HTML props

### v0.1.0
- **Added** Initial release
