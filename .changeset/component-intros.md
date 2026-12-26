---
"@devalok/shilp-sutra": patch
---

Docs: every component doc now opens with a sentence that says what the component is for. The same sentence is the component's `description` in `mcp-manifest.json`. The component index in `llms.txt` now lists names and paths only, plus deprecation notes, to stay within its size limit. Removed the doc for `Chip`, which was deleted in an earlier release (use `Badge`), and corrected the import path for `StatFlash`, which is exported from `@devalok/shilp-sutra/ui`.
