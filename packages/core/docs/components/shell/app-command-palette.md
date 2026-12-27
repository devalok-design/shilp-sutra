# AppCommandPalette

- Import: @devalok/shilp-sutra/shell/app-command-palette
- Server-safe: No
- Category: shell

The command palette wired for a whole app, with registered pages, admin-only commands and live search results.

## Props
    user?: AppCommandPaletteUser | null — { name, role? } (optional)
    isAdmin?: boolean (shows admin command groups regardless of user.role; takes precedence over role-based detection)
    extraGroups?: CommandGroup[]
    onNavigate?: (path: string) => void
    onSearch?: (query: string) => void
    searchResults?: SearchResult[]
    isSearching?: boolean (changes the results heading to "Searching..."; shows nothing while there are no results yet)
    onSearchResultSelect?: (result: SearchResult) => void

SearchResult: { id: string, title: string, snippet?: string, entityType: string, projectId?: string | null, metadata?: Record<string, unknown> }
AppCommandPaletteUser: { name: string, role?: string }

## Defaults
    None

## Example
```jsx
<AppCommandPalette
  user={{ name: 'John', role: 'Admin' }}
  isAdmin={true}
  onNavigate={(path) => router.push(path)}
  searchResults={results}
  onSearchResultSelect={(r) => router.push(`/${r.entityType}/${r.id}`)}
/>
```

## Accessibility
- Opens as a dialog named "Command Palette", with focus in the search field. The field is a `combobox` and the results are a `listbox`.
- Up and Down arrows move through the results and wrap at the ends, while focus stays in the field. Enter runs the highlighted one and closes the palette. Escape closes it.
- Ctrl+K (Command+K on a Mac) opens and closes it, unless you change `keybinding` or pass `false`.
- When it closes, focus does not return to the button that opened it. Move focus back to that button yourself once the palette has closed.
- The "No results found" message and the "Searching..." heading are plain text, so a screen reader is not told when they appear.

## Do and don't
- **Do** show a visible button that opens it. Touch users can't press the shortcut, and others may not know it.
- **Do** give each result a title that makes sense alone, and use `snippet` for where it lives.
- **Don't** make it the one way to reach a page. Keep the page in Sidebar or BottomNavbar too.
- **Don't** use it to pick a value in a form. Use Combobox or Autocomplete.

## Composability
- **Shell-level wrapper around composed/CommandPalette** — adds opinionated app conventions: user-aware admin command groups, search result integration, navigation dispatch.
- **Setup:** Place inside `<CommandRegistryProvider>` to list your pages. Without it, the palette shows only search results and `extraGroups`. Typically at app root next to TopBar.
- **Router integration via onNavigate:** Pass `(path) => router.push(path)` (Next.js) or equivalent for your framework. All page command clicks funnel through this callback.
- **Server-search integration:** Pass `onSearch` + `searchResults` + `onSearchResultSelect` for async search (API calls). `isSearching` only changes the heading above results that are already there. During a first search the palette says "No results found", so pass an `emptyState` that says it is searching while `isSearching` is true. The palette also filters everything it shows against the typed text, so a server result appears only if its `title` or `snippet` contains that text.
- **Admin gating:** `isAdmin=true` surfaces `adminPages` from CommandRegistry. Takes precedence over `user.role`-based detection so you can force admin mode during testing / impersonation.
- **For scoped, non-app-wide palettes** (per-page command trees, custom popups), use composed/CommandPalette directly without the Registry layer.

## Gotchas
- Uses CommandRegistry context for page navigation items (see CommandRegistryProvider)
- `isAdmin` takes precedence over `user.role` for showing admin command groups
- **Role detection is case-sensitive:** `user.role` only auto-enables admin groups when it is exactly `'Admin'` or `'SuperAdmin'`. `'admin'` (lowercase) silently shows nothing — pass `isAdmin` explicitly if your role strings differ.
- Should be placed at the app root level, typically alongside TopBar

## Changes
### v0.3.0
- **Fixed** Added missing `'use client'` directive

### v0.1.0
- **Added** Initial release
