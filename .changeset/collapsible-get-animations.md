---
"@devalok/shilp-sutra": patch
---

Collapsible no longer throws `node.getAnimations is not a function` where the Web Animations API is missing (jsdom test environments, Safari before 13.1). It treats such a node as settled.
