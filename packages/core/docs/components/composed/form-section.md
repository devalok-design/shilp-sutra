# FormSection

- Import: @devalok/shilp-sutra/composed/form-section
- Server-safe: No
- Category: composed

Groups related form fields under a title and description, and can collapse the group.

## Props
    title: string
    description: string (subtitle text below the title)
    collapsible: boolean (wraps content in a Collapsible)
    defaultOpen: boolean (initial open state when collapsible)
    children: ReactNode (form fields)

## Defaults
    collapsible={false}, defaultOpen={true}

## Example
```jsx
<FormSection title="General" description="Basic project settings">
  <FormField .../>
  <FormField .../>
</FormSection>

<FormSection title="Advanced" collapsible defaultOpen={false}>
  <FormField .../>
</FormSection>
```

## Accessibility
- `title` and `description` are plain text. They are not a heading, and they do not name the group of fields.
- To have the group announced on a section that doesn't collapse, pass `role="group"` and an `aria-label` that matches the title.
- With `collapsible`, the header is a button announced as expanded or collapsed, and the description is read as part of its name. Enter and Space toggle it.
- Closed fields are taken off the page. They are not in the Tab order, are not submitted, and lose what was typed unless you keep the values in state.

## Do and don't
- **Do** name what the fields are about: "Billing address", not "Section 2".
- **Do** keep field values in state, or in your form library, when the section can collapse.
- **Don't** hide required fields or errors in a closed section. Leave it open.
- **Don't** use it for steps that must happen in order. Use Stepper.

## Composability
- **Visual grouping of related FormFields.** Wraps its children with a title + description + horizontal rule separator. No state, no context.
- **collapsible mode** wraps content in a Collapsible — useful for "Advanced settings" or optional form sections. `defaultOpen={false}` for initially-closed.
- **Pairs with FormField:** Each form control inside should be a FormField for consistent label + helper text + validation. FormSection doesn't auto-wrap; you still structure each field yourself.
- **Not a page-level header** — for a full form's main heading use PageHeader. FormSection is mid-form, between field groups.

## Gotchas
- `defaultOpen` only applies when `collapsible={true}` — otherwise the section is always open
- Renders a horizontal rule between the header and content automatically
