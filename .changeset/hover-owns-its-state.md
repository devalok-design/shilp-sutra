---
'@devalok/shilp-sutra': patch
'@devalok/eslint-plugin-shilp-sutra': minor
---

Teach the hover lint rule to read lookup tables, and fix NotificationCenter's unread hover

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
other than the flag. NotificationCenter used both, so the rule does not report
the fault below; its tests do.

## The NotificationCenter fix

**NotificationCenter's `tint` and `strong` still greyed out unread rows on
hover.** The previous release fixed only `recede`: the shared
`hover:bg-surface-panel-hover` was gated with `unreadStyle !== 'recede'`, so for
the other two styles it still applied over `bg-accent-4` / `bg-accent-5` and
still won on specificity. The comment above it described the fault it was
shipping.

Every entry in both style maps now carries its own hover and the row paints no
shared one:

| `unreadStyle` | unread | read |
|---|---|---|
| `recede` | `bg-surface-base hover:bg-accent-3` | `bg-neutral-2 hover:bg-surface-panel-active` |
| `tint` | `bg-accent-4 hover:bg-accent-5` | `hover:bg-surface-panel-hover` |
| `strong` | `bg-accent-5 hover:bg-accent-6` | `hover:bg-surface-panel-hover` |
| `none` | `hover:bg-surface-panel-hover` | `hover:bg-surface-panel-hover` |

Keeping each hover in the same string as its wash makes the pair impossible to
separate later, which is what went wrong twice. Unread hover stays above a
hovered read row in both themes for every style.

Body, time and project text on an unread row is darker in those two styles:
`text-surface-fg-muted` for `tint`, `text-surface-fg` for `strong`. The lighter
grey was already under 4.5:1 on both washes, and the deeper hover would have
taken it to 2.4:1. The lowest reading is now 4.76:1.

The tests cover all four styles. The `tint` and `strong` ones fail against the
previous code.

## Also

**Four of seventeen rule doc pages were publishing a private helper's
implementation note as their "Why".** `generate-rule-docs.mjs` took the *last*
JSDoc before `createRule(` rather than the file's leading comment, so it lifted
whichever helper happened to sit closest to the export.
`prefer-per-component-import` documented its rationale as
"Symbol → per-component subpath" — a map's type annotation. Now takes the first
block, as the generator's own header always said it did.
