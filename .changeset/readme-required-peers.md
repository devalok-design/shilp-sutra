---
'@devalok/shilp-sutra': patch
---

README: `@tabler/icons-react` is listed as a required peer

The package README listed `@tabler/icons-react` under optional peers, but
`package.json` declares it required (it is not in `peerDependenciesMeta`) and
most components import it for their own icons, `Button` included. It now sits
in the Required table next to `react`, `react-dom`, `tailwindcss` and
`framer-motion`. No code changes.
