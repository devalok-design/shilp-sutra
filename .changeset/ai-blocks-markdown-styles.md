---
'@devalok/shilp-sutra': minor
---

AI `text` and `error` blocks now style markdown (lists, headings, code, links, tables, quotes) with the design system's own tokens instead of `prose` classes.

- **Apps without `@tailwindcss/typography`:** `prose` did nothing there, so bullets, numbers and heading weights were missing (`list-style-type: none`). They now show, and block text is `text-body-md` (14px) instead of inheriting the page size.
- **Apps with the plugin:** `prose` styles no longer apply to these two blocks. Headings are smaller, paragraph gaps go from 16px to 8px, line height from 24px to 21px, and code blocks use the light sunken panel in light mode. Error text is readable in dark mode, where it was dark on dark. Lines are still capped at 65 characters.
