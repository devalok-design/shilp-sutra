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

## Composability
- **Built on Dialog (portal) + cmdk-style fuzzy matching.** Global Ctrl+K / Cmd+K by default; customize via `keybinding`.
- **Groups + items are data-driven.** Each item: `{ id, label, icon?, shortcut?, description?, onSelect }`. Labels accept ReactNode for rich rendering; pair with `filterValue` for typeahead matching against a text representation.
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
