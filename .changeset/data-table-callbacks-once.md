---
"@devalok/shilp-sutra": patch
---

`DataTable`: `onPageChange` and `onSort` run once per click. They ran inside a React state updater, so in Strict Mode (the default in a Next.js dev build) one click called them twice and could fetch the same page twice. React also logged "Cannot update a component while rendering a different component".
