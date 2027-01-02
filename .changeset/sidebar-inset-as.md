---
'@devalok/shilp-sutra': minor
---

SidebarInset: new optional `as` prop (`'main' | 'div' | 'section'`, default `'main'`)

Apps that put their own `<main>` inside `SidebarInset` (the Karm staff shell
does) ended up with two main landmarks, one inside the other, so a
screen-reader user's landmark list showed "main" twice. Pass `as="div"` and the
page has exactly one main landmark again: measured in the test,
`getAllByRole('main')` goes from 2 to 1 and axe reports no violations.
The default stays `'main'`, so nothing changes for existing apps. The ref still
points at whichever element is rendered. `SidebarInsetProps` is exported.
