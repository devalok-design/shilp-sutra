# CommandPalette

- Import: @devalok/shilp-sutra/composed/command-palette
- Server-safe: No
- Category: composed

A keyboard-driven command menu that opens with Ctrl+K or Cmd+K. Search grouped actions and run one without leaving the keyboard.

## Props
    groups?: CommandGroup[] (default: []) — { label: string, items: CommandItem[] }
    placeholder: string (default: "Search or jump to...")
    onSearch: (query: string) => void
    emptyMessage: string (default: "No results found.")

CommandItem shape: { id, label, description?, icon?, shortcut?, onSelect: () => void }

## Defaults
    placeholder="Search or jump to...", emptyMessage="No results found.", groups=[]

## Example
```jsx
<CommandPalette
  groups={[{
    label: 'Navigation',
    items: [{ id: 'dash', label: 'Dashboard', onSelect: () => navigate('/') }],
  }]}
/>
```

## Accessibility
- Opens as a dialog named "Command Palette" with focus in the search field. The field has the `combobox` role and takes its name from `placeholder`.
- Up and Down arrows move through the results and wrap around at the ends. Enter runs the highlighted item, and Escape closes the palette.
- Focus stays in the search field, and Tab does not move onto the results. A button you put in `emptyState` can be reached with Tab and keeps its own Enter.
- When it closes, focus goes back to where it was, such as the button that opened it or the field you were typing in.
- The empty message is not announced when a search finds nothing.

## Do and don't
- **Do** offer a visible button that opens it. Touch users have no Ctrl+K.
- **Do** start each label with a clear word people would type, such as "New task".
- **Don't** make it the one way to reach an action. Keep the action in the page or menu too.
- **Don't** use it to pick a value for a form. Use Combobox.

## Composability
- **Built on Dialog (portal).** Search matches any item whose label or text description contains the query. Global Ctrl+K / Cmd+K by default; customize via `keybinding`.
- **Groups + items are data-driven.** Each item: `{ id, label, icon?, shortcut?, description?, onSelect }`. Labels accept ReactNode for rich rendering; pair with `filterValue`, which is matched instead of the label when set.
- **renderLabel hook** lets you highlight matched characters in query (`(query) => ReactNode`).
- **Controlled / uncontrolled** via `open`+`onOpenChange` or `defaultOpen`.
- **AppCommandPalette (shell)** is the app-wide variant with CommandRegistry — use that for global palettes with dynamically registered commands.

## Gotchas
- Opens with Ctrl+K / Cmd+K by default
- Items animate in with staggered slide-up (30ms delay cascade); groups fade in; active item icon/shortcut highlight in interactive color (v0.15.0)

## Changes
### v0.15.0
- **Added** Staggered slide-up entrance animations for items, fade-in for groups/empty state/footer, scale-in for search icon, active item icon/shortcut color transitions

### v0.8.0
- **Added** Full ARIA combobox pattern (`role="combobox"`, `aria-expanded`, `aria-activedescendant`)

### v0.1.0
- **Added** Initial release
