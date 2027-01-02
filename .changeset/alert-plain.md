---
"@devalok/shilp-sutra": minor
---

**Alert reads as part of the page.** The default look has no fill, no border and no padding: a filled icon in the message's colour, the title in bold and the text after it, all at one size. `variant="outline"` and `variant="solid"` are still boxes, with the same filled icon and text layout: the icon is closer to the text, the title has no gap under it, the dismiss button is at the top, and a `lg` title is body text instead of a heading.

- A title that ends as a sentence ("4 days, and you have 2 left.") is followed by the text on the same line. A title that is a label ("Caution") gets its own line.
- Without a title, the text has full contrast.
- A long word or file name breaks instead of running out of its container.
- `size="sm"` text is 12px (was 10px), and `size="lg"` text is 16px (was 14px).

No prop changed. If you placed an Alert by its box, check the space around it: the default look has none of its own. If you gave the default look a background through `className`, add padding and a radius too, or use a `variant` with a box. The icon now sits inside a span, so `[&>svg]` no longer reaches it.
