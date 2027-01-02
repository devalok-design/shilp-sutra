# Pagination

- Import: @devalok/shilp-sutra/ui/pagination
- Server-safe: No
- Category: ui

Previous, next and numbered page links for long lists, with an ellipsis when there are too many pages to show.

## Props
### PaginationNav
    totalPages: number (REQUIRED)
    currentPage: number (REQUIRED)
    onPageChange: (page: number) => void (REQUIRED)
    siblingCount: number (default: 1)

### PaginationLink
    isActive: boolean (default: false)
    asChild: boolean (default: false)
    disabled: boolean (default: false)
    onClick: (event: MouseEvent) => void

### PaginationPrevious / PaginationNext
    disabled: boolean (default: false)
    onClick: (event: MouseEvent) => void

Pages count from 1. PaginationPrevious and PaginationNext always show their own icon and the word Previous or Next.

## Compound Components
    PaginationRoot (nav)
      PaginationContent (ul)
        PaginationItem (li)
          PaginationLink (isActive: boolean, asChild: boolean)
          PaginationPrevious (asChild: boolean)
          PaginationNext (asChild: boolean)
          PaginationEllipsis
    PaginationNav (convenience wrapper)

## Utility
    generatePagination(current: number, total: number, siblingCount: number) => (number | 'ellipsis')[]

## Example
```jsx
<PaginationRoot>
  <PaginationContent>
    <PaginationItem><PaginationPrevious onClick={() => setPage(p - 1)} /></PaginationItem>
    {generatePagination(page, totalPages, 1).map((item, i) =>
      item === 'ellipsis'
        ? <PaginationItem key={i}><PaginationEllipsis /></PaginationItem>
        : <PaginationItem key={i}>
            <PaginationLink isActive={item === page} onClick={() => setPage(item)}>
              {item}
            </PaginationLink>
          </PaginationItem>
    )}
    <PaginationItem><PaginationNext onClick={() => setPage(p + 1)} /></PaginationItem>
  </PaginationContent>
</PaginationRoot>
```

## Accessibility
- Renders a `<nav>` named "pagination". The current page has `aria-current="page"`.
- The arrows are announced as "Go to previous page" and "Go to next page".
- Each page is a button in the Tab order, and Enter opens it.
- Page numbers are announced as a number alone. The ellipsis is hidden from screen readers.
- After a page change, move focus to the top of the new results. The component does not do it.

## Do and don't
- **Do** use it when people need to come back to a certain page.
- **Do** show how many results there are.
- **Don't** show it when there is only one page.
- **Don't** use it for a feed people skim. Use a "Load more" button.

## Composability
- **Two APIs in one component:**
  - Low-level compound (PaginationRoot + Content + Item + Link + Previous/Next/Ellipsis) — full control over rendering
  - High-level `PaginationNav` — pass `totalPages` + `currentPage` + `onPageChange` and it renders the whole thing using `generatePagination`
- **Use PaginationNav for 95% of cases.** Reach for the compound API when you need custom page-button rendering (e.g. pagination with input "jump to page" or custom ellipsis handling).
- **generatePagination** utility — pass `current`, `total`, `siblingCount` to get the `[1, ..., 5, 6, 7, ..., 20]` structure. Use it standalone if rendering pagination elsewhere (e.g. in a DataTable's footer).
- **Router integration:** PaginationLink, PaginationPrevious and PaginationNext accept `asChild`. Put your router's link inside for pages with their own URL: `<PaginationNext asChild><Link href="?page=3">Next</Link></PaginationNext>`. The arrow is added for you.
- **DataTable already has built-in pagination** — don't add Pagination separately; use DataTable's `pagination` prop.

## Gotchas
- Root component is PaginationRoot (NOT Pagination)
- With `asChild`, PaginationPrevious and PaginationNext show the text of your link and are announced by it, so you can translate it. A link without text keeps "Go to previous page" or "Go to next page".
- PaginationNav is the convenience wrapper — prefer it unless you need custom rendering

## Changes
### v0.1.1
- **Fixed** Pagination link padding uses `ds-*` tokens instead of Tailwind arbitrary values

### v0.1.0
- **Added** Initial release
- **Added** PaginationNav compound wrapper with `generatePagination` helper
