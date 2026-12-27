# CommandRegistry

- Import: @devalok/shilp-sutra/shell/command-registry
- Server-safe: No
- Category: shell

Holds the pages and commands an app registers, so the command palette can list them.

Exports: CommandRegistryProvider, useCommandRegistry

## Props

### CommandRegistryProvider
    children: ReactNode
    registry: CommandRegistry (REQUIRED)

CommandRegistry: { pages: CommandPageItem[], adminPages: CommandPageItem[] }
CommandPageItem: { id: string, label: string, icon: IconInput, path: string, keywords?: string[] }

### useCommandRegistry hook
    Returns: CommandRegistry | null

## Defaults
    None

## Example
```jsx
<CommandRegistryProvider
  registry={{
    pages: [
      { id: 'dashboard', label: 'Dashboard', icon: <IconHome />, path: '/dashboard' },
      { id: 'projects', label: 'Projects', icon: <IconFolder />, path: '/projects' },
    ],
    adminPages: [
      { id: 'users', label: 'Manage Users', icon: <IconUsers />, path: '/admin/users' },
    ],
  }}
>
  <App />
</CommandRegistryProvider>
```

## Accessibility
- Draws nothing itself. Each `label` becomes the name of an option in AppCommandPalette, so it has to make sense without its icon.
- The group headings "Pages" and "Admin" are not tied to their options for screen readers. Put the difference in the label, such as "Manage people".

## Do and don't
- **Do** use the same label as the page's own heading and menu item.
- **Do** keep the list in a steady order, with the most used pages first.
- **Don't** give two pages the same label. Add the word that tells them apart.
- **Don't** list actions such as "New task" here. Pass them to AppCommandPalette in `extraGroups`.

## Composability
- **Context provider for AppCommandPalette.** Registers page-level navigation items that the command palette surfaces as commands.
- **Place at app root** — wrap both AppCommandPalette and the rest of the app inside `<CommandRegistryProvider>`. Positioning matters: any AppCommandPalette outside the provider gets `useCommandRegistry() === null` and falls back to minimal functionality.
- **Separation of pages vs adminPages** — this is an ORGANIZATIONAL split, not access control. The component does NOT enforce anything: YOU populate `adminPages` conditionally (e.g. only when the signed-in user is an admin). Anything you put in `adminPages` is still shipped to the client — do real authorization on the server, not here.
- **useCommandRegistry()** is the consumer hook — returns the full registry or null. Use in your own command-aware components (e.g. a Spotlight-style keyboard-search embed elsewhere in the app).
- **Not connected to LinkProvider** — the two are separate. Palette items don't render links. They call `onNavigate` on AppCommandPalette with the `path`, and your router does the rest.

## Gotchas
- Provides the command registry context consumed by AppCommandPalette
- Place at app root, wrapping both AppCommandPalette and the rest of the app
- `useCommandRegistry()` returns `null` if no provider is found — handle this case

## Changes
### v0.1.0
- **Added** Initial release
