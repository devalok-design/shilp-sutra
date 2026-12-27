# PageSkeletons

- Import: @devalok/shilp-sutra/composed/page-skeletons
- Server-safe: Yes
- Category: composed

Full-page loading placeholders for a dashboard, a project list and a task detail page.

Exports: DashboardSkeleton, ProjectListSkeleton, TaskDetailSkeleton

## Props
    label?: string (the name read by screen readers)
    className?: string (plus all standard HTML div attributes via React.ComponentPropsWithoutRef<'div'>)

## Defaults
    label="Loading"

## Example
```jsx
<DashboardSkeleton />
<ProjectListSkeleton />
<TaskDetailSkeleton />
```

## Accessibility
- The whole page skeleton has the `status` role, `aria-busy="true"` and the name "Loading". The grey shapes are hidden from screen readers.
- Pass `label` to name the page, such as `label="Loading dashboard"`.
- It contains no headings and nothing to focus. The arrival of the real page isn't announced, so move focus to its heading if the user navigated there.
- The pulse stops when reduced motion is on.

## Do and don't
- **Do** use the one closest to the shape of the page that is loading.
- **Do** swap the whole skeleton for the page in one go.
- **Don't** use it when one part of a page reloads. Use CardSkeleton, TableSkeleton or ListSkeleton.
- **Don't** use it for a page with a different layout. Build one from Skeleton.

## Composability
- **Full-page skeleton layouts** for route-level loading states. Each mimics a common page shape (dashboard tiles, project list with filters, task detail with sidebar).
- **Server-safe** — use in Next.js app router `loading.tsx` files for instant route-transition feedback while data streams.
- **Assembled from `ui/Skeleton`** — these compose the base `Skeleton` primitive directly into page-shaped layouts (they do NOT wrap the `LoadingSkeleton` regional exports). Each root is a `role="status"` / `aria-busy` region with an sr-only label.
- **When to use which skeleton tier:**
  - `<Skeleton>` (ui) — single shape for a single element
  - `<CardSkeleton>` / `<TableSkeleton>` (LoadingSkeleton) — individual region shape
  - `<DashboardSkeleton>` / etc. (PageSkeletons) — full page placeholder
- **Fixed layout structure** — the className prop adjusts the outer container, but internal layout isn't customizable. For custom page skeletons, compose `ui/Skeleton` (or the `LoadingSkeleton` regional exports) yourself.

## Gotchas
- Server-safe: can be imported directly in Next.js Server Components
- These are full-page skeleton layouts — for smaller skeleton sections, use LoadingSkeleton components
- Accept `className` and standard div attributes but render fixed layout structures

## Changes
### v0.2.0
- **Added** Identified as server-safe component

### v0.1.0
- **Added** Initial release
