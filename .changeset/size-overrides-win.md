---
"@devalok/shilp-sutra": patch
---

A size you pass in `className` now replaces a component's own size every time. The class merge did not know the `ds-xs` to `ds-xl`, `ico-*`, `page-*` and gap sizes, so both classes stayed and stylesheet order picked one. On screen: the Previous and Next arrows in `Pagination` show again, avatars in `ActivityFeed` are 20px instead of 40px, and an `Avatar` with a class such as `h-6 w-6` or `h-20 w-20` gets that size instead of its default 40px. Check screens where you set an avatar or button size this way.
