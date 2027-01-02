---
"@devalok/shilp-sutra": patch
---

Better for screen readers and the keyboard:

- `RichTextEditor`: the text field has a name. It comes from `aria-label`, from the label of the `FormField` around it, or from the placeholder. It also takes the help text, error and required state of the `FormField`. An `aria-label` you pass now goes on the text field instead of the box around it. Read-only text and `RichTextViewer` are no longer announced as a field.
- `RichTextEditor`: changing `editable` after the first render works. Before, the toolbar went away but the text could still be edited.
- `RadarChart` with `onAxisClick`: Enter and Space on an axis label work, and screen readers can reach the labels.
- `MarkdownViewer`: the Tab key no longer stops on the invisible link beside each heading.
- `FileUpload`: the progress bar has a name.
