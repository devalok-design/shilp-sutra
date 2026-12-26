---
'@devalok/shilp-sutra': patch
---

fix(data-table): keyboard focus stays on the expand button and the row checkbox after you toggle them

Before: focusing a row's expand button (or its selection checkbox) and pressing Enter/Space toggled the row, then focus fell to `<body>`, so a keyboard user lost their place and had to Tab from the top of the page. Measured in Chromium: `document.activeElement` after Enter on the expand button was `BODY`; now it is the same `BUTTON` (aria-expanded="true").

Cause: the built-in `_select` and `_expand` column definitions were rebuilt on every render. `flexRender` mounts a function `cell` as a React component, so a new function each render was a new component type, and React replaced the control's DOM node on every re-render. Both column definitions are now memoized. The same remount also made the `VirtualizedExpandable` Storybook interaction test click a detached button and fail in Chromatic.
