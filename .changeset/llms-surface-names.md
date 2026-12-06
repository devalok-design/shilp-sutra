---
'@devalok/shilp-sutra': patch
---

llms.txt and the bundled skill name the semantic surface tokens

The `llms.txt` hard rule told agents to put cards on `bg-surface-2` and pages
on `bg-surface-1`. Those numeric names are deprecated, and the pre-publish
audit rejects them in component source. The rule now says `bg-surface-panel`
for cards, `bg-surface-base` for the page and `bg-surface-overlay` for
overlays. The skill's "Adding a component" step had the same `bg-surface-2`,
plus `text-foreground` and `border-border-default`, which are not tokens. It
now uses `text-surface-fg`, `bg-surface-panel` and `border-surface-border`.
No code changes.
