---
'@devalok/shilp-sutra': patch
'@devalok/eslint-plugin-shilp-sutra': minor
---

Teach the hover lint rule to read lookup tables, and stop NotificationCenter colouring whole rows

`no-ungated-hover-over-selection` only ever compared **string literals**. Any
conditional background resolving through a lookup table was invisible to it —
and `Record<Variant, string>` style tables are how dozens of components in this
library spell their variants.

**Three gaps are closed:**

1. **Lookup tables now resolve.** `MAP[key]` is checked against *every* string
   value in `MAP`, when `MAP` is a module-scoped object of string literals.
   `MAP.key` resolves to that one entry, `a ? b : c` to both branches, and
   `as Record<…>` / `satisfies` wrappers are seen through. A table whose entries
   disagree about carrying a hover is exactly the shape that ships the bug on
   some values and not others, so each value is judged on its own.

   Deliberately shallow — no cross-file resolution, no spreads, no computed
   keys. A table it cannot read resolves to nothing and the rule stays quiet,
   which is the right failure direction for a lint rule.

2. **Negations unwrap.** `!isRead && '…'` is the same shape as `isUnread && '…'`,
   and the negated form is how half this codebase spells the interesting state.

3. **`read` and `unread` joined the state vocabulary.** Semantically neither is
   "selection", but both mark a row out and both lose to a shared hover in
   exactly the same way. `readOnly`, `readonly` and `disabled` are explicitly
   disqualified — a read-only field is disabled-ish, and a shared hover over it
   is intended.

The reported message no longer suggests `!!isRead`; it flips an existing
negation instead of stacking a second one.

**Known limit:** the rule judges `flag && '…'` arguments against a hover with no
condition on it. It does not judge a ternary on the flag itself
(`isRead ? READ[style] : UNREAD[style]`), or a hover that is gated on something
other than the flag. NotificationCenter used both, so its own tests cover it.

## NotificationCenter no longer colours whole rows

A state is now a small mark, never a coloured row. The tier dot and the bold
title say "unread", in every `unreadStyle`.

- `recede` (default): an unread row turned pink under the pointer. It now takes
  the same neutral grey as every other row. Read rows keep their light grey.
- `tint` and `strong` no longer fill unread rows with an accent wash, and draw
  the same as `none`. The names stay, so existing code keeps working.

## Also

**Four of seventeen rule doc pages were publishing a private helper's
implementation note as their "Why".** `generate-rule-docs.mjs` took the *last*
JSDoc before `createRule(` rather than the file's leading comment, so it lifted
whichever helper happened to sit closest to the export.
`prefer-per-component-import` documented its rationale as
"Symbol → per-component subpath" — a map's type annotation. Now takes the first
block, as the generator's own header always said it did.
