# GlobalLoading

- Import: @devalok/shilp-sutra/composed/global-loading
- Server-safe: No
- Category: composed

A thin progress bar fixed to the top of the window while a page or request is loading.

## Props
    isLoading: boolean (REQUIRED)

## Defaults
    None

## Example
```jsx
<GlobalLoading isLoading={isNavigating} />
```

## Accessibility
- While loading it has the `progressbar` role, the name "Page loading" and the value text "Loading". It gives no percentage.
- It isn't a live region, so a screen reader may not mention the start or the end. After a page change, move focus to the new page's heading.
- It takes no focus and lets clicks through. When idle it is hidden from screen readers.
- With reduced motion on, the bar jumps to its width instead of sliding.

## Do and don't
- **Do** render one, near the root of the app.
- **Do** set `isLoading` to `false` when a request fails too. Until then the bar waits at 80% of the width.
- **Don't** use it for one part of a page. Use Skeleton or Spinner there.
- **Don't** use it when you know how much is done, such as an upload. Use Progress.

## Composability
- **Thin top-of-viewport progress bar** — for route-level navigation indicators (NProgress-style). Fixed at the top; z-toast layer.
- **Wire to router events:** Pair with Next.js `useRouter` + navigation events, or react-router's `useNavigation`, or a custom global loading state in Redux/Zustand. Set `isLoading={true}` during transit, `false` when landed.
- **Not for in-page loading** — use Spinner, Skeleton, or LoadingSkeleton for component-level loading states. GlobalLoading is strictly for cross-route / full-page transitions.
- **Hides itself when isLoading=false** — no need to manage visibility via classes or conditional rendering. The element stays mounted.

## Gotchas
- Fixed-position bar at top of viewport (z-toast layer)
- When `isLoading` is false the bar is invisible and `aria-hidden`, but it stays in the DOM

## Changes
### v0.18.0
- **Fixed** Track `setTimeout` with ref, add cleanup on unmount

### v0.1.0
- **Added** Initial release
