---
'@devalok/shilp-sutra': patch
---

Recipes: the font families match `semantic.css`

`customize-brand.md` said the display font was Ranade and the mono font was
JetBrains Mono. The tokens say otherwise: `--font-display` is Manrope (falling
back to Inter), Ranade is `--font-accent`, and `--font-mono` is a system stack
(`"SF Mono", "Fira Code", monospace`) with no bundled file. The recipe now
lists all five font variables (`--font-sans`, `--font-body`, `--font-display`,
`--font-accent`, `--font-mono`) with their real values.
`install-next-app-router.md` had the same Ranade-for-headings claim in its
Geist note and its "verify it worked" checklist. No code changes.
