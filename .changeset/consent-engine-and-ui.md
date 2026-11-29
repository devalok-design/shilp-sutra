---
'@devalok/shilp-sutra': minor
---

Add cookie consent: a headless engine plus a banner and preferences dialog

New subpath `@devalok/shilp-sutra/composed/consent` (React) and
`@devalok/shilp-sutra/composed/consent/engine` (framework-free, server-safe).
A port of devalok.in's consent gate so every site built on Shilp Sutra gets the
hard parts right once.

- **Nothing non-essential loads before consent.** Built-in loaders for Google
  Tag Manager (`gtmLoader`), gtag.js / GA4 (`gtagLoader`) and PostHog
  (`posthogLoader`) run only after the visitor allows their category. GTM
  waits for both categories unless `containerGatesTags` says every tag in the
  container carries a consent requirement.
- **Google Consent Mode v2** defaults to denied before any loader:
  `analytics_storage` follows Analytics; `ad_storage`, `ad_user_data` and
  `ad_personalization` follow Marketing.
- **Same cookie as devalok.in**, so the sites read each other:
  `dv_consent=<version>.a<0|1>.m<0|1>.<unix seconds>`, 180 days, `Path=/`,
  `SameSite=Lax`, `Secure` on https, and `Domain=.devalok.in` on any
  `*.devalok.in` host (host-only elsewhere). Raising `version` asks everyone
  again; a malformed or old-version cookie counts as no choice.
- **Withdrawal** deletes that category's cookies (host and parent domains) and
  localStorage / sessionStorage keys, stops the vendor (PostHog: stop recording,
  opt out), and reloads.
- **UI** reuses Banner, Dialog, Switch, Button, Badge and Link. Default strings
  are devalok.in's wording verbatim; per-category vendor lines are a
  `categoryCopy` prop (`DEVALOK_IN_CATEGORY_COPY` ships devalok.in's own).
  Reopen preferences with `openConsentPreferences()`, `useConsentPreferences()`
  or any `[data-consent-open]` element.
- **SSR-safe**: no browser API at import or during a server render; the banner
  never appears in server HTML.

Additive only — no existing export changes.
