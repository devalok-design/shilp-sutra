# EmptyState

- Import: @devalok/shilp-sutra/composed/empty-state
- Server-safe: No
- Category: composed

Stands in for content that is not there, with a short explanation and a next step: an empty list, a list that did not load, or a page that is itself the message.

Note: EmptyState was server-safe prior to v0.18.0 but is NO LONGER server-safe due to Framer Motion dependency.

## Props
    title: string (REQUIRED)
    description: ReactNode (sits in a paragraph: words, <strong> or a Link, not blocks; a plain <a> looks like the words around it)
    icon: ReactNode | ComponentType<{ className?: string }> (default: Devalok chakra icon; no icon with align="start")
    action: ReactNode (e.g. a Button)
    compact: boolean (smaller layout)
    iconSize: 'sm' | 'md' | 'lg' (default 'md', compact defaults to 'sm') — sm=h-ico-sm, md=h-ico-lg, lg=h-ico-xl
    align: 'center' | 'start' (default 'center') — 'start' lines the message up with the heading and fields above it
    headingLevel: 1 | 2 | 3 | 4 | 5 | 6 (default 3)

## Defaults
    align="center", headingLevel=3, iconSize="md" (compact defaults to "sm")

## Example
```jsx
<EmptyState
  title="No tasks found"
  description="Create your first task to get started."
  action={<Button>Create Task</Button>}
  iconSize="lg"
/>
```

When something did not load, put it where the content would be:
```jsx
<EmptyState
  align="start"
  role="alert"
  icon={IconFileText}
  iconSize="lg"
  title="Your letters didn’t load"
  description="They are safe. The server took too long to answer."
  action={<Button size="sm" variant="soft" color="neutral">Try again</Button>}
/>
```

When the page is the message, such as a sign-in with the wrong account:
```jsx
<EmptyState
  align="start"
  headingLevel={1}
  title="That isn’t your Devalok account"
  description={<>You used <strong>asha@example.com</strong>. Karm opens with your @devalok.in email.</>}
  action={<Button>Choose another account</Button>}
/>
```

## Accessibility
- The title is a heading, level 3 unless you set `headingLevel`. Use the level that follows the heading above it, and 1 when it is the page's own title. The level does not change the size of the title, except for level 1 with `align="start"`.
- The icon is decoration, so the title and description have to make sense without it.
- It is not announced when it appears. After a search or filter, put it in an element with `role="status"`. When a load fails, pass `role="alert"`.

## Do and don't
- **Do** say why it is empty and what to do next.
- **Do** offer one action, such as "Create project".
- **Do** use `align="start"` when something did not load, and say whether the data is safe.
- **Don't** show "nothing found" for a list that did not load. It is not true.
- **Don't** use it for a problem with one field or one row. Use FormHelperText for the field, and Alert beside the row.
- **Don't** use the same words for "nothing yet" and "no results". The next step is different.

## Composability
- **Centered block for "no data" / "no results" states.** Renders icon + title + description + optional action slot.
- **Icon composition:** Accepts both JSX (`<IconFolder />`) and component references (`IconFolder`). Component refs auto-instantiate with correct sizing. Default icon is the Devalok chakra.
- **DataTable integration:** Pass an EmptyState component to DataTable's `emptyState` prop; takes precedence over `noResultsText` string.
- **compact mode** for embedding inside Cards, sidebars, narrow sections. Defaults iconSize to 'sm' in compact mode automatically.
- **Action slot** typically holds a single primary Button ("Create your first task", "Invite members"). For multi-action, use a div + flex with gap.
- No longer server-safe (Framer Motion entrance animation).

## Gotchas
- `icon` accepts both JSX elements (`<IconFolder />`) and component references (`IconFolder`). Component references are auto-instantiated with correct sizing classes.
- `iconSize` controls icon dimensions regardless of icon type. When `compact=true` and no `iconSize`, defaults to `'sm'`.
- As of v0.18.0, EmptyState is NOT server-safe (Framer Motion dependency). Use per-component import in client components.

## Changes
### Unreleased
- **Added** `align="start"`, for a message where the content would be
- **Added** `headingLevel`
- **Changed** `description` takes bold words and a `Link`, not only a string. Long words such as email addresses wrap

### v0.18.0
- **Changed** No longer server-safe due to Framer Motion dependency

### v0.16.0
- **Added** `iconSize?: 'sm' | 'md' | 'lg'` — control icon dimensions

### v0.13.0
- **Changed** `icon` prop now accepts `React.ComponentType<{ className?: string }>` in addition to `ReactNode` — component references are auto-instantiated

### v0.5.0
- **Changed** `icon` prop changed from `TablerIcon` (component ref) to `React.ReactNode` — use `icon={<MyIcon />}` instead of `icon={MyIcon}`
- **Changed** Default icon is now the Devalok swadhisthana chakra (inline SVG)

### v0.2.0
- **Added** Identified as server-safe component (later reverted in v0.18.0)

### v0.1.0
- **Added** Initial release
