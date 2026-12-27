# EmojiPicker

- Import: @devalok/shilp-sutra/composed/emoji-picker
- Server-safe: No
- Category: composed

A searchable emoji grid, on its own or in a popover, with an optional self-hosted emoji dataset.

## Exports
EmojiPicker, EmojiPickerPopover

## Props

### EmojiPicker
    onSelect: (emoji: EmojiData) => void
    emojibaseUrl: string (base URL for the emoji dataset; default = frimousse's jsdelivr CDN)
    className: string

### EmojiPickerPopover (extends EmojiPicker props)
    children: ReactNode (trigger element)
    align: "start" | "center" | "end"

### EmojiData
    id: string
    native: string (the emoji character)
    shortcodes: string

## Defaults
    align="start"

## Example
```jsx
<EmojiPickerPopover onSelect={(emoji) => insertEmoji(emoji.native)}>
  <Button variant="ghost" size="icon-sm" aria-label="Add an emoji">😀</Button>
</EmojiPickerPopover>

<EmojiPicker onSelect={handleEmoji} />
```

## Accessibility
- `EmojiPickerPopover` opens with focus in the search field. Escape or picking an emoji closes it, and focus goes back to the trigger. On a phone it is a bottom sheet, and focus is lost when it closes.
- Arrow keys move through the grid while focus stays in the search field. Enter picks the highlighted emoji. Tab also moves focus to the grid, named "Emoji", where the same keys work.
- The highlighted emoji's name shows in the footer and is announced as you move.
- The search field is named by its placeholder. The popover has no name of its own, and on phones it opens as a bottom sheet titled "Options".
- The skin tone button is the next Tab stop after the grid. Each press moves to the next tone. The button's name gives the tone that a press will pick, not the current one.

## Do and don't
- **Do** give an icon-only trigger an `aria-label` that says what it does, such as "Add a reaction".
- **Do** show the picked emoji on the page, so people can see their choice took effect.
- **Don't** use it for a few fixed reactions. Show those as a row of Buttons.
- **Don't** let an emoji carry meaning alone. Put text next to it.

## Composability
- **Two exports:** `EmojiPicker` (inline grid, no trigger) and `EmojiPickerPopover` (trigger + popover wrapper). Use EmojiPickerPopover 95% of the time — trigger-on-click is the standard UX.
- **Built on frimousse**, bundled and lazy-loaded (own `emoji` chunk, incl. the dataset). Needs no consumer peer install and no React-19 peer workaround. Don't pre-import unless you need it eagerly.
- **Native emoji only.** Each platform renders its own glyphs. Theme follows the surrounding `.dark` class via DS tokens automatically — no theme prop.
- **Built-in footer:** a live preview of the hovered/active emoji (frimousse `ActiveEmoji`) plus a skin-tone selector (`SkinToneSelector`) — no props needed.
- **Dataset source / CSP:** frimousse fetches the emoji dataset from jsdelivr at runtime. To remove the CDN dependency (strict CSP, offline, air-gapped), copy `node_modules/emojibase-data` into your app's `public/emojibase` and pass `emojibaseUrl="/emojibase"`.
- **Trigger composition:** EmojiPickerPopover's `children` is the trigger — wrap any Button/IconButton. Typical pairing is an icon-only IconButton with a 😀 label.
- **TipTap integration:** Use `createEmojiSuggestion()` (from `./extensions/emoji-suggestion`) to open a `:shortcode:` suggestion list. Works with RichChatInput and RichTextEditor.

## Gotchas
- Client-only (fetches its emoji dataset on first open) — not server-safe.
- EmojiPickerPopover auto-closes after selection.
- The `set` / `theme` / `previewPosition` / `skinTonePosition` props are deprecated no-ops kept for source compatibility; the picker is native-only.

## Changes

### v-next
- **Breaking** picker migrated from `@emoji-mart/react` to `frimousse` — native emoji only. Art-style sets (apple/google/twitter/facebook) removed; `set`/`theme`/`previewPosition`/`skinTonePosition` are now no-ops.
- **Breaking** `emojiDataLoaders` export removed; `EmojiNodeAttrs` narrowed to `{ id, native }`; `createEmojiSuggestion()` takes no argument; `EmojiSuggestionItem` no longer has `x`/`y`.
- **Changed** frimousse + `@emoji-mart/data` are now bundled (lazy `emoji` chunk) — the emoji feature needs zero consumer peer installs.
- **Added** built-in footer: active-emoji preview + skin-tone selector. New `emojibaseUrl` prop to self-host the dataset (remove the runtime CDN dependency).

### v0.33.0
- **Added** `EmojiNode` TipTap extension and `createEmojiSuggestion()` factory.
- **Breaking** `EmojiSuggestion` named export removed — use `createEmojiSuggestion()` factory.
