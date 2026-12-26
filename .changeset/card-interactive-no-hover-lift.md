---
'@devalok/shilp-sutra': patch
---

`Card interactive` no longer lifts on hover

An interactive Card rose 3px on hover (`whileHover={{ y: -3 }}`), which the
Devalok product-UI rules ban outright ("no movement on hover") and which
`check_slop` itself flags as `hover-lift`. The transform lived inside the
package, so consumers could not remove it.

The card now stays put on hover. What remains is what those rules ask for: the
tonal hover (`surface-panel-hover`), the press scale on tap, and the pointer
cursor. **Visual change:** every `<Card interactive>` stops moving on hover.
