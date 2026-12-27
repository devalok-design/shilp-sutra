# InlineEdit

- Import: @devalok/shilp-sutra/composed/inline-edit
- Server-safe: No
- Category: composed

Text you click to edit in place. Enter saves the change and Escape brings the old text back.

## Props
    value: string (current text value)
    onSave: (newValue: string) => void | Promise<void> (called on commit; async shows spinner)
    placeholder: string (shown when value is empty)
    textClassName: string (CSS class for the editable text, e.g. "text-ds-lg font-semibold")
    readOnly: boolean
    maxLength: number
    saving: boolean (external saving state — shows spinner, disables editing)

## Defaults
    placeholder="Click to edit", readOnly={false}, saving={false}

## Example
```jsx
<InlineEdit
  value={title}
  onSave={(v) => updateTitle(v)}
  textClassName="text-ds-lg font-semibold"
/>
```

## Accessibility
- It is a text field that looks like text. Tab reaches it, and its content is selected when it gets focus.
- Enter saves. Moving away with Tab or a click also saves. Escape puts the old text back.
- Escape also removes focus from the field. The next Tab returns to it.
- Without `aria-label` or `aria-labelledby`, it is announced as "Click to edit", which doesn't say what is being edited. Pass one, such as "Project name".
- Saving is shown by a spinner. If a save fails, the old text comes back with no announcement, so say so with a toast.

## Do and don't
- **Do** use it for one short value people change now and then, such as a title.
- **Do** offer Undo for a value that matters, because clicking away saves.
- **Don't** use it for a value people must fill in. Use FormField and Input.
- **Don't** use it for more than one line. Use Textarea.

## Composability
- **contentEditable-based** — the text IS the editor (Notion / Linear / Figma layer-name pattern). No separate input field appears.
- **Keyboard contract:** Click to focus (auto-selects text, like Finder rename). Type to edit. Enter saves, Escape reverts. Paste strips rich content.
- **Async save:** `onSave` can return a Promise — InlineEdit shows a spinner and disables editing while pending. On rejection, text reverts to the original value automatically.
- **Accessibility:** Accepts `aria-label` and `aria-labelledby` (forwarded to the role="textbox" span) — required when the text isn't self-descriptive. Falls back to `placeholder` as label when neither is provided.
- **Not inside FormField** — InlineEdit is for in-place editing of existing content (task title, project name); use regular FormField + Input for traditional forms.
- **textClassName for typography control:** Pass `"text-ds-lg font-semibold"` to make it look like a heading without changing the underlying element.

## Gotchas
- Uses contentEditable — the text IS the editor. No input field appears.
- Click to focus → cursor appears in text. Type to edit. Enter saves. Escape reverts.
- Text is auto-selected on focus (like renaming a file in Finder)
- Paste is restricted to plain text (no rich content)
- The value is trimmed before calling `onSave`; if unchanged, `onSave` is not called
- If `onSave` returns a Promise, a spinner is shown and editing is disabled until it resolves
- On Promise rejection, the text reverts to the original value
