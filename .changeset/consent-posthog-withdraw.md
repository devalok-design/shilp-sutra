---
'@devalok/shilp-sutra': patch
---

Consent: PostHog's keys no longer survive a withdrawal

After a visitor withdrew Analytics, PostHog's `ph_<key>_posthog` cookie and
its `__ph_opt_in_out_*` and `session_registered_properties` localStorage keys
were still there after the reload. The engine cleared storage first and only
then called the loader's `withdraw()`, and PostHog's opt-out writes those keys
back. Nothing removed them on later page loads either.

- On withdrawal the engine now runs every loaded vendor's `withdraw()` first
  and clears the withdrawn category's cookies and storage after it.
- Every page load sweeps the keys of each category that is denied or not yet
  chosen, so leftovers from a withdrawal or an older version also go.
- `posthogLoader` declares all of PostHog's keys: `ph_*` cookies on the host
  and parent domains, and localStorage / sessionStorage keys starting with
  `ph_`, `__ph_` or `session_registered_properties`.
