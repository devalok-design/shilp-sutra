---
"@devalok/shilp-sutra": patch
---

`PageHeader` breadcrumbs and the policy links in the consent banner and preferences dialog now use the link component from `LinkProvider`. They were plain `<a>` tags, so a click reloaded the whole page instead of navigating inside the app. The preferences dialog closes when its policy link is clicked, so it does not stay open over the policy page. Without a `LinkProvider` nothing changes. `PageHeader` still renders in Server Components.
