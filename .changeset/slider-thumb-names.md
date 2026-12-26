---
"@devalok/shilp-sutra": minor
---

Slider: the two handles of a range slider have names again, and a new optional `thumbLabels` prop names each handle.

Before, `<Slider defaultValue={[20, 80]} />` gave both handles no accessible name, so a screen reader said only "slider, 20" and "slider, 80". The slider passed `aria-label={undefined}` to each handle, which overwrote the built-in "Minimum" / "Maximum" label. Now the handles read "Minimum" and "Maximum" by default, `thumbLabels={['Lowest price', 'Highest price']}` sets your own names, and inside a labelled `FormField` a range handle is named by the field label plus its default ("Price Minimum").
