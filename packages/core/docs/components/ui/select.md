# Select

- Import: @devalok/shilp-sutra/ui/select
- Server-safe: No
- Category: ui

A dropdown for choosing one value from a short list, with sizes, variants and validation states.

## Props
### SelectTrigger
    variant: "default" | "outline" | "ghost" | "chip" | "chip-soft"
    state: "default" | "error" | "warning" | "success" (validation; sets aria-invalid when error. Inherited from FormField when omitted)
    size: "xs" | "sm" | "md" | "lg"

`variant="chip"` is an inline property chip with no fill, and grey on hover. `variant="chip-soft"` is the same chip filled with the soft step of `data-palette` (accent by default).

## Compound Components
    Select (root — value, onValueChange, defaultValue)
      SelectTrigger (variant/state/size go HERE, not on Select root)
        SelectValue (placeholder)
      SelectContent
        SelectGroup (optional grouping)
          SelectLabel (group header)
          SelectItem (value: string, REQUIRED)
        SelectSeparator

## Defaults
    SelectTrigger variant="default", state="default", size="md"

## Example
```jsx
<Select onValueChange={setValue}>
  <SelectTrigger size="lg">
    <SelectValue placeholder="Choose..." />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="a">Option A</SelectItem>
    <SelectItem value="b">Option B</SelectItem>
  </SelectContent>
</Select>
```

### Property chip (status, priority)
```jsx
<Select value={status} onValueChange={setStatus}>
  <SelectTrigger variant="chip-soft" size="xs" data-palette="accent" aria-label="Status">
    <SelectValue />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="doing">
      <span className="inline-flex items-center gap-ds-03">
        <Dot color="accent" size="sm" /> In Progress
      </span>
    </SelectItem>
    <SelectItem value="done">
      <span className="inline-flex items-center gap-ds-03">
        <Dot color="success" size="sm" /> Done
      </span>
    </SelectItem>
  </SelectContent>
</Select>
```

## Composability
- **Radix Select** underneath — `value`/`onValueChange`/`defaultValue`/`open`/`onOpenChange` standard state.
- **Styling props live on SelectTrigger, not Select root.** The Select root owns value/state; the Trigger owns appearance (variant/state/size). Setting `<Select size="lg">` silently does nothing — TypeScript won't catch it.
- **SelectItem requires `value`** — unique within the Select. Labels are the children of SelectItem.
- **SelectGroup + SelectLabel:** Organize options into sections with a non-interactive section heading.
- **FormField integration:** Set `state="error"` on SelectTrigger for error visuals, or omit it inside a `<FormField state="error">` — SelectTrigger now inherits the field state from context (explicit `state` prop wins). Unified with Input/Textarea/Checkbox/Radio/Switch/Combobox via the shared `FieldState` type.
- **Portal + z-popover (1400):** content portals to body, stacks above Dialog/Sheet/other overlays.
- **Property chips (`variant="chip"` / `"chip-soft"`):** for one-of-N task properties shown inline (status, priority). The trigger sizes to its value (`w-fit`, also inside a grid or a column), is pill-shaped with 8px inline padding, and presses in to 97% (off under reduced motion). `chip-soft` takes its fill and text colour from `data-palette` on the trigger or any ancestor (`accent`, `warning`, `error`, `neutral`, or any registered palette); switch the palette with the value (e.g. `data-palette={priority === 'HIGH' ? 'warning' : 'neutral'}`). `chip` keeps the value on no fill, so the dot or icon inside the item carries the colour. Keyboard and screen-reader behaviour is the normal Select: it opens on the current value, arrow keys move, typing a letter jumps to the matching option. Give each chip an `aria-label` ("Status"), since the visible value alone does not say what it sets.
- **Select vs Combobox vs Autocomplete:** Select = short fixed list, click-to-open, type a letter to jump (no search box). Combobox = searchable, forced selection. Autocomplete = searchable, free text. Pick by list size and search need.

## Gotchas
- Size goes on SelectTrigger, NOT on Select root
- `chip-soft` without any `data-palette` (on the trigger or an ancestor) falls back to accent
- `<Select size="lg">` is silently ignored (no TypeScript error)

## Changes
### Unreleased
- **Added** SelectTrigger `variant="chip"` (plain) and `variant="chip-soft"` (filled from `data-palette`) for inline property chips. Chips use an `xs` chevron.

### v0.49.0
- **BREAKING** Renamed the SelectTrigger `color` prop → `state` (unified field-state API across all form controls; type `FieldState = "default" | "error" | "warning" | "success"`). Migrate `<SelectTrigger color="error">` → `<SelectTrigger state="error">`.
- **Added** SelectTrigger now inherits validation state from `FormField` context (was manual-only before).

### v0.31.0
- **Added** `variant` prop on SelectTrigger: `default | outline | ghost`
- **Added** `color` prop on SelectTrigger: `default | error | success | warning`. Sets `aria-invalid` when error.

### v0.15.0
- **Changed** `lg` size font changed from `text-ds-lg` (18px) to `text-ds-md` (14px) — all input sizes now use 14px for consistency

### v0.14.0
- **Changed** z-index promoted from `z-dropdown` (1000) to `z-popover` (1400) — fixes content rendering behind Sheet/Dialog overlays

### v0.1.0
- **Added** Initial release
