# PageHeader

- Import: @devalok/shilp-sutra/composed/page-header
- Server-safe: Yes
- Category: composed

The top of a page: title, subtitle, breadcrumbs and actions. It works in React Server Components.

## Props
    title: string (falls back to last breadcrumb label if omitted)
    subtitle: string
    note: ReactNode (what is always true about the page; never cut; sits in a paragraph: words, <strong> or a Link, not blocks)
    actions: ReactNode (action buttons)
    breadcrumbs: Breadcrumb[] — { label: string, href?: string }
    titleClassName: string

## Defaults
    None

## Example
```jsx
<PageHeader
  title="Project Settings"
  subtitle="Configure your project preferences"
  breadcrumbs={[
    { label: 'Home', href: '/' },
    { label: 'Projects', href: '/projects' },
    { label: 'Settings' },
  ]}
  actions={<Button>Save</Button>}
/>
```

With something people must know on this page:
```jsx
<PageHeader
  title="Studio facts"
  note={<><strong>Rows marked personal hold a real person’s details.</strong> Do not clear the mark to make a row easier to share.</>}
/>
```

## Accessibility
- The title is the page's `h1`. The level can't be changed.
- Breadcrumbs sit in a navigation landmark named "breadcrumb". The last item is marked as the current page and isn't a link.
- Tab goes through the breadcrumb links first, then the actions.
- A long subtitle is cut to two lines and a breadcrumb label to about 20 characters. Screen readers still get the full text.

## Do and don't
- **Do** use it once per page, so there is one `h1`.
- **Do** keep the subtitle to one short sentence.
- **Do** use `note` for what is always true about the page. **Don't** use a warning Alert for it: a warning that never goes away is soon not read.
- **Don't** use it for a section inside a page. Use Text with `as="h2"`.
- **Don't** put tabs in `actions`. Place Tabs below the header.

## Composability
- **Server-safe page-top header** with title + subtitle + breadcrumbs + actions slot. Renders Breadcrumb internally from the `breadcrumbs` array.
- **Auto-derived title:** If `title` is omitted, the last breadcrumb's `label` becomes the h1. Saves duplication when the page title matches the breadcrumb leaf.
- **Breadcrumb contract:** Last item should NOT have an `href` (it's the current page — renders as BreadcrumbPage, not a link). Items with `href` render as BreadcrumbLink and use your router's link from LinkProvider. Without LinkProvider they are plain `<a>` tags.
- **actions slot:** Typically one to three buttons (Save, Cancel, More). The slot wraps onto its own line under the title on narrow viewports instead of forcing horizontal overflow, so multiple/wide buttons are mobile-safe. For larger action groups, use ButtonGroup or a toolbar.
- **Not for tabs / sub-navigation** — pair with Tabs rendered below PageHeader for that.

## Gotchas
- Server-safe: can be imported directly in Next.js Server Components
- If `title` is omitted, the last breadcrumb's `label` is used as the page title
- The last breadcrumb should not have an `href` (it represents the current page)

## Changes
### Unreleased
- **Added** `note`, plain words under the title and buttons that are never cut

### v0.2.0
- **Added** Identified as server-safe component

### v0.1.0
- **Added** Initial release
