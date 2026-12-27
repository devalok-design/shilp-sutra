# ActivityFeed

- Import: @devalok/shilp-sutra/composed/activity-feed
- Server-safe: No
- Category: composed

A vertical timeline of events with actors, timestamps and colored dots. Supports grouping by time (today, yesterday, this week), a compact density and loading more entries.

## Props
    items: ActivityItem[] (REQUIRED) — { id, actor?: { name, image? }, action: string|ReactNode, timestamp: Date|string, icon?, color?: 'default'|'success'|'warning'|'error'|'info', detail?: ReactNode }
    onLoadMore?: () => void — "Load more" button callback
    loading: boolean — skeleton shimmer
    hasMore?: boolean — shows "Load more" button
    emptyState?: ReactNode — empty state content
    compact: boolean — tighter spacing, no avatars, smaller text
    maxInitialItems: number — truncate with a one-way "Show all (N)" button
    groupBy?: 'time' | 'none' — group items by time buckets (today, yesterday, this week, older)
    groupLabels?: GroupLabels — custom labels for time groups: { today?, yesterday?, thisWeek?, older? }
    timeZone?: string — IANA name such as 'Asia/Kolkata' for the printed days and the time groups; without it, the device's own
    renderItem?: (item: ActivityItem, index: number) => ReactNode | undefined — custom renderer per item; return undefined to fall back to default ActivityEntry

## Defaults
    loading=false, compact=false, hasMore=false, groupBy='none'

## Example
```jsx
<ActivityFeed
  items={[
    { id: '1', actor: { name: 'Alice' }, action: 'completed task', timestamp: new Date(), color: 'success' },
    { id: '2', action: 'System backup completed', timestamp: new Date(), detail: <pre>Details...</pre> },
  ]}
  hasMore
  onLoadMore={() => fetchMore()}
  compact
/>
```

## Exported Utilities
    groupItemsByTime(items: ActivityItem[], labels?: GroupLabels, options?: { timeZone?: string }) — pure function that buckets items into time groups; returns { label: string, items: ActivityItem[] }[]

## Accessibility
- Entries are plain text in reading order, with no list role. Each time is a `<time>` element.
- An item with `detail` turns its `action` into a button, announced as expanded or collapsed. Enter and Space toggle it. Other items take no focus.
- `color` shows on the dot and is not announced. Say the outcome in `action`: "build failed".
- "Show all" goes away once pressed, so keyboard focus drops back to the page body.
- The `loading` placeholders are hidden from screen readers. Announce loading yourself if people are waiting for it.

## Do and don't
- **Do** write `action` so it follows the name: "merged the branch into main".
- **Do** set `maxInitialItems` when the feed sits next to other content.
- **Don't** put a link in the `action` of an item that has `detail`, because the action is already a button. Put the link in `detail`.
- **Don't** use it for records people sort or compare. Use DataTable.

## Composability
- **Built from ui primitives:** Avatar (actor), Button (Load more), Skeleton (loading). Override via `renderItem` to use your own primitives per row.
- **renderItem** is the composition hook — return your own JSX or `undefined` to fall back to default ActivityEntry. Timeline dot + layout wrapper stay consistent.
- **groupBy="time"** wraps items in Today/Yesterday/This Week/Older buckets; `groupItemsByTime()` export reusable for custom renderers.
- **Pagination is consumer-driven** — `hasMore` + `onLoadMore` for server-side, or `maxInitialItems` + "Show all" button for client-side truncation.

## Gotchas
- `items` is required — passing an empty array renders the `emptyState` content
- On a server-rendered page, set `timeZone`. A server on UTC and a reader in India can print different days for the same moment, and React then reports a hydration error (418)
- `color` on each item controls the timeline dot color
- `actor.image` is optional — falls back to initials from `actor.name`
- `maxInitialItems` truncates with a "Show all (N)" button; there is no "show less"
- `maxInitialItems` applies to the flat list BEFORE grouping — items are sliced first, then grouped
- Empty time groups are automatically skipped
- `renderItem` receives the item and index; return `undefined` to use the default ActivityEntry rendering
- Custom `renderItem` content is wrapped in the same dot + layout container as default entries for consistent vertical rhythm

## Changes
### v0.29.0
- **Added** `renderItem` prop — custom render function per item; return ReactNode for custom rendering, return `undefined` to fall back to default ActivityEntry
- **Added** Internal `CustomEntry` wrapper that keeps dot + layout consistent with default entries

### v0.20.0
- **Added** `groupBy="time"` prop — groups items into Today, Yesterday, This Week, Older with section headers
- **Added** `groupLabels` prop for custom group label text
- **Added** `groupItemsByTime()` exported pure utility function

### v0.18.0
- **Fixed** `bg-accent-9` changed to `bg-info-9` (info color, not accent)

### v0.16.0
- **Added** Initial release — vertical timeline with colored dots, actor avatars, expandable detail, compact mode, load more, maxInitialItems truncation
