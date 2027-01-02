# @devalok/shilp-sutra

## 0.64.0

### Minor Changes

- [#427](https://github.com/devalok-design/shilp-sutra/pull/427) [`370bb8f`](https://github.com/devalok-design/shilp-sutra/commit/370bb8fbf785c143ea003df66c34432cf7800c14) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - AI `text` and `error` blocks now style markdown (lists, headings, code, links, tables, quotes) with the design system's own tokens instead of `prose` classes.

  - **Apps without `@tailwindcss/typography`:** `prose` did nothing there, so bullets, numbers and heading weights were missing (`list-style-type: none`). They now show, and block text is `text-body-md` (14px) instead of inheriting the page size.
  - **Apps with the plugin:** `prose` styles no longer apply to these two blocks. Headings are smaller, paragraph gaps go from 16px to 8px, line height from 24px to 21px, and code blocks use the light sunken panel in light mode. Error text is readable in dark mode, where it was dark on dark. Lines are still capped at 65 characters.

- [#508](https://github.com/devalok-design/shilp-sutra/pull/508) [`cb81a5a`](https://github.com/devalok-design/shilp-sutra/commit/cb81a5aded1e1f403501dac41ffcbaddfbd2ab4b) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - `DataTable` has four new forms for a phone. `mobileView="list"` gives one row each, `"slide"` keeps the title in place while the table slides, `"choose"` shows the title with one or two columns at a time, and `"open"` opens a row in place. Sorting, filters, picking, bulk actions, editing, totals, paging and export work in each. `meta.mobile` on a column says where it goes. New `totals` adds a last row with each column's `footer`. A table that sets none of these looks as before.

  The CSV of an `expandable` table no longer has an empty `_expand` column.

- [#497](https://github.com/devalok-design/shilp-sutra/pull/497) [`512c4b5`](https://github.com/devalok-design/shilp-sutra/commit/512c4b552cafd93b0f140934311cf13095277075) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - A picked or current item is no longer filled with pink, and nothing has a line at its left edge.

  - Sidebar, MasterDetail, TreeView, vertical Tabs, Table and DataTable now mark it with heavier words. Pass a filled icon to go with them. The words take no more room than before, so picking a row moves nothing. A second line, a badge or a button in the row keeps its own weight.
  - The mark's sizes and colours are tokens: set `--selected-dot-color`, `--selected-block-color` or another `--selected-*` token in your CSS to change them.
  - New setting: `selectedMark="icon" | "block" | "dot" | "tick"` on each of these, or `data-selected-mark` on any element, such as `<html>` for a whole app. `block` is a grey block, `dot` a small accent dot at the end, and `tick` a tick at the end. The default is `icon`.
  - New: `selectedIcon` on TreeItem and on TreeView's `items`, shown while the row is selected.
  - MultiSelectPopover, MemberPicker and Combobox show a tick and heavier text. The row under the pointer or the arrow keys in Combobox and Autocomplete is grey, like in Select.
  - BottomNavbar: `indicator` is now `none` by default, so the active item has its filled icon and heavier words. `pill` and `tint` are grey.
  - An error toast and a chat SystemMessage with `variant="alert"` have a red outline in place of a red fill. The toast's `showAccent` draws nothing and is deprecated.
  - Sidebar items set `aria-current` on the current one.

- [#500](https://github.com/devalok-design/shilp-sutra/pull/500) [`23ba18d`](https://github.com/devalok-design/shilp-sutra/commit/23ba18d188173190e49a8a82e4111a13b34aadef) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - `formatRelativeTime` takes `{ timeZone }`, so a server and a browser print the same day for dates older than a week. `ActivityFeed`, `groupItemsByTime` and `NotificationCenter` take `timeZone` too, for the printed days and the Today and Yesterday groups. Without it the device's own zone is used, as before. ActivityFeed also groups correctly in the days after a clock change, where a late item could show under Yesterday a day too long.

- [#431](https://github.com/devalok-design/shilp-sutra/pull/431) [`dc027c5`](https://github.com/devalok-design/shilp-sutra/commit/dc027c53e59c11acec02f4af822c20434cac2487) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - feat(select): `SelectTrigger` gets two property-chip looks, `variant="chip"` and `variant="chip-soft"`.

  For inline one-of-N task properties (status, priority) that apps hand-build today (Karm has three picker files with three looks each). Both are pill-shaped, size to their value (`w-fit`, also inside a grid or a column), use 8px inline padding, medium weight, an `xs` chevron, and press in to 97% (off under `prefers-reduced-motion`; no movement on hover).

  - `chip-soft` (filled): soft fill and text from `data-palette` on the trigger or any ancestor (default accent). Measured text contrast 6.38:1 to 7.4:1 in light, 7.5:1 to 9.0:1 in dark across accent, info, success, warning, error and neutral.
  - `chip` (plain): value on no fill (a dot or icon in the option carries the colour), grey fill on hover.

  Keyboard and screen readers get the normal Select: opens on the current value, arrows move, typing a letter jumps. New values only; existing variants are unchanged.

- [#506](https://github.com/devalok-design/shilp-sutra/pull/506) [`b21ec15`](https://github.com/devalok-design/shilp-sutra/commit/b21ec151cfa948ec397b5b06363991e7b2189c15) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - New setting: the current or picked item can have its words and icon in the accent colour of the theme.

  - Set `data-selected-color="accent"` on any element, such as `<html>` for a whole app, or `selectedColor="accent"` on Sidebar, MasterDetail, TreeView, TabsList, Table or DataTable. BottomNavbar, Combobox, MultiSelectPopover and MemberPicker follow the attribute; the lists of the last three only when it is on `<html>` or `<body>`.
  - It works with each `selectedMark`. The default is `neutral`, which looks as before.
  - The colour is `--color-accent-11`. Set `--selected-text-color` to use another one.

- [#502](https://github.com/devalok-design/shilp-sutra/pull/502) [`6f640ec`](https://github.com/devalok-design/shilp-sutra/commit/6f640ec9ad52e1fb818593bd2d4770ed6ed2cc42) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - AlertDialog and ConfirmDialog on a phone are a panel at the bottom edge, as tall as their text, in place of a full screen. Text that is too long for the screen now scrolls; it used to be cut off. Stacked buttons fill the row, also when they are a wrapped Button. Set `responsive={false}` on AlertDialogContent to centre it instead.

- [#501](https://github.com/devalok-design/shilp-sutra/pull/501) [`219db6c`](https://github.com/devalok-design/shilp-sutra/commit/219db6cd428d64889b1a1efd056131844d64ad85) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - `TabsTrigger` takes `startIcon`, which puts an icon beside the label at the size of the tab list. An icon passed among the children used to stack above the label.

### Patch Changes

- [#487](https://github.com/devalok-design/shilp-sutra/pull/487) [`d7e5678`](https://github.com/devalok-design/shilp-sutra/commit/d7e567873437536640b3827df768df2abd9a811c) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - `asChild` works on every component that accepts it. TabsTrigger, PaginationPrevious, PaginationNext, Badge, Label, AccordionTrigger, NavigationMenuTrigger, SelectTrigger, SelectItem and the sub-menu, checkbox and radio items of DropdownMenu, ContextMenu and Menubar threw "React.Children.only expected to receive a single React element child"; Checkbox and RadioGroupItem dropped the element. The component's own arrow, tick or dot now goes inside your element. PaginationPrevious and PaginationNext use the text of the element you pass, so the label can be translated. Button with `asChild` no longer renders nothing when a Server Component passes a client link that is still loading.

- [#464](https://github.com/devalok-design/shilp-sutra/pull/464) [`ad2f9aa`](https://github.com/devalok-design/shilp-sutra/commit/ad2f9aa64d740d283cc78bd3a673dd313d6d5881) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Autocomplete: `aria-label`, `aria-labelledby` and `aria-describedby` now go on the input, so screen readers announce them. They used to land on the wrapper, and the field was announced by its placeholder.

- [#471](https://github.com/devalok-design/shilp-sutra/pull/471) [`6402f9e`](https://github.com/devalok-design/shilp-sutra/commit/6402f9ecfaabd46ae57fb786250ac621a21e6d4b) Thanks [@bastitva0-blip](https://github.com/bastitva0-blip)! - **AvatarGroup: avatar names now contain the visible initials (WCAG 2.5.3 Label in Name).** Each avatar button used `aria-label={user.name}`, so a button showing "AS" was named "Alice Smith" and a speech-input user saying "click AS" could not reach it. The default avatar now drops the `aria-label` and carries the full name as visually hidden text after the initials, so its name reads "AS Alice Smith" (just "Alice Smith" once the image loads). Avatars drawn through `renderAvatar` keep `aria-label={user.name}`, since their content is the consumer's.

- [#499](https://github.com/devalok-design/shilp-sutra/pull/499) [`9295e14`](https://github.com/devalok-design/shilp-sutra/commit/9295e143dcc19d52d4cc756826c18bb7f8bebc53) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - `Button` and `IconButton` keep your own `aria-disabled` and `aria-busy`. They were dropped before, so a button that should stay focusable while it does nothing was not announced as unavailable.

- [#492](https://github.com/devalok-design/shilp-sutra/pull/492) [`a5bd6ff`](https://github.com/devalok-design/shilp-sutra/commit/a5bd6ff25e44a56a5f1c230b559c8164441742bd) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - A corner, shadow, layer, line height, letter spacing, border width, opacity, animation or timing you pass in `className` now replaces the component's own. The class merge did not know these token classes, so both stayed and stylesheet order picked one: `rounded-none` on a `Card` kept its round corners. A text colour no longer disappears next to `text-ds-2xs` or `text-overline`. If you pass such a class today and it had no effect, it has one now.

- [#423](https://github.com/devalok-design/shilp-sutra/pull/423) [`3aad50d`](https://github.com/devalok-design/shilp-sutra/commit/3aad50dc98c279e661e9fa72ac8ebbca24e347d3) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - ColorInput (inline): the hex label on the swatch is always readable (4.5:1 or better)

  The inline swatch picked white or black text with a luminance cut-off of 0.4,
  which is far from where black starts to beat white (0.179). Mid-tone colours
  got white text: the Amber preset #DF911A read at 2.45:1, Green [#308639](https://github.com/devalok-design/shilp-sutra/issues/308639) at
  4.29:1, and Blue #1479B0 at 4.47:1 because the white was also 95% opaque.
  The cut-off is now the true crossover and both label colours are opaque, so
  the label uses whichever of black or white contrasts more, and no colour falls
  below 4.58:1. Measured after: Amber 8.2:1 (black), Green 4.6:1 (black),
  Blue 4.78:1 (white). Dark text is now solid black instead of 80% black.

- [#472](https://github.com/devalok-design/shilp-sutra/pull/472) [`1354067`](https://github.com/devalok-design/shilp-sutra/commit/13540673b3a5faedfc6232cce5b41948748ee407) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - **CommandPalette: Enter always runs the result you see highlighted.** Tab used to move focus into the results without moving the highlight, so Enter ran a different result from the focused one. Focus now stays in the search field, and the arrow keys move the highlight. Clicking a result works as before. AppCommandPalette gets the same fix.

  A button in a custom `emptyState` now responds to Enter.

- [#482](https://github.com/devalok-design/shilp-sutra/pull/482) [`d29b126`](https://github.com/devalok-design/shilp-sutra/commit/d29b126e2fb59969c60e3359f3ff2f44f52d35c6) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - `DataTable`: `onPageChange` and `onSort` run once per click. They ran inside a React state updater, so in Strict Mode (the default in a Next.js dev build) one click called them twice and could fetch the same page twice. React also logged "Cannot update a component while rendering a different component".

- [#467](https://github.com/devalok-design/shilp-sutra/pull/467) [`f9f1bad`](https://github.com/devalok-design/shilp-sutra/commit/f9f1bad984edd72a69d26cc9dc5884731e90f9b1) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - `DataTable`: keyboard focus, names and announcements. Nothing changes on screen at rest, and there are no new props.

  - **Pagination keeps focus.** Pressing Next up to the last page, or Previous back to the first, disabled the focused button and dropped focus to `<body>`. Focus now moves to the "Page 3 of 3" text, which a screen reader reads out. If your `onPageChange` moves focus, it stays there. That text has `tabIndex={-1}`, so it is not a Tab stop, and its focus ring shows for keyboard use only.
  - **Row checkboxes are named after their row.** Every one was "Select row". Now it is "Select row" plus what the row's first data cell shows, for example "Select row EMP-001", in the table and in `mobileView="card"`. If that cell has no text, the name stays "Select row".
  - **The Columns button's name contains its visible word**, so voice control can press it: "Columns: toggle column visibility" (was "Toggle column visibility").
  - **Search results are announced.** With `globalFilter`, a screen reader hears "3 rows found" or "No rows found" after a pause in typing. With server-side `pagination` it says "on this page", because the search only sees the loaded page.
  - **No more React missing-key error** from every `DataTable` header. Header cells also keep their identity when a column is hidden or shown.

  Tests that look up these controls by their exact old names need a looser match, for example `getByRole('checkbox', { name: /^Select row/ })`. `getByLabelText('Select row')` still works. With `globalFilter`, the table adds an element with `role="status"`, so `getByRole('status')` may match more than one.

- [#468](https://github.com/devalok-design/shilp-sutra/pull/468) [`83fae9d`](https://github.com/devalok-design/shilp-sutra/commit/83fae9d373e848a71ac4b408d6735e4a283bbce5) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - `DataTable` toolbar: it fits a phone screen. The toolbar never wrapped, so with search it needed 584 to 605 px and pushed a 390 px page sideways, with Export off the screen.

  - With `globalFilter`, the Columns, density and Export buttons move below the search field when both do not fit on one line. The field then gets the full width.
  - In a container narrower than the three buttons, the buttons wrap too.
  - Where everything fits on one line, nothing changes: the DataTable stories at 768 and 1280 px are pixel-identical.

  The switch follows the width of the table's container, not the screen, so a table in a narrow desktop panel is fixed as well.

- [#463](https://github.com/devalok-design/shilp-sutra/pull/463) [`e5686c2`](https://github.com/devalok-design/shilp-sutra/commit/e5686c29a48eb4c6e0821dbfef5fbc821cc2ff66) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - DeadlineIndicator: no more React hydration error (418) on server-rendered or prebuilt pages. The server's text stays until the page is ready, then the current time and colour replace it.

- [#426](https://github.com/devalok-design/shilp-sutra/pull/426) [`09aa9ce`](https://github.com/devalok-design/shilp-sutra/commit/09aa9cea39f907ef8ae0dcb10f4d2b172b6c2138) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - DevadootIcon no longer fades out. Its three gradient stops had no starting colour, so the animation looped each one between transparent and the brand colour: on the idle icon, stop alpha measured 0.01 to 0.99 and back. Each stop now starts on a colour (alpha stays at 1) and breathes between the two brand colours.

- [#519](https://github.com/devalok-design/shilp-sutra/pull/519) [`a8804df`](https://github.com/devalok-design/shilp-sutra/commit/a8804df8a37fab7df0f57a599c1d5302cc0c85b1) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - `Dialog` and `ResponsiveModal` stay on the screen when a phone is turned while they are open. Before, half of the panel was past the left edge after turning from landscape to portrait.

- [#473](https://github.com/devalok-design/shilp-sutra/pull/473) [`4f5285e`](https://github.com/devalok-design/shilp-sutra/commit/4f5285e22c8ceb079ee05ff9e68f3b69ccc4716e) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Dialogs give keyboard focus back when they close, and ConfirmDialog keeps focus inside while open.

  - **Dialog, AlertDialog, Sheet** opened without their Trigger (with `open` / `onOpenChange`) now return focus to what had it when they opened. It used to drop to the top of the page. This also fixes ConsentPreferences, CommandPalette, "Add Rule" in NotificationPreferences, and the phone sheet of Popover, SplitButton, ColorInput, EmojiPickerPopover, MultiSelectPopover, MemberPicker and DatePicker.
    - On Dialog, AlertDialog and Sheet, your own `onCloseAutoFocus` still runs first and can still call `preventDefault()`. (Popover does not pass it to its phone sheet, as before.) Focus that you move from an effect or a timeout while the dialog closes is left alone.
    - Focus still drops to the top of the page when the opener is gone or disabled by then (a menu item, for example), and when nothing was pressed between the last focus change and the opening. That second case covers a field that opens the dialog by gaining focus, where going back would open it again, and a dialog the app opens by itself right after moving focus.
    - If the opener has a Tooltip, the tooltip shows when focus returns, as it already does with a Trigger.
  - **ConfirmDialog** focuses Cancel when it opens, and Tab stays inside, also while `loading`. Focus used to stay on the page behind.
  - **AlertDialog** without an `AlertDialogCancel`, or with a disabled one, focuses the dialog itself instead of nothing. Tab then goes to its first control.

- [#448](https://github.com/devalok-design/shilp-sutra/pull/448) [`0abf342`](https://github.com/devalok-design/shilp-sutra/commit/0abf342ef0816dbd096c39c90e7f8fae572d6744) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Docs: ten feedback and progress components have accessibility notes and do/don't advice, including where focus goes after a dismiss button is used. The RadioGroup doc now says that a FormField label names the group. The Slider, Sheet, Menubar, Stepper and MultiProgressRing docs describe the behaviour in 0.63.0.

- [#453](https://github.com/devalok-design/shilp-sutra/pull/453) [`1e7edcb`](https://github.com/devalok-design/shilp-sutra/commit/1e7edcb9c0dc38fe07518957aaa493e0dba0da6f) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Docs: ten form and button components have accessibility notes and do/don't advice. The FormField and Label docs now say that a label inside a FormField is connected to its field without any ids, and the ColorInput doc says that its picker works with the arrow keys.

- [#455](https://github.com/devalok-design/shilp-sutra/pull/455) [`d34f13b`](https://github.com/devalok-design/shilp-sutra/commit/d34f13ba04b6fa8d75e139d6fd7458d49b755a28) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Docs: the remaining ui components have accessibility notes and do/don't advice. The Card doc now says that an interactive card does not answer to Enter or Space and shows a stretched Link instead, and the Dialog docs explain how to return focus when there is no trigger.

- [#456](https://github.com/devalok-design/shilp-sutra/pull/456) [`1d1d4cc`](https://github.com/devalok-design/shilp-sutra/commit/1d1d4cc1632daa004857d874c342d7827a466abd) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Docs: the remaining composed components have accessibility notes and do/don't advice. The ConfirmDialog, MarkdownViewer, RichChatInput and GlobalLoading docs no longer claim behaviour the components don't have.

- [#457](https://github.com/devalok-design/shilp-sutra/pull/457) [`a658416`](https://github.com/devalok-design/shilp-sutra/commit/a658416c45975b87353ae77cde4ee6b2bae42eca) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Docs: the app shell and AI components have accessibility notes and do/don't advice. The docs now say which components use LinkProvider, and that MotionProvider is optional for the AI components.

- [#475](https://github.com/devalok-design/shilp-sutra/pull/475) [`cdfaf8f`](https://github.com/devalok-design/shilp-sutra/commit/cdfaf8f5a16ba78b85aeade017037b2a5165b6cb) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Docs: the DataTable page describes the new row checkbox names, search announcements and pagination focus, and the DeadlineIndicator page no longer asks you to render it in the browser only.

- [#496](https://github.com/devalok-design/shilp-sutra/pull/496) [`c1bc121`](https://github.com/devalok-design/shilp-sutra/commit/c1bc12133d6146a0f6aaa84f772ee2acdd21d085) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Docs: the dialog, sheet, command palette, consent and picker pages now say where focus goes when they close. The BulkActionBar and Progress pages say what happens when the text does not fit. The Pagination and Badge pages show how to use `asChild` with a link.

- [#494](https://github.com/devalok-design/shilp-sutra/pull/494) [`bc50050`](https://github.com/devalok-design/shilp-sutra/commit/bc5005098e1e05426f2c6cefc38269a746709b94) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Docs: Select, Table, DataTable, Tabs, charts, RichTextEditor and MarkdownViewer match their latest fixes.

- [#478](https://github.com/devalok-design/shilp-sutra/pull/478) [`cbdc5d5`](https://github.com/devalok-design/shilp-sutra/commit/cbdc5d53492a309aeb78ec6a98e913cc7723d4b4) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Docs: LinkProvider, PageHeader and Consent list every component that uses the app's link. Autocomplete, ColorInput, EmojiPicker and NotificationPreferences match their latest fixes.

- [#504](https://github.com/devalok-design/shilp-sutra/pull/504) [`05711c3`](https://github.com/devalok-design/shilp-sutra/commit/05711c3bc4447470cb63e48f9c36dc080e10058d) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Button and Tabs docs: what your own `aria-disabled` does and does not do, and how to pass an icon to `startIcon` so it follows the size of the list.

- [#474](https://github.com/devalok-design/shilp-sutra/pull/474) [`99f1e1c`](https://github.com/devalok-design/shilp-sutra/commit/99f1e1c633bf60c235a6ed6a527c33d8c5fc0669) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Docs: props and defaults for every part of Breadcrumb, ContextMenu, Dialog, DropdownMenu, HoverCard, Menubar, NavigationMenu, Pagination, Popover, SplitButton and Tooltip. Tooltip no longer says a provider is required.

- [#507](https://github.com/devalok-design/shilp-sutra/pull/507) [`adf2daf`](https://github.com/devalok-design/shilp-sutra/commit/adf2dafc24ba3d7306ec1f38ec7dd455b412b1f5) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Recipes index: the link to the contributing guide works again.

- [#466](https://github.com/devalok-design/shilp-sutra/pull/466) [`3164489`](https://github.com/devalok-design/shilp-sutra/commit/316448902de5b8198c474171998b471b11c8ae81) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Docs: the AIConversation intro is two shorter sentences.

- [#458](https://github.com/devalok-design/shilp-sutra/pull/458) [`1937fd5`](https://github.com/devalok-design/shilp-sutra/commit/1937fd59622e8d650c4f0ad1fa0f796e70e8d722) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Docs: five setup guides no longer open with a line that only repeats their title.

- [#483](https://github.com/devalok-design/shilp-sutra/pull/483) [`5676e72`](https://github.com/devalok-design/shilp-sutra/commit/5676e72e7d1c0ee53560e8f1947b4012b6a3e115) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Docs: Card, Switch, StatCard, BottomNavbar, TreeView, CommandPalette, DataTable and NotificationCenter now describe the current keyboard behaviour. NotificationCenter also lists `unreadStyle`.

- [#479](https://github.com/devalok-design/shilp-sutra/pull/479) [`b7aa645`](https://github.com/devalok-design/shilp-sutra/commit/b7aa645e85773d60a38909e70cfb71dda28bf63d) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Docs: `Select` has accessibility and do and don't sections, and `RichChatInput` describes how Enter works in the emoji list.

- [#421](https://github.com/devalok-design/shilp-sutra/pull/421) [`b2280d2`](https://github.com/devalok-design/shilp-sutra/commit/b2280d24033187e957283d357a158d319d4fdadd) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - EmojiPicker: the emoji grid is reachable with Tab, and its row and column numbers are valid

  The scrolling emoji area is now a real Tab stop named "Emoji" with the
  design-system focus ring; from there the arrow keys move the highlight and
  Enter picks it. Before, it had no tabindex and no name (axe
  `scrollable-region-focusable`): Chrome and Firefox made it focusable on their
  own (unnamed, browser outline), Safari skips scrollers, so there the grid was
  only reachable by typing in the search field first.

  The grid's rows and cells also told screen readers they were row 0 / column 0
  (frimousse emits 0-based `aria-rowindex` / `aria-colindex`; ARIA requires
  1-based, axe `aria-valid-attr-value`). Both now start at 1. A scroll margin on
  each row keeps frimousse's arrow-key scrolling aligned with the shifted numbers:
  in a test of 40 rows down and back up, the highlighted emoji stayed fully
  inside the scroller (without the margin it slipped 15-37 px below the bottom).
  The scroller is `role="group"` with the label "Emoji", so several pickers on
  one page add no landmarks.
  Only keyboard focus moves the highlight to the first emoji: clicking a category
  header or empty space keeps the scroll position.

- [#490](https://github.com/devalok-design/shilp-sutra/pull/490) [`aa49c0e`](https://github.com/devalok-design/shilp-sutra/commit/aa49c0ed2d55a4ee56080a806451fdde4e66ab86) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - AI text blocks: a long link, path or word breaks instead of widening the chat.

- [#486](https://github.com/devalok-design/shilp-sutra/pull/486) [`943925e`](https://github.com/devalok-design/shilp-sutra/commit/943925e2fca4ab982f487b305fa984fae63b9fb0) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - `Badge`: a label that wraps no longer has its lines sliced. The badge had a fixed height; it now grows with its text. One line keeps the exact height of its size (16, 20, 24 or 28px), and so does a badge with only an icon.

- [#490](https://github.com/devalok-design/shilp-sutra/pull/490) [`b63431f`](https://github.com/devalok-design/shilp-sutra/commit/b63431fbd17fa507c1df6a169e04a35ffa9eebe3) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - `BulkActionBar`: the bar stays on the screen, also on a phone and in a right-to-left page. What fits keeps one row. Otherwise the actions move below the count, and the close button stays at the end of the first row. With `placement="inline"` the bar stays inside a narrow panel.

- [#486](https://github.com/devalok-design/shilp-sutra/pull/486) [`8ff01cc`](https://github.com/devalok-design/shilp-sutra/commit/8ff01cc095facc1362c8f806ee3942b3795954e4) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - `CommandBar`: a hint that does not fit ends in an ellipsis instead of running over the button or past the bar.

- [#486](https://github.com/devalok-design/shilp-sutra/pull/486) [`7ebc2e8`](https://github.com/devalok-design/shilp-sutra/commit/7ebc2e8c09f60b14c181b1ad6b42b56c487592d2) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - `ConsentBanner`: "Manage preferences" is no longer cut on a phone. It takes the full width under the two buttons, as intended.

- [#486](https://github.com/devalok-design/shilp-sutra/pull/486) [`72a8d5c`](https://github.com/devalok-design/shilp-sutra/commit/72a8d5c42c88539a6a9c211e838038a416f7dbb5) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - `DialogFooter`, `AlertDialogFooter` and `SheetFooter`: on a phone, a button with a long label wraps instead of running past the dialog. Buttons that fit on one line keep their height.

- [#486](https://github.com/devalok-design/shilp-sutra/pull/486) [`5a10114`](https://github.com/devalok-design/shilp-sutra/commit/5a101145fb1c6106a562e2dfadb168014f4d310a) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - `Label`: the lines of a wrapped label no longer touch or overlap, which hit Hindi most. A label on one line takes the same space as before, and a label with its own text size is unchanged. Firefox keeps the old line spacing.

- [#490](https://github.com/devalok-design/shilp-sutra/pull/490) [`58e3dd8`](https://github.com/devalok-design/shilp-sutra/commit/58e3dd875004fb220985291349b15b701f7cd402) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - `TruncatedText` with `mode="middle"`: the shortened text fits its box. After a second measurement, the last text it had tried could stay on the page and be cut at the end.

- [#490](https://github.com/devalok-design/shilp-sutra/pull/490) [`cfa5d87`](https://github.com/devalok-design/shilp-sutra/commit/cfa5d8753c1d3c6e8311c6c8437f9a105a93de1f) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - `NotificationPreferences`: on a phone the "Add Rule" button moves below the heading instead of sticking out of the card, and a long project name breaks.

- [#490](https://github.com/devalok-design/shilp-sutra/pull/490) [`859eedb`](https://github.com/devalok-design/shilp-sutra/commit/859eedb487a6f51cefe93ff35a71de95b3c801f7) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - `PageHeader`: a title or subtitle with one very long word breaks instead of running off a phone screen.

- [#490](https://github.com/devalok-design/shilp-sutra/pull/490) [`7f49621`](https://github.com/devalok-design/shilp-sutra/commit/7f49621e5ff651e2a0595578e895840555debb48) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - `Progress`: a long `label` wraps at three fifths of the width, so the bar and the value stay visible. `Progress.Label` breaks a very long word.

- [#486](https://github.com/devalok-design/shilp-sutra/pull/486) [`568aedf`](https://github.com/devalok-design/shilp-sutra/commit/568aedf8d0af3442cf070b33af05f90a78dbbe0f) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - `SegmentedControl`: long option names no longer print over each other. A name that does not fit wraps inside its own option, and the option grows.

- [#486](https://github.com/devalok-design/shilp-sutra/pull/486) [`21d081e`](https://github.com/devalok-design/shilp-sutra/commit/21d081e32bdc5997e8f50cc7f9a914c1fffc08f1) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - `Select`: a list with long options no longer runs off a phone screen. It is never wider than the space it has, and a long option wraps instead of being cut after one line. The arrow of a narrow trigger keeps its size.

- [#486](https://github.com/devalok-design/shilp-sutra/pull/486) [`f1ade8e`](https://github.com/devalok-design/shilp-sutra/commit/f1ade8e4f0a41a2b822735db37ad01a4ada53f53) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - `Tabs`: when there are more tabs than fit, the tab row scrolls and the page does not. A `line` list leaves room for a button beside it. The selected tab, and any tab reached with the arrow keys, is scrolled fully into view. The focus ring of a `line` tab is drawn inside the tab, so the scrolling row cannot cut it.

- [#454](https://github.com/devalok-design/shilp-sutra/pull/454) [`3d5984a`](https://github.com/devalok-design/shilp-sutra/commit/3d5984ab066f8ce4a68294f227bf6f48d95c7fd9) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - A screen reader now reads the field label on date, time and one-time-code fields. Inside a `FormField`:

  - `DatePicker`, `DateRangePicker`, `DateTimePicker` and `TimePicker` are named by the `Label` plus the chosen value ("Due date Jul 24, 2026", before: "Change date, Jul 24, 2026"), are described by the helper text, and report the error and required state. Nothing changes on screen: an error does not tint the trigger. Outside a `FormField` the names are unchanged.
  - `InputOTP` takes the `Label` as its name. It had none. Clicking the label now focuses the code input.

  `DateTimePicker` and `TimePicker` no longer overwrite an `aria-label` you pass. The chosen hour, minute, second and AM/PM in `TimePicker` are announced as pressed: they used `aria-selected`, which a button cannot carry.

- [#310](https://github.com/devalok-design/shilp-sutra/pull/310) [`8ed3495`](https://github.com/devalok-design/shilp-sutra/commit/8ed349523ca6c804aa7d7c064410fe54e87f9eeb) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Teach the hover lint rule to read lookup tables, and stop NotificationCenter colouring whole rows

  `no-ungated-hover-over-selection` only ever compared **string literals**. Any
  conditional background resolving through a lookup table was invisible to it —
  and `Record<Variant, string>` style tables are how dozens of components in this
  library spell their variants.

  **Three gaps are closed:**

  1. **Lookup tables now resolve.** `MAP[key]` is checked against _every_ string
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
  other than the flag. NotificationCenter used both, so its own tests cover it.

  ## NotificationCenter no longer colours whole rows

  A state is now a small mark, never a coloured row. The tier dot and the bold
  title say "unread", in every `unreadStyle`.

  - `recede` (default): an unread row turned pink under the pointer. It now takes
    the same neutral grey as every other row. Read rows keep their light grey.
  - `tint` and `strong` no longer fill unread rows with an accent wash, and draw
    the same as `none`. The names stay, so existing code keeps working.

  ## Also

  **Four of seventeen rule doc pages were publishing a private helper's
  implementation note as their "Why".** `generate-rule-docs.mjs` took the _last_
  JSDoc before `createRule(` rather than the file's leading comment, so it lifted
  whichever helper happened to sit closest to the export.
  `prefer-per-component-import` documented its rationale as
  "Symbol → per-component subpath" — a map's type annotation. Now takes the first
  block, as the generator's own header always said it did.

- [#416](https://github.com/devalok-design/shilp-sutra/pull/416) [`691a581`](https://github.com/devalok-design/shilp-sutra/commit/691a5817b960a52a364347e713a1473b21440225) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - fix(inline-edit): an empty, editable `InlineEdit` now shows its placeholder. Before, the text-sync effect wrote `textContent = value` (an empty string) after mount and after every blur, wiping the rendered placeholder, so an empty field was invisible. The placeholder is now painted with CSS from `data-placeholder`, so it is never part of the editable text and cannot be saved as the value. It hides while the field is focused, returns after Escape, an untouched blur or a failed save, and does not show on a `readOnly` field.

- [#480](https://github.com/devalok-design/shilp-sutra/pull/480) [`d891a55`](https://github.com/devalok-design/shilp-sutra/commit/d891a553067b0362a6e99dc578d42cf9ee0f5498) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - `InlineEdit`: typing right after focus no longer loses the first character. The field selects its text one frame after focus, so a character typed before that frame was selected too and the next one replaced it: "Call back" saved as "all back". The first key now selects the old text before it types.

- [#401](https://github.com/devalok-design/shilp-sutra/pull/401) [`a3507c1`](https://github.com/devalok-design/shilp-sutra/commit/a3507c1e928debac0257a0641712bff03ae676cc) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - fix(input): an Input with an icon or label section no longer paints as read-only

  The wrapper's read-only fill was keyed on `has-[:read-only]`. CSS `:read-only`
  matches every element that is not editable, including the `<span>` that holds a
  section, so every Input with a `startSection` or `endSection` rendered with the
  sunken read-only fill and an arrow cursor while it was fully editable. That
  covered every `SearchInput`, icon fields, prefix and suffix fields, and
  `Autocomplete` while loading. Measured in Chromium before the fix: an editable
  field with a search icon filled `oklch(0.95 0 0)` against `oklch(0.99 0 0)` for
  the same field without one.

  The selector is now `has-[input:read-only]`, so only a read-only or disabled
  `<input>` sets it. Bare fields, read-only fields and disabled fields look exactly
  as before.

- [#469](https://github.com/devalok-design/shilp-sutra/pull/469) [`429e17f`](https://github.com/devalok-design/shilp-sutra/commit/429e17f2e044b017e5bb158caad1361617419566) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - `PageHeader` breadcrumbs and the policy links in the consent banner and preferences dialog now use the link component from `LinkProvider`. They were plain `<a>` tags, so a click reloaded the whole page instead of navigating inside the app. The preferences dialog closes when its policy link is clicked, so it does not stay open over the policy page. Without a `LinkProvider` nothing changes. `PageHeader` still renders in Server Components.

- [#418](https://github.com/devalok-design/shilp-sutra/pull/418) [`d1fe7e4`](https://github.com/devalok-design/shilp-sutra/commit/d1fe7e4425deb491e283f419baa300737611a7a8) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - fix(multi-select-popover): a disabled option in `MultiSelectPopover` now looks disabled. The row's entrance animation ended on an inline `opacity: 1` that beat `disabled:opacity-action-disabled`: measured in Chromium, a disabled row's computed opacity was `1`; it is now `0.45` (`--action-disabled-opacity`), enabled rows stay `1`. Also moves the list `key` to the element the map returns (`MotionPreference`), which removes React's "Each child in a list should have a unique key" warning when the list opens. Rows are now matched by id, so a row that stays in the list while you search no longer replays its entrance animation; `MemberPicker` and `FilterMultiSelect`, which render through it, get this too.

- [#493](https://github.com/devalok-design/shilp-sutra/pull/493) [`f67e1fc`](https://github.com/devalok-design/shilp-sutra/commit/f67e1fc0d9e6c28e78ea2e311af9c3356cd4f099) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Better for screen readers and the keyboard:

  - `RichTextEditor`: the text field has a name. It comes from `aria-label`, from the label of the `FormField` around it, or from the placeholder. It also takes the help text, error and required state of the `FormField`. An `aria-label` you pass now goes on the text field instead of the box around it. Read-only text and `RichTextViewer` are no longer announced as a field.
  - `RichTextEditor`: changing `editable` after the first render works. Before, the toolbar went away but the text could still be edited.
  - `RadarChart` with `onAxisClick`: Enter and Space on an axis label work, and screen readers can reach the labels.
  - `MarkdownViewer`: the Tab key no longer stops on the invisible link beside each heading.
  - `FileUpload`: the progress bar has a name.

- [#428](https://github.com/devalok-design/shilp-sutra/pull/428) [`f00e9a1`](https://github.com/devalok-design/shilp-sutra/commit/f00e9a1244a69815f3aca978897fc29c4149c3e3) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - NotificationPreferences rule rows now wrap in narrow cards: phones, and narrow dialogs or side panels on desktop. The row could not wrap, so the tier select, switch and delete button ran past the card and the rule name was squeezed to 0px wide (measured in a 294px card: 315px of content in a 252px row). The controls now move under the name when they do not fit beside it. Cards wider than about 550px look the same as before.

- [#491](https://github.com/devalok-design/shilp-sutra/pull/491) [`6c37d95`](https://github.com/devalok-design/shilp-sutra/commit/6c37d95e8e7b1106cafd5146aaf834e7224bc72f) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - `DataTable`: two or more pinned columns on one side stand next to each other. The offset came from declared column widths (150px when a column has none), so a column pinned after the checkbox covered its neighbours. The filter fields of a pinned column stay with it, and in a right-to-left table pinned columns stick to the correct side.

- [#508](https://github.com/devalok-design/shilp-sutra/pull/508) [`730f3cc`](https://github.com/devalok-design/shilp-sutra/commit/730f3cc7fc68d27b13f8637cc5fe7193e716bae4) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - `Popover` on a phone: content longer than the bottom sheet scrolls with a finger. The whole sheet listened for the swipe that closes it, so the content did not move and a swipe down closed the sheet. Now only the handle at the top starts that swipe, and it is a little taller. The sheet also has a real title for a screen reader, so Radix no longer logs a missing `DialogTitle`.

- [#503](https://github.com/devalok-design/shilp-sutra/pull/503) [`92aee2f`](https://github.com/devalok-design/shilp-sutra/commit/92aee2fe7a97ef45de95df062b24771b09193fdb) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - A quote in MarkdownViewer, RichTextEditor, RichTextViewer, RichChatInput and AI replies has a quotation mark and a small indent. The line down its side is gone, and so are the italics, which Hindi letters have no true form of. The new `quote-mark` utility gives your own quotes the same look.

- [#465](https://github.com/devalok-design/shilp-sutra/pull/465) [`7121f2e`](https://github.com/devalok-design/shilp-sutra/commit/7121f2e4717ea9cc73594c0f23073593ad72c11f) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - `RichChatInput`: Enter now works in the emoji list, and the Quote button works.

  - **Emoji list.** With the `:` list open, Enter picks the highlighted emoji. Before, it sent the message with the half-typed `:name` in it. Ctrl/Cmd+Enter still sends and Shift+Enter still adds a line.
  - **Nothing to pick.** When the `@` or `:` list has no match, Enter sends the message (or adds a line with `enterBehavior="newline"`). Before, a message such as `Ask @nobody` could not be sent with Enter. While `onMentionSearch` is still running, Enter waits. `RichTextEditor` gets the same fix: Enter adds a line there.
  - **Text smileys.** `:)`, `:(` and `:-D` no longer open the emoji list, where they matched flags or picked an emoji. `:-1` still does. This also applies to `RichTextEditor`. In `RichChatInput`, one letter after the colon highlights nothing, so `:D` and `:p` are sent as typed; press an arrow key to pick from the list. `createEmojiSuggestion` takes an optional `minQueryToPick` for this (default `0`, as before).
  - **Quote button.** It threw `toggleBlockquote is not a function`. It now turns the line into a quote, and `onSubmit` receives a `<blockquote>` in `html`, which `RichTextViewer` renders. As in `RichTextEditor`, typing `> ` at the start of a line also starts a quote. If you clean the HTML before you store or show it, allow `blockquote`.

- [#508](https://github.com/devalok-design/shilp-sutra/pull/508) [`84fa71e`](https://github.com/devalok-design/shilp-sutra/commit/84fa71e503b5b63738300f69444db97c3b47e9c0) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - `DataTable`: with `stickyHeader` and a pinned column, the heading of that column no longer disappears behind the rows when the table is scrolled down.

  `Popover` on a phone: a sheet that is dragged down a little and let go moves back up. Before, it stayed there with its last lines below the screen.

- [#520](https://github.com/devalok-design/shilp-sutra/pull/520) [`565bf0b`](https://github.com/devalok-design/shilp-sutra/commit/565bf0bf8f6afb5bd28fc755aa1c8833db9e76b9) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - `ResponsiveModal`: `snapPoints` and `defaultSnapPoint` work on a phone. The sheet always opened at the tallest stop, and any drag down closed it. It now opens at the stop you set and moves between the stops. When Tab reaches something below the screen, the sheet opens up. A sheet that is dragged a little and let go moves back, with and without snap points, and so does one that your app does not let close.

  A modal with a `defaultSnapPoint` below the last one opens lower than before, as the docs say. With `dismissable={false}` or reduced motion the sheet cannot be dragged, so there it still opens at the tallest stop.

- [#523](https://github.com/devalok-design/shilp-sutra/pull/523) [`480bb10`](https://github.com/devalok-design/shilp-sutra/commit/480bb10c32945dcb87b8512d2315ddf1d3d8f600) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - The documentation moved to https://shilp-sutra.com. The README, AGENTS.md, llms.txt, recipes and the packages' homepage links use the new address. shilp-sutra.devalok.in redirects to the same page, so links in versions you already installed keep working.

- [#489](https://github.com/devalok-design/shilp-sutra/pull/489) [`2b1a02a`](https://github.com/devalok-design/shilp-sutra/commit/2b1a02aba99708a3aa52bbdce563b53b72929bcc) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - A size you pass in `className` now replaces a component's own size every time. The class merge did not know the `ds-xs` to `ds-xl`, `ico-*`, `page-*` and gap sizes, so both classes stayed and stylesheet order picked one. On screen: the Previous and Next arrows in `Pagination` show again, avatars in `ActivityFeed` are 20px instead of 40px, and an `Avatar` with a class such as `h-6 w-6` or `h-20 w-20` gets that size instead of its default 40px. Check screens where you set an avatar or button size this way.

- [#481](https://github.com/devalok-design/shilp-sutra/pull/481) [`c8d7e21`](https://github.com/devalok-design/shilp-sutra/commit/c8d7e21c48179b81fbd136d086c9217a692615e2) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - `StatCard`: a long amount is never cut. In a narrow card the end of the value was clipped with no sign of it, so ₹12,34,56,78,901.50 could read as a smaller amount. It now wraps onto a second line, after a comma. Values that fit look the same.

- [#498](https://github.com/devalok-design/shilp-sutra/pull/498) [`949c8ef`](https://github.com/devalok-design/shilp-sutra/commit/949c8ef96c44717e2a67168efa0bbc6ac97b3b50) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - `DataTable`: the line beside a pinned column stays visible while the table scrolls sideways. A grouped header spans its columns and no longer gets a filter field of its own. A column hidden with `meta.hideBelow` also hides its filter field.

- [`bf554ac`](https://github.com/devalok-design/shilp-sutra/commit/bf554acc9932d2be628525b39e8c2384cab1dc42) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - **Code blocks and axis titles have the text size they were meant to have.** They asked for a size under a name that does not exist, so the browser used another one. Code blocks in `MarkdownViewer` go from 16px to 12px, the size they already had until the colours of the code were loaded, so a block no longer grows while the page loads. Axis titles of charts go from 10px to 12px. The numbers on the axes had the same fault and stay at 10px. A test now fails on a CSS variable that no stylesheet sets.

- [#470](https://github.com/devalok-design/shilp-sutra/pull/470) [`bbd8475`](https://github.com/devalok-design/shilp-sutra/commit/bbd847504716f280b6d962e831a2ad427056397a) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - **TreeView works properly from the keyboard.**

  - Enter and Space on a button in a row's `actions` press that button. Before, they selected the row and the button did nothing. Buttons and fields inside a row now keep all their own keys, so a field in a `label` accepts spaces and arrow keys.
  - The tree is one Tab stop. Tab lands on the row you used last (at first, the selected row or the first one), arrow keys move between rows, and the next Tab goes to that row's own buttons and then out of the tree. Before, every row was a Tab stop, including rows inside closed branches. Rows in closed branches are now out of reach for the keyboard and for screen readers.
  - With `multiSelect`, Enter, Space and the checkboxes add a row to the selection or remove it. Before, they replaced the whole selection. Cmd+click on a Mac does the same as Ctrl+click. A plain click still replaces the selection.
  - Checkboxes are named after their row's label.
  - Arrow keys carry on from the row whose arrow or checkbox you clicked, and they keep working when you pass your own `onKeyDown`.

- [#495](https://github.com/devalok-design/shilp-sutra/pull/495) [`a3dcdb6`](https://github.com/devalok-design/shilp-sutra/commit/a3dcdb62a5cd121c0af19db5eba953302813cb2f) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - **Hindi, Japanese and other typing helpers (IME) no longer trigger fields halfway through a word.** The Enter that accepts a suggested word also saved InlineEdit and DataTable cells, picked an option in Combobox, Autocomplete and MultiSelectPopover, ran a command in CommandPalette, picked an emoji in EmojiPicker, and sent CommandBar. The Escape that drops the word also closed the dialog, popover, menu or emoji panel around the field, and the link field in RichTextEditor. These keys now stay with the typing helper. Chat inputs already worked this way.

- [#462](https://github.com/devalok-design/shilp-sutra/pull/462) [`efe34e4`](https://github.com/devalok-design/shilp-sutra/commit/efe34e44a89a2c41ae29836da6e7f57bbf7d971b) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Fix extra and dead Tab stops on Switch, BottomNavbar and interactive Card.

  - **Switch** is one Tab stop. The thumb was a second one with no name, and a disabled switch could be reached through it.
  - **BottomNavbar** items are one Tab stop each. Every link had an extra stop before it where Enter did nothing.
  - **Card** with `interactive` and `onClick` now works from the keyboard: Enter and Space click it, and it is announced as a button unless it holds, or sits inside, another control. With one clickable Card inside another, the inner one is the button. An `interactive` card with no handler, such as one inside a link, is no longer a Tab stop. Your own `role`, `tabIndex` and `onKeyDown` still win.

  If a test looks for the only button on a page, a clickable Card may now match too.

## 0.63.0

### Minor Changes

- [#444](https://github.com/devalok-design/shilp-sutra/pull/444) [`9a708c1`](https://github.com/devalok-design/shilp-sutra/commit/9a708c16328f2e327c34c4b109acf636c1b5181b) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Slider: the two handles of a range slider have names again, and a new optional `thumbLabels` prop names each handle.

  Before, `<Slider defaultValue={[20, 80]} />` gave both handles no accessible name, so a screen reader said only "slider, 20" and "slider, 80". The slider passed `aria-label={undefined}` to each handle, which overwrote the built-in "Minimum" / "Maximum" label. Now the handles read "Minimum" and "Maximum" by default, `thumbLabels={['Lowest price', 'Highest price']}` sets your own names, and inside a labelled `FormField` a range handle is named by the field label plus its default ("Price Minimum").

### Patch Changes

- [#429](https://github.com/devalok-design/shilp-sutra/pull/429) [`9779eeb`](https://github.com/devalok-design/shilp-sutra/commit/9779eeb41c822b0cf27c7e21ba51bfc52bd4bafe) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - fix(badge): a Badge with both `onClick` and `onDismiss` is now two sibling buttons, not one button inside another; a selectable Badge says whether it is on or off.

  - **Clickable + dismissible:** the outer element used to be a `div role="button"` that contained the remove `<button>`. Screen readers read the whole chip as "Design Remove Design, button", and axe failed it (`nested-interactive`). The outer element is now a plain `<span>` holding a label `<button>` (gets `onClick`) and the remove `<button>` (gets `onDismiss`). Still two Tab stops; Enter/Space on the label fires `onClick`, on the X fires `onDismiss`. If you held a `ref` to this badge and called `.focus()`, or queried `[role="button"]` on its outer element, target the inner label button instead.
  - **Selectable:** `selected` together with `onClick` now sets `aria-pressed` (true/false), so it is announced as "Design, toggle button, pressed". Badges without `selected` get no `aria-pressed`.
  - No visual change.

- [#408](https://github.com/devalok-design/shilp-sutra/pull/408) [`468c4bf`](https://github.com/devalok-design/shilp-sutra/commit/468c4bfe9214926a6651e26983bd01bf5b3da0d3) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Docs: `BulkActionBar` and `ContentCard` now open with a sentence that says what they are for, like every other component doc.

- [#405](https://github.com/devalok-design/shilp-sutra/pull/405) [`75c2d9a`](https://github.com/devalok-design/shilp-sutra/commit/75c2d9aa7d4bd074deafbee8c69d6161ca71ff9f) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - fix(button): a Button with `loading` and `loadingPosition="center"` now keeps its label in the accessible name. Before, the label was hidden with `visibility: hidden`, which also removes it from the accessible name, so screen readers announced only the spinner's "Loading..." and `getByRole('button', { name: /save/i })` found nothing (measured in Chromium). The label is now hidden with `opacity: 0`: same pixels and same layout, and the name is the label plus "Loading...".

- [#417](https://github.com/devalok-design/shilp-sutra/pull/417) [`c7bb56e`](https://github.com/devalok-design/shilp-sutra/commit/c7bb56ebe0ab6301ece68deb66a97de5d2d0936e) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Docs: the charts doc now lists the real props of every chart. Its old example left out the required `xKey` and `yKey`, and it described a data shape the charts do not use.

- [#417](https://github.com/devalok-design/shilp-sutra/pull/417) [`c7bb56e`](https://github.com/devalok-design/shilp-sutra/commit/c7bb56ebe0ab6301ece68deb66a97de5d2d0936e) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Docs: the chat doc now says that every direct child of `MessageList` needs its own `key`.

- [#441](https://github.com/devalok-design/shilp-sutra/pull/441) [`646919a`](https://github.com/devalok-design/shilp-sutra/commit/646919a4cf451b27b30f670eb0406d78e17b3b83) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Docs: ten core components now have accessibility notes and do/don't advice. The Checkbox, Switch and Input docs no longer say that FormField leaves them unconnected, and the Tabs doc puts `orientation` on `Tabs`, where it works.

- [#443](https://github.com/devalok-design/shilp-sutra/pull/443) [`de27aa6`](https://github.com/devalok-design/shilp-sutra/commit/de27aa6a92c859fcd75ba88c9f20aa53b5e92eb2) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Docs: ten more core components have accessibility notes and do/don't advice. The AlertDialog doc now says that Escape closes it, and the Combobox, Textarea, NumberInput, SearchInput and Slider docs describe how FormField connects them.

- [#445](https://github.com/devalok-design/shilp-sutra/pull/445) [`f058ad6`](https://github.com/devalok-design/shilp-sutra/commit/f058ad609ba30831b5a16b85afb4b0fb635e9769) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Docs: ten navigation, menu and toggle components have accessibility notes and do/don't advice. The HoverCard doc no longer recommends links and buttons inside the card, which Tab can't reach, and the NavigationMenu doc no longer says its panels render in a portal.

- [#422](https://github.com/devalok-design/shilp-sutra/pull/422) [`66ca178`](https://github.com/devalok-design/shilp-sutra/commit/66ca1789dd9f168af2c27465ee0511511b45e8e7) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - FilterBar: each FilterSelect dropdown is announced with its filter name

  A screen reader reached a `FilterSelect` trigger and heard only "combobox, All"
  (or the chosen value), never "Status" or "Priority": the trigger is
  `role="combobox"`, which takes no name from its visible text, and nothing else
  named it. axe `button-name` failed on the FilterBar Default, With Multi Select
  and Compact XS stories (2 triggers each). The trigger now carries the filter's
  `label` as its accessible name, so it reads "Status, combobox, All". No visual
  change. `FilterMultiSelect` was already named by its visible label.

- [#414](https://github.com/devalok-design/shilp-sutra/pull/414) [`71a17b0`](https://github.com/devalok-design/shilp-sutra/commit/71a17b0875088589b60be2a77ed2e360d7e94827) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - fix(file-preview): an image preview no longer eats letters typed into a nearby text field.

  ImagePreview listened for `f`, `+`, `-`, `=` and `0` on the whole document whenever the pointer rested over the image, and cancelled them. Typing "fix the font size" into a comment box with the mouse over the preview produced "ix the ont size" and flipped the image in and out of fullscreen. Shortcuts now skip keys typed into an input, textarea, select or editable element, and hover counts only while nothing else on the page has focus. With focus inside the preview (its toolbar), or hovering an idle page, `+ - 0 f` work as before.

- [#406](https://github.com/devalok-design/shilp-sutra/pull/406) [`9bb2641`](https://github.com/devalok-design/shilp-sutra/commit/9bb2641392d678a0d6cb5550604855ac3a4c160f) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - fix(markdown-viewer): stop inline code rendering a `node="[object Object]"` attribute

  The `code` renderer spread every react-markdown prop onto the DOM `<code>`, including `node` (the syntax-tree object). Every inline code span in a `MarkdownViewer` therefore carried `node="[object Object]"` in the HTML (and React warned about it in development). The renderer now drops `node` before spreading. Nothing changes visually.

- [#447](https://github.com/devalok-design/shilp-sutra/pull/447) [`77407c3`](https://github.com/devalok-design/shilp-sutra/commit/77407c3a267869c82523f6d0082f2f06be475545) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Menubar: with a menu open, ArrowRight and ArrowLeft now open the next or previous menu (wrapping at the ends), as the WAI-ARIA menubar pattern requires. Before, pressing ArrowRight from the open "File" menu closed it, moved focus to the "Edit" trigger and left no menu open (0 open menus 1.2 s later, measured in Chromium). The menu closing with its exit animation was still mounted, treated the new menu taking focus as a focus-outside, and closed the whole menubar. Only the open menu can close the menubar now.

- [#451](https://github.com/devalok-design/shilp-sutra/pull/451) [`2b35793`](https://github.com/devalok-design/shilp-sutra/commit/2b35793924b158010e1a737329df831ced3f0383) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - `MultiProgressRing`: screen readers now hear each ring and its value. Before, the SVG was a `group` named "Progress rings" with nothing inside it in the accessibility tree, so a screen reader announced the name and no values. Each ring is now a `progressbar` with `aria-valuenow`, `aria-valuemin`, `aria-valuemax` and the ring's `label` as its name (an unlabelled ring is called "N% progress", like a single `ProgressRing`). Nothing changes on screen: the story renders pixel-identical.

- [#413](https://github.com/devalok-design/shilp-sutra/pull/413) [`c57a0d3`](https://github.com/devalok-design/shilp-sutra/commit/c57a0d313bdb4a6291ac224d044cb45407a8bb13) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Docs: `OAuthButton` documents `variant`, `lastUsedLabel` and `lastUsedSlot`. It no longer describes provider background colours, which the component stopped drawing, and marks `appearance` as deprecated.

- [#452](https://github.com/devalok-design/shilp-sutra/pull/452) [`c0f5832`](https://github.com/devalok-design/shilp-sutra/commit/c0f5832db50a71e55dbae62f0f0d9ead4fcabd74) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Content no longer runs past the screen or its container on a 390 px phone, and the NotificationCenter popover stays inside the window. Desktop layouts at 1280 px are pixel-identical.

  - **Pagination**: `PaginationContent` wraps onto a second line (centred) instead of overflowing. `PaginationNav` with `siblingCount={2}` needed 436 px and pushed the page sideways; it now fits.
  - **DateRangePicker** with `presets`: in the phone bottom sheet (below `sm`) the presets become a wrapping chip row above the calendar, and multiple months stack. Before, the sheet held 696 px of content in 390 px and cut off Saturday. DOM and Tab order are unchanged.
  - **NotificationCenter**: the popover caps its height at `--radix-popover-content-available-height` (8 px collision padding) and the list scrolls inside. Before, with the bell mid-page in a 1280x800 window, the panel ran 117-133 px off the window.
  - **TopBar**: with a `TopBar.Center` zone, the centre column now gives up width first (`1fr minmax(0,auto) 1fr`, children capped at `max-w-full`). Before, a 320 px search made the page 516 px wide on a 390 px phone and pushed the avatar off screen. The avatar trigger is `rounded-pill`, so its focus ring is round.

- [#442](https://github.com/devalok-design/shilp-sutra/pull/442) [`082c2ac`](https://github.com/devalok-design/shilp-sutra/commit/082c2ac62e2325bf5cf07c9b499ac287856f2df1) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - A screen reader now announces the question above a set of radio buttons. `RadioGroup` inside a `FormField` had no accessible name; it now takes the field's `<Label>` through `aria-labelledby`. An `aria-label` or `aria-labelledby` you pass still wins. No API change.

- [#424](https://github.com/devalok-design/shilp-sutra/pull/424) [`376bf1b`](https://github.com/devalok-design/shilp-sutra/commit/376bf1b32c70c21d929ef4308f89bd7443ea9482) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - RichChatInput: each composer can carry its own screen-reader name

  The composer box is a `role="region"` landmark hard-labelled "Message
  composer". With several on one page (a thread reply plus a new-message box, or
  the Storybook All Variants story) screen-reader users got a landmark list of
  identical "Message composer" entries and could not tell them apart (axe
  `landmark-unique`). `aria-label` / `aria-labelledby` passed to RichChatInput
  landed on the role-less outer wrapper, where they named nothing.

  They now name the composer region; `aria-labelledby` wins when both are given.
  With neither, the name stays "Message composer", so existing pages are
  unchanged. Types are unchanged (both were already accepted via
  `HTMLAttributes`); the props are now documented.

- [#404](https://github.com/devalok-design/shilp-sutra/pull/404) [`5b56861`](https://github.com/devalok-design/shilp-sutra/commit/5b568611643d1d643189ce19d1c5ab40902e3aed) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - fix(sheet): `SheetContent` now passes `onEscapeKeyDown`, `onPointerDownOutside`, `onInteractOutside`, `onOpenAutoFocus` and `onCloseAutoFocus` to Radix. Before, they were spread onto the inner animated `div` and silently ignored: `onEscapeKeyDown={(e) => e.preventDefault()}` did not stop Escape from closing the sheet, and `onOpenAutoFocus` was never called. A sheet holding unsaved edits can now block closing, and focus can be redirected on open and close, as with `DialogContent`. DOM props (`data-*`, `aria-*`, `id`, `style`) still land on the content element.

- [#446](https://github.com/devalok-design/shilp-sutra/pull/446) [`60b7085`](https://github.com/devalok-design/shilp-sutra/commit/60b70854746b0f4600543f971185d8436fc072ac) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Sheet: the panel no longer slides in from off-screen when the operating system asks for reduced motion.

  Before, `SheetContent` slid the full panel width (`x: 100%` to `0`) even with `prefers-reduced-motion: reduce`, because it was not wrapped in `MotionPreference` the way `DialogContent` is. Now it follows the OS setting by default: under reduced motion the panel appears in place and only the backdrop fades. A mounted `MotionProvider` still decides, including `reducedMotion={false}`.

- [#449](https://github.com/devalok-design/shilp-sutra/pull/449) [`4ea39b4`](https://github.com/devalok-design/shilp-sutra/commit/4ea39b4071d4cbf94f1f990a9b6e19b1a3cc0eb5) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - `Stepper`: choosing a completed step with the keyboard no longer loses focus. Before, pressing Enter on a completed step made it the current step, its `<button>` was replaced by plain content, and focus fell to `<body>` (measured in the Clickable story: `document.activeElement` was `body` after Enter). Focus now moves to that step's list item, which a screen reader announces as "Step 1: Account, current". The list item gets `tabIndex={-1}` (not in the Tab order) and the same focus ring the step button already had, shown for keyboard focus only. Mouse clicks show no ring, and nothing changes at rest.

- [#450](https://github.com/devalok-design/shilp-sutra/pull/450) [`5fcbcf9`](https://github.com/devalok-design/shilp-sutra/commit/5fcbcf9a81df49cf758b589d12f4189ac05b15f9) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - `Toaster`: toasts close on time again after a keyboard user leaves them with Tab. Before, pressing Alt+T (the toast hotkey) and then Tab out left the toast on screen indefinitely (still there 13 s later with the default 5 s duration), because sonner pauses timers while its list is expanded and collapses it only on mouseleave or Escape. The wrapper now collapses the list when focus leaves it and the pointer is not over it, so the toast closed at about 5 s in the same test. Hovering still pauses, and Escape still resumes. Nothing changes on screen.

## 0.62.0

### Minor Changes

- [#407](https://github.com/devalok-design/shilp-sutra/pull/407) [`cb79205`](https://github.com/devalok-design/shilp-sutra/commit/cb7920553557d40f5802c1b16e6bd39444996179) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - DataTable: `stickyHeader` now sticks. Before, the header scrolled away inside every scroll box (measured in the StickyHeader story: after scrolling the rows 200px the header sat 200px above the box's top edge; now 0px), because Table's own `overflow-auto` wrapper was the header's scrollport and never scrolled vertically. That wrapper is now the single scroll box: pass `maxHeight` with `stickyHeader` to get it. `stickyHeader` without `maxHeight` keeps today's layout (no new height cap). With `virtualRows`, the wrapper replaces the old outer scroll div at the same height (600px default), and the horizontal scrollbar now sits at the visible bottom of the box instead of below the last row.

  Table: new optional `containerProps` and `containerRef` for the scroll wrapper `<div>` (className and style merge in), so a plain Table can be its own vertical scroller with a sticky header.

- [#432](https://github.com/devalok-design/shilp-sutra/pull/432) [`c326448`](https://github.com/devalok-design/shilp-sutra/commit/c32644828b90d839ee3e0700a384708c5431c3b9) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - DatePicker: date-only values, quick picks with real dates, an inline "Due 24 Jul 2026" trigger, time zone and Monday start

  For a person using the app: a due date can now be picked from quick picks that
  show the day they mean ("Next Monday Mon 28 Dec"), the date reads day first
  ("Due 24 Jul 2026 · 155 days overdue"), and the week can start on Monday.

  New optional DatePicker props (defaults unchanged, so existing pickers look
  and behave the same):

  - `valueType="string"`: value in and out is a `'YYYY-MM-DD'` day, with
    `onChange(value: string | null)` and string `minDate`/`maxDate`. The day never
    shifts with the device's time zone: a browser in Los Angeles and one in
    India both get `'2026-07-24'` back for 24 Jul (tested with the device zone set
    to America/Los_Angeles and America/New_York).
  - `timeZone`: what "today" is for the presets, `showRelative` and the calendar's
    today marker. At 01:30 IST on 27 Dec, `timeZone="Asia/Kolkata"` makes Today
    27 Dec; the device default would say 26 Dec on a UTC server.
  - `presets="forward"` (Today, Tomorrow, Next Monday, In 1 week, In 2 weeks,
    Next month = same date next month) or your own `{ label, get(today) }[]`.
    Each row shows its real date; a preset outside min/max is disabled. The list
    is one Tab stop, with ArrowUp/ArrowDown inside it.
  - `clearable`: a "Clear date" action that calls `onChange(null)`.
  - `trigger="inline"`, `prefix` and `showRelative`: a line of text such as
    "Due 24 Jul 2026 · 155 days overdue" (red when overdue, amber within 3 days).
  - `displayFormat`: a pattern with fixed English month names, so September
    prints "Sep" (Intl's en-IN and en-GB now print "Sept"), or a function of the
    `'YYYY-MM-DD'` day.
  - `weekStartsOn` (0 = Sunday, the default; 1 = Monday), also on CalendarGrid,
    which gains a `today` prop.

  New exports: date-only helpers from `@devalok/shilp-sutra/ui/lib/date-utils`
  (`todayIn`, `addDays`, `addMonths`, `nextWeekday`, `weekdayOf`, `diffDays`,
  `relativeLabel`, `formatDateOnly`, `formatDMY`, `isDateOnly`, `parseDateOnly`,
  `toDateOnly`, type `DateOnly`; no date-fns needed), and `FORWARD_DATE_PRESETS`,
  `DatePreset`, `DatePickerStringProps` from `composed/date-picker`.

  One small behaviour change: reopening a DatePicker now shows the month of the
  chosen date, where it used to show the last month browsed, so focus lands on
  the chosen day.

- [#393](https://github.com/devalok-design/shilp-sutra/pull/393) [`04631d0`](https://github.com/devalok-design/shilp-sutra/commit/04631d05a3b169ef3f3f2209136076b8a6b87ac9) Thanks [@bastitva0-blip](https://github.com/bastitva0-blip)! - IconButton: add `size="xs"`

  `IconButton` stopped at `sm`, though `Button` has had `size="icon-xs"` (28px)
  all along, and the `Table` JSDoc already showed `<IconButton size="xs">` for row
  actions, which did not type-check. `size="xs"` now maps to `icon-xs` and, like
  `sm` and `md`, keeps the 44px touch target through an invisible `::before`.

- [#386](https://github.com/devalok-design/shilp-sutra/pull/386) [`a82781b`](https://github.com/devalok-design/shilp-sutra/commit/a82781b4c5aba8631f0b2a48e851539b3d5f557a) Thanks [@bastitva0-blip](https://github.com/bastitva0-blip)! - Popover: `responsive={false}` keeps the anchored popover below 768px

  `PopoverContent` turns into a bottom sheet titled "Options" on viewports under
  768px, and there was no way to stop it. It now takes `responsive`, the same
  prop `DialogContent` and `SheetContent` have: leave it out (or pass `true`) for
  the current behaviour, pass `false` to render the anchored popover at every
  width. `PopoverContentProps` gains the optional prop; nothing else changes.

  ```tsx
  <PopoverContent responsive={false}>…</PopoverContent>
  ```

### Patch Changes

- [#387](https://github.com/devalok-design/shilp-sutra/pull/387) [`a20603a`](https://github.com/devalok-design/shilp-sutra/commit/a20603a1cda388def5950ba9399e5f64b2cbcaae) Thanks [@bastitva0-blip](https://github.com/bastitva0-blip)! - `AlertDialogAction` and `AlertDialogCancel` no longer override a Button wrapped with `asChild`

  Both slots applied a full button recipe through `cn()`. With `asChild`, those
  classes reached the wrapped `<Button>` as `className` and won the
  tailwind-merge, so `<AlertDialogCancel asChild><Button variant="soft" color="neutral">`
  rendered as an outline button and `<AlertDialogAction asChild><Button color="error">`
  rendered accent blue. The docs recommend exactly that pattern.

  With `asChild` the slots now pass on only the `className` you give them, so the
  Button's `variant`, `color` and `size` apply as written. Without `asChild`
  nothing changes.

- [#436](https://github.com/devalok-design/shilp-sutra/pull/436) [`bee8d65`](https://github.com/devalok-design/shilp-sutra/commit/bee8d65d792404cbb19b6160d23112e7b845a1dd) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - `Badge.Group` was undefined at runtime in the built package (0.60.0), so any screen rendering `<Badge.Group>` crashed with React error [#130](https://github.com/devalok-design/shilp-sutra/issues/130) although types passed. It now renders. Importing `BadgeGroup` from `ui/badge-group` or the root is unchanged.

- [#430](https://github.com/devalok-design/shilp-sutra/pull/430) [`d1ffada`](https://github.com/devalok-design/shilp-sutra/commit/d1ffada4e767f181c706e8df4cc8644a1acd57bd) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - DatePicker, DateRangePicker, DateTimePicker: the calendar works with the keyboard and reads as weeks

  Opening a picker now puts focus on the selected day (or today) instead of the
  "Previous month" button, and the calendar is one Tab stop instead of one per
  day (March 2026 went from 32 Tab stops in the grid, the grid itself plus 31
  days, to 1). Arrow keys move by day and week and carry on into the next or
  previous month without losing focus; before, crossing a month edge changed the
  month and dropped focus. New keys: PageUp/PageDown move a month,
  Shift+PageUp/PageDown a year. Home/End now go to the start/end of the week
  (they went to the start/end of the month), the usual calendar convention.
  Disabled days are skipped instead of stopping the arrow. Days get the house
  focus ring (they had none).

  For screen readers: every week is a `role="row"` with the weekday headers in a
  row of their own, so the grid is read as a table of weeks (axe
  `aria-required-children` / `aria-required-parent`, both critical, are gone).
  Weekday headers say "Sunday", not "Su"; today is `aria-current="date"`; the
  invisible days of the neighbouring months are hidden; the month title is
  announced as "March 2026, switch to month/year view" instead of only
  "Switch to month/year view"; and each picker's popover is named ("Choose a
  date", "Choose a date range", "Choose a date and time"), fixing axe
  `aria-dialog-name` on the open picker.

  No API change and no change to how the calendar looks. The week still starts
  on Sunday.

- [#394](https://github.com/devalok-design/shilp-sutra/pull/394) [`cc3fa29`](https://github.com/devalok-design/shilp-sutra/commit/cc3fa2961c8e779b0ec76c5b24adc22603958ccf) Thanks [@bastitva0-blip](https://github.com/bastitva0-blip)! - `Card interactive` no longer lifts on hover

  An interactive Card rose 3px on hover (`whileHover={{ y: -3 }}`), which the
  Devalok product-UI rules ban outright ("no movement on hover") and which
  `check_slop` itself flags as `hover-lift`. The transform lived inside the
  package, so consumers could not remove it.

  The card now stays put on hover. What remains is what those rules ask for: the
  tonal hover (`surface-panel-hover`), the press scale on tap, and the pointer
  cursor. **Visual change:** every `<Card interactive>` stops moving on hover.

- [#412](https://github.com/devalok-design/shilp-sutra/pull/412) [`3a316de`](https://github.com/devalok-design/shilp-sutra/commit/3a316de7bad7f25861bcb0a81faf1ece90dc6418) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - fix(chat): typing in Hindi, Japanese or any IME script no longer sends half a word, and the message box shows where the cursor is.

  - **IME Enter:** on a keyboard that composes words (Hindi, Marathi, Japanese, Chinese), Enter picks the suggested word. MessageInput treated that Enter as Send, so "नमस्" went out before the word was finished. MessageInput and the `Message.EditableBody` edit box now ignore keys while a composition is active (`isComposing`, or `keyCode 229` on Safari); Escape during composition closes the suggestion list instead of cancelling the edit.
  - **Focus:** the textarea strips its outline and the bordered wrapper had no focus style, so a keyboard user could not see the field was focused (measured: outline none, wrapper box-shadow none). The wrapper now shows the house ring (accent-9, 2px, offset 2, as Input) while the textarea has focus; focusing the Send button does not ring the whole box.

- [#437](https://github.com/devalok-design/shilp-sutra/pull/437) [`84bf73c`](https://github.com/devalok-design/shilp-sutra/commit/84bf73c95ffec286f9528f9b83bcdffe8817ded4) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Collapsible no longer throws `node.getAnimations is not a function` where the Web Animations API is missing (jsdom test environments, Safari before 13.1). It treats such a node as settled.

- [#388](https://github.com/devalok-design/shilp-sutra/pull/388) [`a03c0f6`](https://github.com/devalok-design/shilp-sutra/commit/a03c0f69dc2f8fe2183ce7903440becc929e2cb5) Thanks [@bastitva0-blip](https://github.com/bastitva0-blip)! - Combobox: Enter selects the single remaining match

  Typing until one option was left and pressing Enter did nothing; the user had to
  press ArrowDown first. Now, when nothing is highlighted and the search has
  narrowed the list to exactly one selectable option, Enter selects it (in
  `multiple` mode it toggles it, like any other selection). A highlighted option
  still wins, and Enter still does nothing while several options match or the
  only match is disabled.

- [#402](https://github.com/devalok-design/shilp-sutra/pull/402) [`9c45906`](https://github.com/devalok-design/shilp-sutra/commit/9c4590695f0262dd133b1fd4818bad950a70009e) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Docs: every component doc now opens with a sentence that says what the component is for. The same sentence is the component's `description` in `mcp-manifest.json`. The component index in `llms.txt` now lists names and paths only, plus deprecation notes, to stay within its size limit. Removed the doc for `Chip`, which was deleted in an earlier release (use `Badge`), and corrected the import path for `StatFlash`, which is exported from `@devalok/shilp-sutra/ui`.

- [#382](https://github.com/devalok-design/shilp-sutra/pull/382) [`224eea5`](https://github.com/devalok-design/shilp-sutra/commit/224eea59695d3fcb493467dbc689c5bc8050c826) Thanks [@bastitva0-blip](https://github.com/bastitva0-blip)! - Recipes: the font families match `semantic.css`

  `customize-brand.md` said the display font was Ranade and the mono font was
  JetBrains Mono. The tokens say otherwise: `--font-display` is Manrope (falling
  back to Inter), Ranade is `--font-accent`, and `--font-mono` is a system stack
  (`"SF Mono", "Fira Code", monospace`) with no bundled file. The recipe now
  lists all five font variables (`--font-sans`, `--font-body`, `--font-display`,
  `--font-accent`, `--font-mono`) with their real values.
  `install-next-app-router.md` had the same Ranade-for-headings claim in its
  Geist note and its "verify it worked" checklist. No code changes.

- [#410](https://github.com/devalok-design/shilp-sutra/pull/410) [`55defef`](https://github.com/devalok-design/shilp-sutra/commit/55defefbaf9792928f395788e53b8a57fe74b22e) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - DataTable keyboard access. Rows with `onRowClick` could only be clicked with a mouse: they were not in the tab order and ignored the keyboard. They are now Tab stops with the same row-level focus ring as `TableRowLink` (2px accent-9 outline inset), and Enter or Space on the focused row calls `onRowClick` once (held-key repeats ignored; keys pressed in an inner checkbox, button, link or input are left to that control). The global search input, in the toolbar and standalone, showed no focus at all (`outline-hidden` with no replacement); it now shows Input's 2px accent-9 `focus-visible` ring with a 2px offset, and looks the same as before at rest.

- [#433](https://github.com/devalok-design/shilp-sutra/pull/433) [`635a577`](https://github.com/devalok-design/shilp-sutra/commit/635a577cba1b0c12b043f1460bd3e7cfab314450) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - fix(data-table): keyboard focus stays on the expand button and the row checkbox after you toggle them

  Before: focusing a row's expand button (or its selection checkbox) and pressing Enter/Space toggled the row, then focus fell to `<body>`, so a keyboard user lost their place and had to Tab from the top of the page. Measured in Chromium: `document.activeElement` after Enter on the expand button was `BODY`; now it is the same `BUTTON` (aria-expanded="true").

  Cause: the built-in `_select` and `_expand` column definitions were rebuilt on every render. `flexRender` mounts a function `cell` as a React component, so a new function each render was a new component type, and React replaced the control's DOM node on every re-render. Both column definitions are now memoized. The same remount also made the `VirtualizedExpandable` Storybook interaction test click a detached button and fail in Chromatic.

- [#400](https://github.com/devalok-design/shilp-sutra/pull/400) [`fd73a8c`](https://github.com/devalok-design/shilp-sutra/commit/fd73a8cc6df89c9ee14213f0d1ed76a5479a76b4) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Docs: replace links to the retired public Storybook with the component pages on shilp-sutra.devalok.in, and stop pointing install guides at the hosted MCP, which is offline. The Next.js App Router guide now names component docs that exist. No code changes.

- [#439](https://github.com/devalok-design/shilp-sutra/pull/439) [`5aa5282`](https://github.com/devalok-design/shilp-sutra/commit/5aa5282410cf7a5f6d414d86222bcbe6abc02be7) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - fix(file-upload): accept a file that arrives without a type when its extension matches

  Before: `accept="image/*"` refused an iPhone `.heic` photo with "is not an accepted file type" wherever the system gives the file an empty `type`, as Windows and some Android pickers do. When `type` is empty, the extension now decides. A file that has a type is checked exactly as before, and an unknown extension is still refused.

- [#435](https://github.com/devalok-design/shilp-sutra/pull/435) [`623accc`](https://github.com/devalok-design/shilp-sutra/commit/623accc7de95350addf7bf1cd070ff9e7301429d) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Keyboard focus rings are no longer cut off or hidden in nine components

  A sweep of every story at 1280 px and 390 px measured each focus ring against
  the containers that clip it and the neighbours that paint over it.

  - **TreeView:** nested rows draw their ring inside the row (`ring-inset`). The
    collapse wrapper's `overflow-hidden` cut 2 px off the top, left and right.
  - **Collapsible:** `CollapsibleContent` clips only while its height animates.
    Once settled open it no longer cuts the 4 px ring of a field flush against its
    edge (seen in FormSection). Content mounted already open settles on its first
    frame.
  - **FilePreview** (audio): the volume slider's wrapper stops clipping while it
    holds focus, so the handle's ring (3 px cut before) shows in full.
  - **ScheduleView:** event blocks draw their ring inside the block, like the slot
    buttons already did. An event in the first hour lost the ring's top 2 px.
  - **AvatarGroup:** the focused avatar now comes in front. An inline `z-index`
    beat the existing `focus-visible:z-30`, so the neighbour painted over the ring;
    the stack order now goes through a CSS variable. The same dead class meant
    `hover:z-30` never applied either; hovered avatars now come in front too.
  - **ButtonGroup** (attached): a focused button gets a 2 px halo in the ring-offset
    colour outside its ring, so the ring stays visible where it lands on a
    same-colour neighbour (accent ring on accent fill was 1:1, now 5.4:1 against
    the halo).
  - **AlertDialogFooter, DialogFooter, SheetFooter:** the stacked phone layout gets
    an 8 px gap (`gap-ds-03` replaces `sm:space-x-ds-03`, same 8 px in the row
    layout). The buttons touched, so the focused one's ring ran into or under its
    neighbour. This is the one change visible without focus: stacked footer
    buttons below 640 px are 8 px apart.

  Measured on these components' stories: focus stops with a clipped ring 140 to 12
  (the 12 are TreeView rows hidden inside collapsed groups, a separate issue);
  stops whose ring a neighbour hides or swallows 275 to 0.

- [#384](https://github.com/devalok-design/shilp-sutra/pull/384) [`d92082e`](https://github.com/devalok-design/shilp-sutra/commit/d92082e33a24cd63fe9cebd6462d2c3c1c39819a) Thanks [@bastitva0-blip](https://github.com/bastitva0-blip)! - Fonts: licence files now ship next to the font files

  `fonts/` shipped Inter, Manrope and Ranade with no licence text. It now carries
  `OFL-Inter.txt` and `OFL-Manrope.txt` (SIL Open Font License 1.1, with the
  copyright lines embedded in the shipped files) and `LICENSES.md`, which maps
  each file to its licence and records Ranade's Indian Type Foundry notice and
  terms URL. No font files or CSS changed.

- [#392](https://github.com/devalok-design/shilp-sutra/pull/392) [`da0e820`](https://github.com/devalok-design/shilp-sutra/commit/da0e8207d6e6664adcc3b2364d89f939b72fbf8b) Thanks [@bastitva0-blip](https://github.com/bastitva0-blip)! - `IconProvider stroke` now reaches the icons components draw for themselves

  An app-wide `<IconProvider stroke="light">` lightened the `<Icon>`s a consumer
  rendered directly, but the glyphs inside Button, IconButton, SidebarTrigger and
  the RadioGroup indicator stayed at the regular stroke. Button (and TopBar,
  BottomNavbar) wrap their content in their own `IconProvider` to set the icon
  size, and a provider replaced the whole context, so the stroke was reset.

  - `IconProvider` now inherits whatever it leaves unset from the provider above
    it. A provider that sets only `size` keeps the outer `stroke`, and the other
    way round. Values it does set still win.
  - The RadioGroup indicator follows an ancestor provider's stroke. Without one it
    keeps the current weight.
  - `SidebarTrigger` renders its `children` in place of the default glyph; before,
    children were dropped.

- [#385](https://github.com/devalok-design/shilp-sutra/pull/385) [`9a2a3fe`](https://github.com/devalok-design/shilp-sutra/commit/9a2a3fe705de756fbb042fb6717baf27e6e2c5b7) Thanks [@bastitva0-blip](https://github.com/bastitva0-blip)! - llms.txt and the bundled skill name the semantic surface tokens

  The `llms.txt` hard rule told agents to put cards on `bg-surface-2` and pages
  on `bg-surface-1`. Those numeric names are deprecated, and the pre-publish
  audit rejects them in component source. The rule now says `bg-surface-panel`
  for cards, `bg-surface-base` for the page and `bg-surface-overlay` for
  overlays. The skill's "Adding a component" step had the same `bg-surface-2`,
  plus `text-foreground` and `border-border-default`, which are not tokens. It
  now uses `text-surface-fg`, `bg-surface-panel` and `border-surface-border`.
  No code changes.

- [#399](https://github.com/devalok-design/shilp-sutra/pull/399) [`13dc837`](https://github.com/devalok-design/shilp-sutra/commit/13dc837c2fab5cb576066737948375f0423429a5) Thanks [@bastitva0-blip](https://github.com/bastitva0-blip)! - **NotificationCenter: row dividers render again.** Each row sits alone inside its own animation wrapper, so the row's `last:border-b-0` matched every row and no divider was ever drawn. The last-row check now lives on the wrapper, so every row but the last in each group keeps its `border-b`. In `recede`, adjacent unread rows (light) and adjacent read rows (dark) are separated again instead of merging into one block.

- [#391](https://github.com/devalok-design/shilp-sutra/pull/391) [`c49bbca`](https://github.com/devalok-design/shilp-sutra/commit/c49bbca6c6c2851ab33bf9cc1a40db702b0df816) Thanks [@bastitva0-blip](https://github.com/bastitva0-blip)! - NumberInput: the stepper buttons clamp to `min`/`max` instead of doing nothing

  With `value={8} max={10} step={5}`, the increment button was enabled (8 < 10)
  but a click did nothing, because 13 is past `max` and the step was dropped. The
  same happened at the bottom with decrement. A step that would pass a bound now
  lands on it (8 → 10), the same as native `stepUp()` and as the clamping
  already applied to typed input.

- [#381](https://github.com/devalok-design/shilp-sutra/pull/381) [`a0a026b`](https://github.com/devalok-design/shilp-sutra/commit/a0a026b8d335102440bde3253415ab65094cefa3) Thanks [@bastitva0-blip](https://github.com/bastitva0-blip)! - README: `@tabler/icons-react` is listed as a required peer

  The package README listed `@tabler/icons-react` under optional peers, but
  `package.json` declares it required (it is not in `peerDependenciesMeta`) and
  most components import it for their own icons, `Button` included. It now sits
  in the Required table next to `react`, `react-dom`, `tailwindcss` and
  `framer-motion`. No code changes.

- [#390](https://github.com/devalok-design/shilp-sutra/pull/390) [`d472efa`](https://github.com/devalok-design/shilp-sutra/commit/d472efa45efa3a02f5c4243f5917b13a417cf67d) Thanks [@bastitva0-blip](https://github.com/bastitva0-blip)! - SearchInput: clearing keeps focus in the field

  The clear button unmounts as soon as `value` is empty, and it took focus with
  it, so a keyboard user who pressed it landed on `<body>` and had to tab back
  from the top of the page. After `onClear` runs, focus now moves to the input.

- [#438](https://github.com/devalok-design/shilp-sutra/pull/438) [`dce858a`](https://github.com/devalok-design/shilp-sutra/commit/dce858a75f5430a1118f2ed85c613cdf8678e3a7) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - fix(segmented-control): segments wrap instead of running past a narrow container

  Before: the control was `inline-flex w-fit` with no upper width, so four options in a 296px phone card ran past its right edge, and a surrounding CSS grid grew to match and pushed the page off screen. Seen on the BharatTools print sheet page at 360px wide. Now it is capped at its parent and extra segments move to a second row. Controls that already fit look the same, and `fullWidth` is unchanged.

- [#380](https://github.com/devalok-design/shilp-sutra/pull/380) [`4326261`](https://github.com/devalok-design/shilp-sutra/commit/432626194ca9ff7e8847178e6f718524b2706fd2) Thanks [@bastitva0-blip](https://github.com/bastitva0-blip)! - `SidebarTrigger` now tells assistive technology what it controls and whether it is open

  The trigger toggled the sidebar but exposed neither its state nor its target.
  It now sets `aria-expanded` (the mobile sheet's state on mobile, the panel's on
  desktop), `aria-controls` pointing at the sidebar panel, and
  `aria-keyshortcuts="Control+B Meta+B"` for the built-in shortcut. Pass
  `aria-label` to change the "Toggle Sidebar" name and `aria-keyshortcuts` to
  change the hint. `useSidebar()` also returns the panel's `sidebarId`.

- [#411](https://github.com/devalok-design/shilp-sutra/pull/411) [`e97a04a`](https://github.com/devalok-design/shilp-sutra/commit/e97a04a2880c925199ce6f99194608163fda1d11) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - fix(slider): a disabled Slider now looks disabled, and inside a FormField the error, description and required state are announced on the thumb a screen reader focuses.

  - **Disabled:** the `disabled:` variants targeted spans that never match, so a disabled Slider rendered at full strength (measured root opacity 1, thumb `pointer-events: auto`). The Root now dims with `data-[disabled]:opacity-action-disabled` (measured 0.45) and the thumb drops pointer events, so it no longer shows the hover lift.
  - **FormField wiring:** `aria-invalid`, `aria-describedby` and `aria-required` sat on the Radix Root span, which is not focusable. They now go on each `role="slider"` thumb (every thumb of a range), so focusing the thumb reads "invalid, Pick a budget above 60". An explicit `aria-describedby` / `aria-required` / `aria-invalid` passed to Slider moves to the thumbs too.

- [#389](https://github.com/devalok-design/shilp-sutra/pull/389) [`49f5a49`](https://github.com/devalok-design/shilp-sutra/commit/49f5a49291b295e1aaf66c659ec138f50c80fd57) Thanks [@bastitva0-blip](https://github.com/bastitva0-blip)! - TreeView: arrow keys work when you pass a callback ref

  `TreeView` read its DOM node through the forwarded `ref`. A callback ref has no
  `.current`, so with one attached every navigation key (arrows, Home, End) did
  nothing. TreeView now keeps its own ref and forwards the node to yours, whether
  it is a callback or an object ref.

## 0.61.1

### Patch Changes

- [#370](https://github.com/devalok-design/shilp-sutra/pull/370) [`f5ef44f`](https://github.com/devalok-design/shilp-sutra/commit/f5ef44ffe67f5ec69d21ca5392292ff219356fa7) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Consent: PostHog's keys no longer survive a withdrawal

  After a visitor withdrew Analytics, PostHog's `ph_<key>_posthog` cookie and
  its `__ph_opt_in_out_*` and `session_registered_properties` localStorage keys
  were still there after the reload. The engine cleared storage first and only
  then called the loader's `withdraw()`, and PostHog's opt-out writes those keys
  back. Nothing removed them on later page loads either.

  - On withdrawal the engine now runs every loaded vendor's `withdraw()` first
    and clears the withdrawn category's cookies and storage after it.
  - Every page load sweeps the keys of each category that is denied or not yet
    chosen, so leftovers from a withdrawal or an older version also go.
  - `posthogLoader` declares all of PostHog's keys: `ph_*` cookies on the host
    and parent domains, and localStorage / sessionStorage keys starting with
    `ph_`, `__ph_` or `session_registered_properties`.

## 0.61.0

### Minor Changes

- [#366](https://github.com/devalok-design/shilp-sutra/pull/366) [`a45f7a6`](https://github.com/devalok-design/shilp-sutra/commit/a45f7a6a4c74eb00037010436ab7f8bfe57241e4) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Add cookie consent: a headless engine plus a banner and preferences dialog

  New subpath `@devalok/shilp-sutra/composed/consent` (React) and
  `@devalok/shilp-sutra/composed/consent/engine` (framework-free, server-safe).
  A port of devalok.in's consent gate so every site built on Shilp Sutra gets the
  hard parts right once.

  - **Nothing non-essential loads before consent.** Built-in loaders for Google
    Tag Manager (`gtmLoader`), gtag.js / GA4 (`gtagLoader`) and PostHog
    (`posthogLoader`) run only after the visitor allows their category. GTM
    waits for both categories unless `containerGatesTags` says every tag in the
    container carries a consent requirement.
  - **Google Consent Mode v2** defaults to denied before any loader:
    `analytics_storage` follows Analytics; `ad_storage`, `ad_user_data` and
    `ad_personalization` follow Marketing.
  - **devalok.in's cookie format, one choice per site:**
    `dv_consent=<version>.a<0|1>.m<0|1>.<unix seconds>`, 180 days, `Path=/`,
    `SameSite=Lax`, `Secure` on https, host-only. It is deliberately not shared
    across subdomains: an Accept on one site would enable tools another site
    never disclosed. Raising `version` asks everyone again; a malformed or
    old-version cookie counts as no choice.
  - **Only the categories a site uses.** A category no loader collects under has
    no row or switch, and Accept all does not grant it.
  - **Withdrawal** deletes that category's cookies (host and parent domains) and
    localStorage / sessionStorage keys, stops the vendor (PostHog: stop recording,
    opt out), and reloads.
  - **UI** reuses Banner, Dialog, Switch, Button, Badge and Link. Default strings
    are devalok.in's wording verbatim; per-category vendor lines are a
    `categoryCopy` prop (`DEVALOK_IN_CATEGORY_COPY` ships devalok.in's own).
    Reopen preferences with `openConsentPreferences()`, `useConsentPreferences()`
    or any `[data-consent-open]` element.
  - **SSR-safe**: no browser API at import or during a server render; the banner
    never appears in server HTML.

  Additive only — no existing export changes.

- [#308](https://github.com/devalok-design/shilp-sutra/pull/308) [`2800bd0`](https://github.com/devalok-design/shilp-sutra/commit/2800bd0fe7ad14b845a633dbf8fc7b8e8cb120dd) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Ship the `Updated Components` design pass as drawn

  Everything Yogin and Goutham specified on the Figma `Updated Components` page,
  ported to code. A visual before/after of all twelve proposals — light and dark
  side by side — is on the `Decisions — 2026-09-05` page of the library file.

  **NotificationCenter gains `recede`, and it is the new default.** Instead of
  unread stepping forward with an accent wash, read rows step _back_: unread keeps
  the plain ground, read takes a grey, and every row gets a divider.

  `unreadStyle` keeps its existing three values untouched — `tint`, `strong` and
  `none` behave exactly as before, so an app that picked one explicitly is
  unaffected. `recede` is added alongside them and becomes the default, so apps on
  the default move to the new design.

  Measured against the overlay the list sits in:

  |        | rest                                      | hover                                  |
  | ------ | ----------------------------------------- | -------------------------------------- |
  | unread | `surface-base` — 1.000 light / 1.111 dark | `accent-3` — 1.244 / 1.040             |
  | read   | `neutral-2` — 1.090 light / 1.000 dark    | `surface-panel-active` — 1.230 / 1.445 |

  Two of those are 1.000:1 by design — in light the unread row is the same white
  as the panel, and in dark the read row is the same grey. The row that matches
  the panel is the one meant to disappear into it. The dividers carry row
  structure in both cases, which is why they are unconditional rather than part
  of the style.

  **Sidebar.** The active item moves to `accent-3` with `accent-11` text, and
  inline padding goes 8px → 12px (block padding and the collapsed icon rail are
  unchanged). The animated active indicator and the sub-button move with it —
  they render the same state and would otherwise disagree.

  **Bottom navbar.** The active item's label moves to `accent-10`, and the top
  edge from `surface-border-strong` to `surface-border`.

  **ScheduleView.** The event dot drops 8px → 6px, and the selection ring becomes
  a 1px step-4 edge in place of the 2px `accent-9` ring.

  The spec draws that ring 2px outside a 2px-radius block, so its corners land at
  4px. A CSS ring follows its element's radius, and reproducing the offset needs
  `ring-offset-*` with a solid colour — which would punch a panel-coloured halo
  through any overlapping event and through the today column's accent ground. The
  ring therefore sits on the block at its existing 2px radius. There is no 4px
  radius role token; the scale goes 2px to 6px.

  **Toast** gains a 1px `neutral-2` hairline. **Slider**'s handle moves from white
  to `palette-solid`, following the two design options on the page.

  Nothing here changes a prop type or an export. `unreadStyle` gains a value,
  which is a widening — existing code keeps compiling.

### Patch Changes

- [#360](https://github.com/devalok-design/shilp-sutra/pull/360) [`dabe38c`](https://github.com/devalok-design/shilp-sutra/commit/dabe38c34bb7d684dfaf4f8b5cd852887fa504dc) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Give the `RichChatInput` editor an accessible name

  Tiptap 3.34 keeps `role="textbox"` on the editable element, and a textbox needs a
  name. The editor now carries `aria-label` set to the `placeholder` prop (default
  `Type a message...`). Snapshot tests that capture the editor element will show the
  new attribute.

## 0.60.0

### Minor Changes

- [#302](https://github.com/devalok-design/shilp-sutra/pull/302) [`4c401ea`](https://github.com/devalok-design/shilp-sutra/commit/4c401ea1fdf583b4d9d877239e7b969165ec6dbf) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - DataTable's bulk-action bar is now the shared `BulkActionBar`, not a thinner copy

  DataTable shipped its own bulk bar, parallel to `BulkActionBar` and worse. It
  declared `role="toolbar"` while implementing plain tab stops — telling
  screen-reader users to expect one tab stop and arrow-key navigation, and
  delivering neither. That is the defect that motivated this, and it was sitting
  on the higher-traffic path.

  The copy had also drifted four ways inside one release cycle: raw `bottom-6`
  instead of the spacing token, a non-RTL `left-1/2`, `outline` against this
  repo's own documented soft-over-outline preference, and a bare `<button>` where
  `Button` belonged.

  **DataTable's public API is unchanged.** `bulkActions`, `bulkActionsPosition`,
  and `onClick(selectedRows)` all behave exactly as before —
  `DataTableBulkActions` is now a thin adapter that closes over the selected rows
  and keeps wiring `table.resetRowSelection()` itself. Nothing to migrate.

  What DataTable gains, all of it previously ignored even though `BulkAction`
  already declared the props:

  - roving focus with Arrow keys, Home and End, RTL-mirrored, and a real single
    tab stop
  - `requiresConfirmation` / `confirmMessage` — an inline confirm step for
    destructive actions
  - per-action `loading`
  - Escape to clear, and reduced-motion support

  **`BulkActionBar` gains `placement`** (`'bottom' | 'top' | 'inline'`, default
  `'bottom'` — unchanged behaviour). Position and portalling are one prop
  deliberately: a portal escapes its ancestors' stacking context, so a portalled
  bar inside a Dialog or Sheet floats over the page instead of belonging to the
  overlay. `inline` renders in flow and is the answer there. Every system surveyed
  before building this — Carbon, Polaris, Material — renders its bulk bar in flow.

  **The implementation moved** from `composed/bulk-action-bar` to
  `ui/bulk-action-bar`, because `ui/` may not import `composed/` and DataTable
  lives in `ui/`. The old subpath still resolves via a re-export, and a new
  `@devalok/shilp-sutra/ui/bulk-action-bar` subpath is available.

  Two small behaviour changes fall out of the convergence, both improvements:

  - The toolbar's accessible name is now the stable `"Bulk actions"` rather than
    `"N items selected"`. A name that changes on every selection change gets
    re-announced; the count is already carried by the Badge inside.
  - Non-destructive actions render `ghost` rather than `outline`. Destructive
    (`color: 'error'`) actions stay `solid` — quietness is right for the bar, but
    not for a Delete.

- [#303](https://github.com/devalok-design/shilp-sutra/pull/303) [`4c1f81f`](https://github.com/devalok-design/shilp-sutra/commit/4c1f81f52fa3b653479d8d288d611b73a0d4883e) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Apply the 2026-08-24 design refresh to the form controls

  Ported from the `Updated Components` page of the Figma library. The library's
  own variables were **not** changed there — the designers specified intent by
  rebinding individual specimens to raw primitives and annotating them on canvas —
  so every value below was read off a specimen and re-derived, not copied from a
  note. Three notes turned out to disagree with their own artifact, and those are
  listed at the bottom.

  **Field ground — Input, Textarea, Select, Combobox.** New role tokens
  `--color-field` / `--color-field-hover`, emitting `bg-field` / `bg-field-hover`.
  The control is now defined by its border, with a fill that sits essentially
  flush with whatever it is dropped onto.

  The spec was authored light-only, and taking it literally would have been a
  dark-mode regression: `neutral-1` in dark **is** `surface-base`, so every field
  would have sunk into the page at 1.000:1 — the same failure that shipped in
  `Table striped` and linear `Progress`. Dark therefore takes the step that
  preserves the relationship rather than the number. Measured: light field
  `#fcfcfc` = 1.026:1 against the page with hover lifting 1.063:1; dark field
  `[#181818](https://github.com/devalok-design/shilp-sutra/issues/181818)` = 1.000:1 against a panel / 1.115:1 against the page, hover lifting
  1.173:1.

  **Validation edges move to ramp step 8**, which is what finally clears WCAG
  1.4.11 for them — error **2.831:1 → 3.929:1**, success **2.557:1 → 3.441:1** in
  light (2.397:1 → 3.440:1 and 2.660:1 → 3.971:1 in dark). This required bridging
  `--color-error-8` and `--color-success-8`, which did not exist: the primitives
  were always there but the semantic aliases were not, so `border-error-8` would
  have silently emitted nothing. Warning was explicitly held at step 7 by the
  designers and still measures 2.319:1 — filed as `FIELD-WARNING-EDGE-STEP-7`.

  **Uniform 12px inline padding** on all four controls at every size (Textarea
  also 8px block). Previously each size stepped its own padding, so a column of
  mixed-size fields did not share a text baseline.

  **Disabled opacity 0.38 → 0.45.** A global token, so every
  `opacity-action-disabled` consumer moves. Disabled text is exempt from WCAG
  1.4.3, so this is legibility rather than pass/fail, and it improves on every
  ground — worst case (`surface-fg-subtle` on a panel) 1.673:1 → 1.859:1, typical
  `surface-fg` 2.144:1 → 2.523:1 light and 3.046:1 → 3.745:1 dark.

  **Switch.** The OFF track moves to `neutral-5` and its hover to `neutral-6`,
  lifting thumb-against-track from 1.350:1 to 1.598:1 and hover to 1.955:1. This
  also resolves the `SWITCH-HOVER-DIRECTION` deviation, whose premise was wrong:
  it recorded that "every other control gets lighter on hover in both themes", but
  the standard surface hover gets _darker_ in light (`#ffffff` → `#f5f5f5`). The
  Switch now moves away from the ground in both themes exactly as the norm does,
  so the entry is deleted rather than renumbered.

  Separately, the `sm` thumb had 16px of travel against a 14px budget
  (`38 − 2×2 border − 20 thumb`), so a checked small switch sat flush on its right
  border with no inset at all. `md` and `lg` were already correct.

  **Radio.** The selected dial is sized `control − 8`, leaving exactly a 4px ring
  at every size (20→12, 24→16, 28→20). It was a fixed 6/8/10px, which left a
  7/8/9px gap and made the md and lg dials read as specks.

  **Radio + Checkbox hover** darkens the control to `neutral-4` and no longer
  recolours the edge to `accent-7`, which had read as a pre-selection. Radio's
  hover is now gated on `data-[state=unchecked]` to match Checkbox.

  **Toast.** The auto-dismiss countdown runs in a visible groove instead of over
  bare surface, so a part-elapsed bar reads as time remaining rather than a stray
  rule of arbitrary length.

  Nothing here changes a prop, a prop type or an export — visual and token only.

  **Three notes were not followed, because the artifact disagreed with the prose:**

  - Badge `outline` was annotated "border 7 → 5", but its specimen is bound to
    `pink/4` — step 4, the same as `subtle`, which is what the code already ships.
    No change.
  - The Avatar role ring was annotated 7 → 6. That is a measured contrast
    _regression_ on the sole carrier of role, which has no text alternative:
    lead 2.865:1 → 2.095:1, client 2.636:1 → 1.990:1, admin 2.319:1 → 1.930:1,
    all already under 3:1. Not shipped; raised as a question.
  - The Switch was annotated "removed the stroke". Unchecked, that border is the
    only edge the control has and is the stronger of the two (neutral-6 at
    2.006:1 against the fill's 1.639:1). Not shipped; raised as a question.

  ## Adopted after review, against the measurement

  Two notes were initially declined on contrast grounds and then adopted on the
  maintainer's call. Both are recorded in `docs/deviations.md` with the numbers
  they miss, so neither gets rediscovered as a bug.

  **Avatar role ring, step 7 → 6** (`AVATAR-ROLE-RING-STEP-6`). Measured on white:
  lead 2.865 → **2.095:1**, client 2.636 → 1.990, admin 2.319 → 1.930. The ring is
  the sole carrier of role — no label, no icon, no tooltip — so colour is the whole
  signal. All three were already under 3:1; this deepens an existing hole rather
  than digging a new one. The honest fix is a non-colour representation of role,
  not a darker ring.

  **Switch resting stroke removed** (`SWITCH-RESTING-STROKE-REMOVED`). An unchecked
  switch now reads on its fill alone: **1.639:1**, down from the border's 2.006:1.

  Validation survives, and that took a specific shape. Unchecked, the border
  colour was the _only_ thing separating error / warning / success from default,
  because the coloured track applies solely when checked — so removing the stroke
  outright would have made validation invisible. The 2px is therefore still
  **reserved as transparent** and painted only when a state is set.

  The reservation is structural rather than stylistic: the border sits inside the
  box and the thumb's travel is `(track − 2×border − thumb)`, so dropping the
  width instead of the colour would move the thumb 4px the instant a field
  errored. There is a test asserting the geometry is identical with and without a
  validation state.

### Patch Changes

- [#298](https://github.com/devalok-design/shilp-sutra/pull/298) [`a2c0257`](https://github.com/devalok-design/shilp-sutra/commit/a2c0257ba9a81cc4a997723ec42280a62dbb6ac4) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Give `--shadow-pressed` a dark-mode value — it measured 1.012:1

  `--shadow-pressed` is a 1px ring built from `--shadow-color`, and it was the
  only one of the three ring tokens without a `.dark` override. In dark it
  composited to **1.012:1** against `surface-panel` — a pressed control had no
  pressed state at all.

  `--shadow-edge-ring` and `--shadow-edge-ring-subtle` both flip to a white ring
  under `.dark`, and the comment on the first of them describes exactly this
  failure: "a near-black shadow is not an edge on a dark ground". The third ring
  never got the same treatment.

  It now uses `oklch(1 0 0 / 0.10)` in dark, measuring **2.640:1** — between
  `-subtle` (2.148:1) and the full edge ring (2.968:1), which matches where a
  pressed state should sit: firmer than a resting card, quieter than a floating
  overlay. Light is unchanged.

  Found while binding the Figma effect styles, where it had been masked: Figma
  had `shadow/pressed` bound to the _edge-ring_ variable rather than its own, so
  the Figma rendering looked correct and the shipped CSS did not.

- [#297](https://github.com/devalok-design/shilp-sutra/pull/297) [`ca8c6d5`](https://github.com/devalok-design/shilp-sutra/commit/ca8c6d597e26584c66374f8cd64d3f9b34d93ab1) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Add `no-ungated-hover-over-selection`, and fix the fifth instance it found

  An ungated `hover:bg-*` compiles to `(0,2,0)` and a conditional active
  `bg-*` to `(0,1,0)`, so pointing at the selected row visually deselects it.
  `tailwind-merge` does not save you: it de-duplicates by group, and `hover:bg-x`
  and `bg-y` are different groups, so both survive and the cascade decides.

  This had shipped three times — `TreeItem`, `TableRow`, `MasterDetail` — two of
  them carrying a hand-written comment explaining the guard. The rule replaces the
  fourth comment.

  On its first run against the library it found **two more**, in files nobody had
  connected to the pattern:

  - `MultiSelectPopover` — a real instance, plus a second fault on the same
    element: `isFocused && 'bg-surface-panel-hover'` is also `(0,1,0)` but
    declared _after_ `isSelected`, so arrowing onto a selected row greyed it as
    well. Both are fixed; keyboard focus on a selected row now advances within
    the accent ramp instead of dropping to grey.
  - `EmojiPicker` — a **false positive**, and the rule was changed rather than the
    component. Its hover and active paint the _same_ utility, so the cascade
    conflict has no visual consequence: the keyboard-active emoji is meant to look
    hovered. The rule now compares the two backgrounds and stays quiet when they
    match. A rule that cries wolf on a deliberate pattern gets switched off.

  Two shapes are accepted, because both are legitimate and which one is right
  depends on whether the active row should respond to the pointer at all:

  ```tsx
  cn(!isActive && 'hover:bg-surface-panel-hover', isActive && 'bg-accent-4')
  cn(
    'hover:bg-surface-panel-hover',
    isActive && 'bg-accent-4 hover:bg-accent-5',
  )
  ```

  No autofix, for that reason.

  Known limits, stated rather than papered over: it only reads `cn()`/`clsx()`
  calls, because that is the only place the AST proves two class strings land on
  the same element; and it ignores the `data-[state=selected]:` variant form,
  which needs no gate since the variant carries its own specificity.

  The repo now applies the rule to its own `packages/*/src`.

- [#295](https://github.com/devalok-design/shilp-sutra/pull/295) [`fef555e`](https://github.com/devalok-design/shilp-sutra/commit/fef555eb2ef9a8714d7c07f72624de973bd6e9d6) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Fix five rendering bugs in Table, DataTable and MasterDetail

  All five were found by reading the source closely enough to rebuild it in
  Figma, and all five had survived review. Three are specificity faults — a rule
  that looked right in the source and lost in the cascade.

  **Selection was invisible on half the rows of a striped table.** `Table` put
  striping on the `<table>` and `TableRow` put selection on the `<tr>`:

  ```css
  .[&_tbody_tr:nth-child(even)]:bg-surface-panel-hover tbody tr:nth-child(even)  /* (0,2,2) */
  .data-[state=selected]:bg-accent-4[data-state="selected"]                      /* (0,2,0) */
  ```

  The stripe won, so a selected even row rendered grey. It revealed itself only
  on hover, where `(0,3,0)` took over. The stripe selector now excludes selected
  rows, which makes the contest moot rather than escalating specificity — the
  next stripe variant would only have had to escalate again.

  **Every pinned column was pinned to the same edge.** `leftIndex` was computed
  and then discarded, so two left-pinned columns both resolved to `left: 0` and
  stacked. `getPinnedCellStyle` now takes the column and asks TanStack for the
  cumulative offset (`getStart('left')` / `getAfter('right')`) rather than
  summing widths itself. The argument is optional so the signature stays
  compatible, but omitting it _is_ the old behaviour — pass it.

  **A pinned cell repainted the row.** It set `bg-surface-panel` unconditionally,
  which is right for occluding scrolled content and wrong for everything else: a
  selected row's pinned cell stayed panel-coloured and a striped row's showed a
  white notch. The cell keeps an opaque base — `bg-inherit` does not work, since
  `TableRow` has no background of its own and the cell would inherit
  `transparent` — and layers the row's state on top through `group/row`, which
  `TableRow` already declares. Striping reaches it through a new `data-pinned`
  attribute, so only the pinned cell is repainted rather than every cell.

  **A pinned column had no edge.** Unscrolled it was indistinguishable from a
  normal column; scrolled, content slid under it with no seam. The last
  left-pinned and first right-pinned column now carry a hairline on the boundary.

  **`MasterDetail`'s active row went grey on hover.** `hover:bg-surface-panel-hover`
  `(0,2,0)` beat `bg-accent-4` `(0,1,0)`, so pointing at the selected row
  deselected it visually. The hover is now gated on `!isActive`, and the active
  row gets `hover:bg-accent-5` so it still responds to the pointer. This is the
  third instance of one fault — `TreeItem` and `TableRow` both already carry the
  guard, each with a comment explaining it. A lint rule would be better than a
  fourth hand-written guard.

  The `data-table-pinning` tests assert the offsets diverge, the seam lands on
  the boundary column only, and the state classes are present. The MasterDetail
  test asserts on the class list rather than simulating hover, because jsdom does
  not apply `:hover` — a behavioural test there would have passed while the bug
  was live, which is how it survived in the first place.

- [#301](https://github.com/devalok-design/shilp-sutra/pull/301) [`5de79fd`](https://github.com/devalok-design/shilp-sutra/commit/5de79fd15ade2769d36cf108da1d5e5b6bef6368) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Split the shadow ink by theme — light matches Figma, dark stops glowing

  `--shadow-color` was one value for both themes, and it was wrong in both
  directions.

  **Light now matches the Figma library exactly** (`#1c2533`). The two had
  drifted, and Figma won on cost rather than merit: one value here against 26 in
  the library, for a difference measured at **1/255** at the strongest light
  layer. Below what anyone can see, so the cheaper of two equivalent outcomes.

  **Dark gets its own, darker ink** (`oklch(0.05 0.012 260)`), because the light
  reasoning does not survive the theme. Dark sets `--shadow-strength: 2.5`, and at
  that weight:

  - the new light ink composites to `#1b1d21` over a `#1a1a1a` panel — **lighter
    than the surface it is meant to darken.** A glow, not a shadow.
  - the _previous_ dark ink had a milder version of the same fault: fine on
    `surface-panel`, but on `surface-base` (`#0a0a0a`) it is itself the lighter
    colour, and the drop layers measured **1.001:1** separation. They contributed
    nothing at all.

  `0.05` sits below both dark grounds, so the sign is now correct everywhere.

  **What this does not do, and no ink can:** make drop shadows carry dark
  elevation. There is no headroom below a near-black ground — the best any ink
  achieves at the strongest layer is 1.013:1 on base and 1.040:1 on panel. The
  white edge ring is what actually separates an elevated surface in dark. That is
  structural, not a workaround, and it is now written at the token so the next
  person does not try to fix it by darkening the shadow further.

  Light rendering is unchanged to within 1/255. Dark shadows are very slightly
  more present and, on the page background, are shadows rather than glows for the
  first time.

## 0.59.0

### Minor Changes

- [#287](https://github.com/devalok-design/shilp-sutra/pull/287) [`9f183a8`](https://github.com/devalok-design/shilp-sutra/commit/9f183a8f7e8c589888c6c196c1ed9b629d78fab7) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Fix ~20 more invisible states, and five decisions from a full-library visual review

  A complete audit of the library against 0.58.0 turned up sites the surface sweep
  never reached, plus a handful of judgement calls that were reviewed against real
  components and settled.

  **Four more selections that lost to their own neighbour.** Same inversion 0.58.0
  removed, in files that sweep never opened. The chat reaction chip was the worst:
  a chip you _had_ reacted to was the dimmest thing in the row, because `accent-3`
  sits below `surface-panel-hover` in dark and that is what an *un*reacted chip is.
  Also the command-palette shortcut cap (active darker than inactive), the
  file-upload button (moved 2→3 in 0.58.0 and one step short, so hover still made
  it darker), and the colour-format pill at 1.042:1.

  **Fourteen more things painted in their own background colour**, so they rendered
  nothing: the notification-preferences channel tile (1.000:1 in both themes, no
  border, no shadow, no ring), the chat composer, `Code`'s block variant — which
  contradicted its own inline variant thirteen lines below — four date-picker
  triggers, three native selects, and the rich-text-editor link input.

  **The radar chart drew a dark halo instead of a knockout.** Its vertex ring must
  match the ground it sits on and used `surface-base` while charts sit on cards. An
  SVG attribute, so no class scan or lint rule could see it.

  **`--shadow-kbd` was 1.022:1 in dark** — hardcoded black with no `.dark` entry, so
  a key cap's only 3D cue was invisible. It now flips to a top highlight.

  ### Decisions
  - **Keyboard caps sit in a well.** Their fill matched the menu behind them.
  - **The slider thumb keeps a step-7 edge** while every container is at step 4.
    Adds a new `--color-palette-border-strong` role across all 15 palettes, derived
    from each ramp so a consumer-registered palette gets it free. Recorded as
    `SLIDER-THUMB-EDGE-STEP-7`: `PALETTE-EDGE-WHISPER` was reasoned about _card_
    edges, and a handle is the thing you aim at.
  - **Outlined controls move to the control edge tier.** A Cancel and a Save in one
    dialog footer were rendering 1.38:1 and 2.00:1 — two different greys. Affects
    AlertDialog Cancel, the DataTable pager, the top-bar icon button and the
    command bar. Dividers and chrome stay decorative.
  - **`Combobox` gains `pillTone`** (`'neutral'` default, `'accent'`). The previous
    fixed `accent-2` is not offered: in light it was the same lightness as the
    trigger behind it, 1.006:1, so the pill was invisible.
  - **`Switch` is deliberately unchanged.** Its hover lightens in light and darkens
    in dark, inconsistent with every other control. Reviewed and kept; recorded as
    `SWITCH-HOVER-DIRECTION`.

  Also fixes a deviation ID in `semantic.css` that no gate could ever have matched,
  and two register sections that were missing their table rows.

- [#289](https://github.com/devalok-design/shilp-sutra/pull/289) [`628675d`](https://github.com/devalok-design/shilp-sutra/commit/628675d474152c52a85e207c7b0645778977fdfc) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Reduced motion is now the default, with no provider to mount

  Every animated component in the library ran its full animation for a reader with
  `prefers-reduced-motion` set, unless the consumer had mounted `<MotionProvider>`.
  Nothing forced them to, and the docs described the provider as optional setup, so
  the accessible behaviour was opt-in by accident.

  The cause is a Framer Motion default: `MotionConfigContext` initialises to
  `reducedMotion: "never"`, which means a `motion.*` element ignores the OS setting
  until some ancestor overrides it. `<MotionProvider>` was the only thing in the
  library that ever did.

  **What changed.** A new `<MotionPreference>` wrapper supplies that ancestor from
  inside each component, so the OS setting is honoured whether or not a provider is
  mounted. It is applied across the 46 components that animate position, and
  exported for anyone writing their own:

  ```tsx
  import { MotionPreference } from '@devalok/shilp-sutra/motion'

  ;<MotionPreference>
    <motion.div animate={{ x: 100 }} />
  </MotionPreference>
  ```

  It renders no DOM, and nesting is self-cancelling — only the outermost one in a
  tree configures anything — so wrapping is always safe.

  **"Reduced" does not mean "frozen".** Under Framer's `"user"` mode the suppressed
  set is every transform plus `width`, `height`, `top`, `left`, `right`, `bottom`,
  and layout animations — the vestibular triggers WCAG 2.3.3 is concerned with.
  `opacity`, colour and `filter` keep animating, so a cross-fade still reads as a
  state change. Components that animate opacity only were left alone, because for
  them the setting changes nothing.

  **Overrides still win.** A mounted `<MotionProvider>` owns the decision for its
  subtree, including the deliberate `reducedMotion={false}` "animate regardless"
  override — the wrapper defers to it rather than re-enabling reduction underneath.
  The one case it cannot read is a hand-rolled `<MotionConfig reducedMotion="never">`,
  which is indistinguishable from the framework default; use
  `<MotionProvider reducedMotion={false}>` to express that intent.

  Roughly half the library already handled this by calling `useReducedMotion()` and
  branching by hand. Those were left as they are — but note the two mechanisms
  differ on overrides: Framer's `useReducedMotion()` reads the media query directly,
  so it honours the OS without a provider _and_ ignores a `reducedMotion={false}`
  override.

  Also in this change:

  - `pre-publish-audit` gains a **Positional animations respect reduced motion**
    gate. It derives the requirement from what each file actually animates rather
    than keeping an allowlist, so adding a transform to a previously opacity-only
    component fails the build instead of shipping.
  - The one-time dev `console.info` suggesting you mount `<MotionProvider>` is
    removed. Its stated reason — that reduced motion needs the provider — is no
    longer true.
  - `motion.mdx` corrected. It claimed reduced motion "suppresses all animations"
    and that the provider "handles it globally"; neither was accurate.

- [#283](https://github.com/devalok-design/shilp-sutra/pull/283) [`af3762f`](https://github.com/devalok-design/shilp-sutra/commit/af3762ff10fb715bf0a6873bd342b972c3d2cf5f) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Opt-in high-contrast edges, three unread styles, and a slider that shows its value

  Three additions, all from a visual review of the open design decisions.

  **`data-contrast="high"` — opt-in WCAG 1.4.11 control edges.** SC 1.4.11 asks for
  3:1 between a control's edge and its background; the default here is 2.00:1 in
  light and 2.08:1 in dark. Setting the attribute on any ancestor moves every
  control edge in the subtree to 3.64:1 / 3.93:1.

  ```html
  <html data-contrast="high"></html>
  ```

  An attribute rather than a provider, because `.dark` already works this way — it
  composes with an existing theme switcher, needs no client component, and
  survives SSR. Steps are referenced by name, so a consumer who rebrands the
  neutral ramp gets a correctly scaled high-contrast mode for free.

  Be aware of what stays true: the **default remains non-compliant**. Teams that
  never set the attribute ship an edge that misses 1.4.11. Shipping compliant by
  default and letting teams opt _out_ through the token override they already have
  was the alternative; opt-in was chosen deliberately so products wanting the
  calmer look are not forced off it. Recorded in full on `CONTROL-EDGE-BELOW-AA`
  in the deviations register, which stays open.

  **`NotificationCenter` gains `unreadStyle`** — `'tint'` (default), `'strong'`,
  or `'none'`. `'none'` leans on the tier dot, which already fades to 20% once
  read.

  The number that governs this is not the one you would reach for first. An unread
  row does not compete with the panel it sits on, it competes with a **hovered
  already-read row** — because rows hover to `surface-panel-hover`. Measured on a
  panel, against that hover (1.091:1 light / 1.173:1 dark):

  |                       | light | dark              |
  | --------------------- | ----- | ----------------- |
  | `accent-3`            | 1.246 | **1.042 — loses** |
  | `accent-4` (`tint`)   | 1.422 | 1.231             |
  | `accent-5` (`strong`) | 1.690 | 1.458             |

  So step 4 is the floor. Anything quieter and a notification you have already
  read looks more urgent than one you have not, in dark, whenever the pointer is
  over it.

  **`Slider` gains tick marks and a value bubble.** The value was previously
  unreadable without a separate label.

  ```tsx
  <Slider marks={[0, 25, 50, 75, 100]} />

  <Slider showValue="interact">
    <Slider.Mark value={0}>Off</Slider.Mark>
    <Slider.Mark value={80}>Recommended</Slider.Mark>
  </Slider>
  ```

  Both forms merge and sort, so they can be mixed; objects allow custom captions
  and `label: null` draws a tick with none. Positions honour `min`/`max`.
  `showValue` takes `'always'` or `'interact'`, and `formatValue` controls the
  text. Ticks and bubble are both `aria-hidden` — the thumb's `role="slider"`
  already announces value and range, so exposing them again would only add noise.

  Also: the compiled-CSS audit now checks required non-class selectors. A plain
  attribute rule is not a utility, so the existing scan could not see it, and a
  silent drop would have made `data-contrast` a no-op with no error anywhere.

### Patch Changes

- [#290](https://github.com/devalok-design/shilp-sutra/pull/290) [`ba95886`](https://github.com/devalok-design/shilp-sutra/commit/ba9588652010a60ae12c87713eecdc239c1ad7ae) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Fix the Next.js Pages Router recipe, which told you not to install TipTap

  `install-next-pages.md` carried no §2a peer table. Instead of listing peers it
  pointed at the App Router recipe and summarised — and the summary said the
  "rich-text editors bundle their deps — no install needed". That stopped being
  true in 0.56.0, when TipTap was externalized precisely because bundling it while
  also declaring it a peer gave consumers two copies of ProseMirror.

  So a Pages Router consumer following our own recipe was told the opposite of
  what they needed, and then hit `Module not found: Can't resolve '@tiptap/core'`
  with no instruction anywhere in their recipe.

  The recipe now carries the full generated table, same as the other five.

  **Why the gate missed it.** `derive-peer-map --check` skipped any recipe with no
  §2a table (`if (hi < 0) continue`) and then _unioned_ the tables it did find, so
  a peer documented in five recipes counted as documented everywhere. A recipe
  that documented nothing at all was invisible twice over. Presence is now checked
  per file, before the union, and a recipe without a table fails the gate.

  The union itself stays — it is right that one recipe's omission is not reported
  against all six. What was wrong was treating absence as agreement.

  Cross-referencing another recipe is no longer acceptable for this section:
  nothing verifies the far end of a link, which is exactly how this rotted.

## 0.58.0

### Minor Changes

- [#279](https://github.com/devalok-design/shilp-sutra/pull/279) [`fb3ee41`](https://github.com/devalok-design/shilp-sutra/commit/fb3ee4166601f9abef310236b1624c25c271331d) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - colour becomes a role, not a hardcoded hue — and any palette now works

  A component used to support a colour by having a hand-written line for it. That
  made the number of colours you could use a function of how much code we were
  willing to write, which is the wrong thing for it to depend on. Button carried
  **30 hand-written `compoundVariants`** for 5 variants × 6 colours; SplitButton
  carried 27 more. Adding a seventh colour meant five new lines per component, and
  `<Button color="teal">` was simply impossible.

  Now a component styles itself once, in roles:

  ```
  bg-palette-solid  text-palette-fg  hover:bg-palette-solid-hover
  ```

  and the colour comes from `data-palette` on the element or any ancestor.

  ## New: `palette-*` utilities

  Eleven roles — `subtle`, `soft`, `soft-hover`, `soft-active`, `border-subtle`,
  `border`, `solid`, `solid-hover`, `solid-active`, `text`, `fg` — available as
  `bg-`, `text-`, `border-` and `ring-` utilities.

  **Fourteen palettes ship**: accent, secondary, error, success, warning, info,
  neutral, plus teal, amber, slate, indigo, cyan, orange and emerald. The first
  seven resolve from the semantic layer, so overriding `--color-accent-*` to
  rebrand still flows through.

  **Register your own** with a CSS block:

  ```css
  [data-palette='brand-purple'] {
    --color-palette-solid: #6d28d9;
    --color-palette-solid-hover: #5b21b6;
    --color-palette-fg: #ffffff; /* supply this */
    /* …the remaining roles… */
  }
  ```

  Omit `--color-palette-fg` and it is derived black-or-white from the solid's
  lightness — readable, but blunt, and outside the contrast we measure for the
  built-ins.

  ## Not breaking

  `color` keeps working on every component that had it. Its type widens from a
  closed union to `union | (string & {})` — a widening, so existing values all
  still type-check. `<Button color="error">` is unchanged; `<Button color="teal">`
  now works.

  One behaviour note: **a component with no `color` prop no longer stamps a
  palette**, so it inherits from an ancestor and falls back to accent when there
  is none. That is the point of the layer — a `data-palette` on a section themes
  everything inside it — but it means a plain Button inside a palette-scoped
  region will now pick that palette up.

  ## Visual change: coloured edges are lighter

  The system disagreed with itself about a coloured container's edge — Badge used
  ramp step 4 while Card, Alert, Banner and Slider used step 7. Unifying it was
  unavoidable once the edge became one role, and it was resolved toward the
  lighter end.

  Every coloured edge is now **step 4**. Measured against white that is 1.37–1.49:1
  where step 7 was 2.31–2.86:1, and the plain uncoloured edge we already ship is
  1.23:1 — so a coloured edge now carries noticeably less information than it did.
  This was chosen deliberately with those numbers in hand and is recorded as
  `PALETTE-EDGE-WHISPER` in `docs/deviations.md`, alongside
  `PALETTE-CONTROL-EDGE-BELOW-AA`, which notes that outlined controls sit under
  the WCAG 1.4.11 3:1 boundary requirement — before this change as well as after.

  If you relied on a coloured container's edge to signal intent, add a second cue.

  ## Converted

  Twelve components: **Button, SplitButton, Badge, Alert, Card, Banner, Slider,
  Toggle, Dot, BadgeIndicator, Progress and ButtonGroup**.

  Button and SplitButton were verified against their previous output rather than
  by eye — every one of the 30 Button pairs and 42 SplitButton pairs resolves to
  identical classes.

  Five are deliberately left alone: `StatFlash`, `Avatar`, `Toast`,
  `ActivityFeed` and `ScheduleView` map an internal state to a colour rather than
  offering a choice, so the colour _is_ the meaning and indirection would only add
  a layer.

  `Badge` is the clearest illustration of the payoff: an 84-value map becomes four
  lines, and `color="teal"` on a Button — impossible before — now works.

- [#282](https://github.com/devalok-design/shilp-sutra/pull/282) [`e656f6a`](https://github.com/devalok-design/shilp-sutra/commit/e656f6a3ef8e618692f6accb3caa015dc3a3a729) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Fix six surface-model faults, most of which were invisible in exactly one theme

  An audit of all 205 component files found roughly 60 failing sites that turned
  out to be four repeated mistakes plus two flat bugs. Everything here is a visual
  fix — no API changes — but the changes are visible, hence a minor rather than a
  patch.

  **Selected no longer loses to hovered.** In dark, `accent-1` and `accent-2` sit
  below `surface-panel` in lightness while `surface-panel-hover` sits above it, so
  selections receded exactly as hover advanced. On the sidebar the selected item
  measured 1.03:1 and a merely hovered one 1.30:1 — the wrong item was louder, in
  the opposite direction. Selections move to `accent-4` (light 1.42:1,
  dark-on-panel 1.23:1, dark-on-base 1.36:1). Affects Sidebar, MasterDetail,
  MultiSelectPopover, NotificationCenter, Combobox, Autocomplete, Table,
  BottomNavbar, ScheduleView, TreeView and Toggle.

  **Two shipped features rendered nothing in light mode.** `base`, `panel` and
  `overlay` are all `#ffffff` in light by design, so anything using one to stand
  out against another painted nothing: `Table striped` never striped, and
  `Progress` had no groove behind its bar. Around twenty such sites now take
  whatever their already-correct sibling uses.

  **Raised surfaces regained their edge in dark.** `--shadow-edge-ring` is
  swapped to a light ring in dark, but only the `md`/`lg` internals consumed it.
  `shadow-raised` and `shadow-raised-hover` kept a near-black ring measuring
  1.01:1 on a dark panel, so `Sidebar variant="floating"`, `Card
variant="elevated"`, `Menubar` and the keyboard caps had no boundary at all.
  Now 1.21:1, still quieter than a floating overlay's 1.42:1.

  **The selected segment was darker than its own groove.** `SegmentedControl`'s
  thumb resolved to `neutral-3` against a track that composited to a lighter
  value, so the selection read as a dent (1.028:1, inverted). The thumb moves to
  `neutral-5`: 1.46:1 over a panel, 1.69:1 over the page. `--shadow-segment`, its
  documented ring-less fallback, was near-black and so failed in the same theme;
  it takes a light ring in dark now. `Tabs`' contained pill had the identical bug
  via different tokens and now shares the corrected ones.

  **`Sidebar` drew a full-contrast line down the app.** Its divider had no
  border-color utility, and Tailwind 4 leaves those at `currentColor` rather than
  a grey default, so it inherited the text colour: 12.69:1 in light and 15.44:1 in
  dark, where 1.23:1 / 1.47:1 was intended.

  **`border-card-strong` was not stronger than `border-card`.** Both resolved to
  `--color-surface-border`, so the ~13 call sites asking for a heavier edge got
  the faint one. It now resolves to `--color-surface-border-strong`. The comment
  above them also described the border model backwards — it told authors to use
  the decorative tier for interactive controls, when that tier is precisely the
  one that does not carry WCAG 1.4.11.

  Full measurements: `docs/audits/2026-08-28-surface-model-audit.md`.

## 0.57.0

### Minor Changes

- [#276](https://github.com/devalok-design/shilp-sutra/pull/276) [`7fec786`](https://github.com/devalok-design/shilp-sutra/commit/7fec78603639c3e48ddc819562a7a1976b6930f3) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - add AppShell — the frame that lets a bar span above both the sidebar and the content

  `SidebarProvider` renders a single flex row, so a bar could only ever live
  _inside_ the content pane. That is why every shadcn example puts its `<header>`
  inside `SidebarInset`, and it is why two of the shell arrangements we designed
  had no code equivalent. `AppShell` is the other shape: the bar is a sibling
  above the row, the way Carbon's `Header` sits above its `SideNav`.

  It is layout and surfaces only — put `TopBar` in the bar slot and compose the
  `Sidebar` primitives in the sidebar slot. It replaces neither.

  ```tsx
  <AppShell variant="inset" chrome="dim">
    <AppShellBar><TopBar … /></AppShellBar>
    <AppShellBody>
      <AppShellSidebar><Nav /></AppShellSidebar>
      <AppShellCanvas>{children}</AppShellCanvas>
    </AppShellBody>
  </AppShell>
  ```

  **Three arrangements.** `flat` shares one surface and separates with a hairline.
  `inset` puts the content in a rounded panel, and `chrome` then decides which
  plane the frame takes:

  |          | light chrome | light canvas | dark chrome                                                              | dark canvas                                                              |
  | -------- | ------------ | ------------ | ------------------------------------------------------------------------ | ------------------------------------------------------------------------ |
  | `dim`    | `#eeeeee`    | `#ffffff`    | `#0a0a0a`                                                                | `[#171717](https://github.com/devalok-design/shilp-sutra/issues/171717)` |
  | `bright` | `#ffffff`    | `#eeeeee`    | `[#171717](https://github.com/devalok-design/shilp-sutra/issues/171717)` | `#0a0a0a`                                                                |

  Both are the same two tokens — `surface-sunken` and `surface-panel` — swapped.
  No third tier, no per-theme special case. The real difference is which part
  carries a brand tint: with `dim` the wash lands on the frame and the work area
  stays neutral; with `bright` it is the reverse.

  The bar height is a **minimum**, not a fixed value, so `TopBar` still sizes to
  its content. The inset canvas is flush to the bar and sidebar and floats only
  off the bottom-right, and carries no shadow — it is a frame, not a floating
  thing.

- [#251](https://github.com/devalok-design/shilp-sutra/pull/251) [`705ce2b`](https://github.com/devalok-design/shilp-sutra/commit/705ce2bd0bedcb0f35aaf1087f0b1947fcc82cc3) Thanks [@bastitva0-blip](https://github.com/bastitva0-blip)! - **DataTable:** fix mount echo, virtualRows+expandable overlap, enableExport wiring, filterable+card gap — and add filterableColumns, rowClassName, onSelectionChange IDs

  **Bug fixes (closes [#212](https://github.com/devalok-design/shilp-sutra/issues/212), [#213](https://github.com/devalok-design/shilp-sutra/issues/213), [#249](https://github.com/devalok-design/shilp-sutra/issues/249)):**

  - `onSelectionChange` no longer fires on mount with `[]`. A first-render guard (`isFirstRenderRef`) was added alongside the existing `isSyncingFromPropRef`. Any handler that called `router.refresh()`, triggered a refetch, or wrote to external state would cascade from this single spurious call.

  - `virtualRows + expandable` was a silent no-op: `DataTableExpandedRow` was only rendered in the non-virtual path. The expand toggle fired, `row.getIsExpanded()` returned `true`, zero content appeared. Fixed completely rather than partially: each windowed row now renders as its own `<tbody>` carrying `data-index` and the virtualizer's `measureElement` ref, with `aria-hidden` spacer row groups reserving the un-rendered remainder. Because the measured group holds both the data row and its expanded detail row, the panel's real height lands in `getTotalSize()` — it can no longer resolve to the same offset as the row below it and paint on top of it.

  - `filterable + mobileView="card"`: filter inputs now render above the card list in `DataTableCards`. Previously lived inside `<thead>` which card mode never renders.

  **Changed (virtual rendering — visual):**

  - Virtual rows are no longer absolutely positioned with a forced `height: virtualRowHeight` and `display: flex` cells. They sit in normal table flow at their measured height, so column widths track `<thead>` again instead of being divided evenly. `virtualRowHeight` is now the pre-measurement ESTIMATE: it sets the initial scroll extent and how many rows render before the first measurement pass, not the final row height.

  **New props (closes [#250](https://github.com/devalok-design/shilp-sutra/issues/250) — all backward compatible):**

  - `onSelectionChange` second arg: `selectedIds: Set<string>` — complement of the `selectedIds` controlled prop. Existing single-arg handlers unaffected.
  - `filterableColumns?: string[]` — restrict filter inputs to specific column IDs without touching `ColumnDef`.
  - `rowClassName?: (row: TData) => string | undefined` — conditional classes on the `<tr>` (table layout) or the `Card` (card layout).
  - `enableExport?: boolean` — was stranded on `DataTableToolbar` and never forwarded through `DataTableProps`. Now exposed. **The default is unchanged (`true`):** the Export button has rendered unconditionally since the toolbar existed, so defaulting it off — even only under server-side `pagination` — would silently delete a live affordance on upgrade. Opt out with `enableExport={false}`.
  - `onExport?: (visibleRows: TData[]) => void` — replaces the built-in CSV export. `DataTableToolbar.onExport` was widened from `() => void` to the same signature (a widening: a `() => void` handler still assigns), so the prop forwards straight through and the two components no longer carry two different `onExport` shapes.

- [#269](https://github.com/devalok-design/shilp-sutra/pull/269) [`5edfe42`](https://github.com/devalok-design/shilp-sutra/commit/5edfe42e6fb10ee9ee705024d9019da213efb584) Thanks [@bastitva0-blip](https://github.com/bastitva0-blip)! - **Test coverage:** closes the gaps tracked in [#268](https://github.com/devalok-design/shilp-sutra/issues/268) — added missing unit tests for `Diff`, `DataTableCards`, `DataTableBulkActions`, `DataTablePagination`, `DataTableHeader`, `DataTableBody`/inline cell editing, `BlockShell`, and expanded shallow coverage for `Sidebar` (collapsed state, `toggleSidebar`, keyboard shortcut, rail, mobile `Sheet`), `NotificationPreferences` (add/delete/mute callbacks, loading/empty states), `GlobalLoading` (loading-state transitions), `useViewportHeight` (SSR fallback, Visual Viewport resize, window-resize fallback, cleanup), and the `DatePicker`/`DateRangePicker`/`DateTimePicker` family (keyboard nav, `minDate`/`maxDate`, clearing).

  **New features (all additive, non-breaking):**

  - `BulkAction.icon?: IconInput` — renders an icon before the label in `DataTable`'s bulk-action buttons.
  - `DataTable`'s bulk-actions bar now supports `bulkActionsPosition?: 'bottom' | 'top' | 'inline'` (default `'bottom'`, matching prior behavior) instead of hard-coded fixed positioning.
  - `DateSeparator` gained `locale?: string` and `timeZone?: string` props — the default "Today"/"Yesterday"/date label now supports non-`en-US` locales and IANA time zones instead of always using the browser's local time zone and English month names.
  - `Diff` gained a `language?: string` prop for line-level syntax highlighting (inline/split, `line` granularity), lazy-loading `react-syntax-highlighter` with the same one-dark theme as `MarkdownViewer`.
  - `Diff` gained `beforeParseError?: (raw: string) => ReactNode` and `afterParseError?: (raw: string) => ReactNode` slot props, letting callers customize the fallback shown when `before`/`after` fails to parse as JSON in `fields` mode (previously a single fixed message covered both sides).
  - New hook `useContainerSize()` — a `ResizeObserver`-based hook returning `{ ref, width, height }` for element-level responsive components.

  **DataTable:** verified (via new tests) that `rowClassName` and `filterableColumns` — added in a prior changeset — actually work in `mobileView="card"`, and that `onExport` receives the currently visible (filtered) rows rather than the full data set.

- [#261](https://github.com/devalok-design/shilp-sutra/pull/261) [`041f508`](https://github.com/devalok-design/shilp-sutra/commit/041f5082da4ad9e611cd5c4ff645444fcf5cfa7f) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - **Progress:** warn in DEV when a bar has no accessible name.

  `<Progress value={72} />` rendered `role="progressbar"` with no `aria-label`, `aria-labelledby` or `title`, so a screen reader announced "progressbar, 72%" — the value, but not what is progressing. Lighthouse flags it as `aria-progressbar-name`.

  It now warns once (latched at module scope, so a bar animating on every tick logs once rather than once per frame) and names both escape hatches:

  ```tsx
  <Progress value={72} label="Storage used" />          // visible text, wires aria-labelledby
  <Progress value={72} aria-label="Upload progress" />  // visually unlabelled
  ```

  **Deliberately a warning and not an auto-generated default.** A generated name like `"Progress: 72%"` would silence the audit while leaving the announcement exactly as uninformative — `aria-valuenow` already carries the number — and it would make the bar _look_ labelled so nobody fixes it. Only the consumer knows what the bar measures.

  Runtime behaviour in production is unchanged; the warning is stripped with `process.env.NODE_ENV === 'production'`. No API change. Passing `label`, `aria-label` or `aria-labelledby` already suppressed the problem and continues to.

  **Released as a minor, not a patch.** The prop surface is untouched, but every consumer rendering an unlabelled `Progress` gets new console output on upgrade — a visible behaviour change in their dev loop, which pre-1.0 we bump minor for rather than slipping into a patch. Upgrading to 0.57.0 may surface warnings you have not seen before; each one is a real unlabelled bar.

  Also adds the component's first test file (8 cases: label wiring, explicit `aria-label`, explicit `aria-labelledby`, the warn firing, warn-once across re-renders and multiple instances, labelled indeterminate bars staying silent, and axe).

- [#273](https://github.com/devalok-design/shilp-sutra/pull/273) [`6fb93fe`](https://github.com/devalok-design/shilp-sutra/commit/6fb93fe5434fa5150b1d35e75b2ab3831c69b369) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - quieten the Badge fill and border, and open up the category ramps to match

  Badge's twelve colour rows move their `subtle` fill from step 3 to step 2, and
  their border from step 7 to step 4. From design work by Yogin and Goutham, tested against a
  real dashboard rather than a variant grid.

  **`soft` is deliberately excluded.** `subtle` and `soft` previously shared one
  `bg` key, so moving it would have changed both. The design note said "Soft: no
  changes", and the Figma variables hold the two independently, so the code now
  does too: `colorMap` gains a `softBg` key that keeps step 3 while `bg` goes to
  step 2. `StatusBadge` renders `variant="soft"` and is therefore unchanged.

  **Alert gets the same treatment.** Its four numbered colours (info, success,
  warning, error) move `subtle` fill 3 → 2 and border 7 → 4, from the same design
  pass. Alert uses compound variants rather than a shared colour map, so its
  `outline` keeps border step 7 — which leaves Alert outline and Badge outline on
  different steps. Flagged in `docs/deviations.md`, not resolved here. `neutral` is
  unchanged on both.

  **The fill change is a straight improvement.** Label contrast is measured on
  step-11 text against its own fill, worst case across the ten ramps that use
  numbered steps: light rises from 6.36 to 7.13, dark from 7.50 to 8.41. Both
  already cleared AA; both now clear it by more.

  **The border change is a deliberate deviation, recorded in `docs/deviations.md`**
  as `BADGE-OUTLINE-BORDER` and `BADGE-SUBTLE-BORDER`. Step 4 measures 1.26:1
  against the page in light, under the 3.0 that WCAG 1.4.11 asks of non-text
  boundaries. It is kept because the hairline reads to the eye at this weight, and
  because a static badge is not an interactive control whose boundary carries
  meaning — the label does that. Worth knowing: the previous step 7 was also under
  the bar at 2.35, so this deepens a pre-existing shortfall rather than creating
  one. Step 8 is the first that clears 3.0 on every ramp in both themes.

  `default` and `neutral` are unchanged. They use `bg-surface-raised-hover` and
  `border-surface-border-strong` rather than numbered steps, so the step change has
  no meaning for them and inventing one would have been guesswork.

  **New tokens.** The seven category ramps previously declared only steps 3, 7, 9
  and 11 — exactly what Badge consumed. Steps 2 and 4 are now declared for each, so
  `bg-category-teal-2`, `border-category-teal-4` and their siblings exist. Without
  this the change would have shipped seven category badges with no background and
  no border, since the classes would have referenced tokens that were never
  declared.

  Adds 14 tokens: `--color-category-{teal,amber,slate,indigo,cyan,orange,emerald}-{2,4}`.

- [#276](https://github.com/devalok-design/shilp-sutra/pull/276) [`7fec786`](https://github.com/devalok-design/shilp-sutra/commit/7fec78603639c3e48ddc819562a7a1976b6930f3) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - rebuild the surface model: one surface per theme, edges that mark objects, and a tint that follows the brand

  Three defects with one cause. `surface-raised`, `surface-overlay` and
  `surface-chrome` all resolved to the same colour in light, so named tiers were
  not distinct values. Menu hover was invisible because items used
  `hover:bg-surface-raised` inside containers using `bg-surface-overlay` — the
  same colour. And dark could not express depth because the ramp bottomed at
  `#040404`, below where Material and Carbon deliberately stop.

  The common cause: tiers named by role and valued by aliasing, with nothing
  enforcing distinctness, and dark treated as light with the step numbers swapped.

  **The model.** One surface per theme. Borders mark objects, fills mark regions.
  In light the page, a panel and an overlay are all `#ffffff` — an edge is what
  makes a card a card. Dark has room above the page, so panels genuinely lift.
  Full reasoning in `docs/plans/implemented/2026-08-26-surface-model-rebuild.md`.

  ## Breaking

  **`surface-raised` is now `surface-panel`** (`-hover` and `-active` follow). In
  light it is not raised — it is the same white as the page, so the name was a
  lie. The old names still resolve as deprecated aliases and are removed next
  major, so nothing breaks the moment you upgrade.

  **`surface-chrome` is removed.** Chrome is an arrangement decision, not a theme
  value — a shell's chrome is decided by which shell you picked. Use
  `surface-base`.

  **Shipped as a minor, and this is the one thing in it that can actually break
  you.** Everything else in this release is aliased. `surface-chrome` is not — if
  you reference it, the class stops resolving on upgrade. Pre-1.0 we bump minor
  for breaking changes rather than reserving major for a stability promise the
  system is not ready to make, so read this section rather than trusting the
  version number. `shilp-sutra/no-renamed-surface-token` flags every use.

  **Run the codemod, do not find-and-replace.** A new eslint rule,
  `shilp-sutra/no-renamed-surface-token`, ships an autofix:

  ```
  pnpm eslint . --fix
  ```

  It is not a rename. **37 references are a retarget, not a rename** — a hover
  painted with a container value is invisible now that base, panel and overlay
  share a colour in light. The rule tells `hover:bg-surface-raised` (retarget to
  `-panel-hover`) from `bg-surface-raised` (rename to `-panel`), and knows that
  `dark:` and `md:` are not interaction states. A blind rename ships 37 invisible
  hover states.

  It reports template literals without fixing them — a `TemplateElement`'s range
  covers its delimiters, so rewriting one destroys the literal. Those need a human.

  **The neutral ramp is de-warmed and the dark end lifted.** Every step is now pure
  grey (chroma 0), and dark lightness rises by 0.037 so surfaces have somewhere to
  stack. This changes the actual colour of all text and every border, not only
  surfaces. Dark page is now `#0a0a0a` and a dark panel `[#171717](https://github.com/devalok-design/shilp-sutra/issues/171717)`.

  **Object borders are translucent.** `surface-border-subtle` / `-border` /
  `-border-strong` are now black at 5/9/14% in light and white at 6/10/16% in dark,
  so an edge darkens whatever it lands on and can never coincide with it. On white
  the default edge computes to `#e8e8e8`.

  **Control borders are a separate family.** `surface-border-interactive` and
  `-interactive-strong` are solid and carry the WCAG 1.4.11 contrast that inputs,
  checkboxes and switches need. Decorative edges are no longer constrained by it —
  which is why our card edges were darker than every peer system's.

  ## Other changes

  **Shadows are scoped to floating things.** Cards, panels and the inset canvas
  lose theirs; menus, dialogs, popovers, tooltips and control thumbs keep them.
  Interactive cards now change surface on hover rather than gaining a shadow —
  they keep their small motion lift. `Surface elevation="raised"` and `Card
variant="elevated"` keep their shadows: those are explicit opt-ins, not panels
  that happen to sit on a page. `--shadow-strength` remains as the consumer dial.

  **A second new lint rule**, `shilp-sutra/no-subtle-text-on-sunken`, flags
  `text-surface-fg-subtle` on `bg-surface-sunken` — 4.38:1, under AA. Not
  autofixable: swapping to `fg-muted` changes the text's visual weight, which is
  the author's call.

  **A new tint dial** — `Neutral` / `Subtle` / `Medium` / `Strong` — washes the
  page, canvas and chrome toward the brand's own accent hue while cards, overlays
  and hover states hold neutral. Content sits on a true surface, and above
  `Neutral` a light card stops matching the page, so cards lift for free.

  **`AvatarGroup`'s `borderColor`** accepts `'surface-panel'`. `'surface-raised'`
  still works — a widening, so this is not a break.

  **Wells take `fg-muted`, not `fg-subtle`.** Our faintest text on our quietest
  ground measured 4.38:1, under AA. A pairing mistake rather than a token defect.

  **The lint gate now reaches stories.** `*.stories.tsx` was in a global ignore,
  and a global ignore cannot be re-included by a later `files` block — which is
  how 24 deprecated `surface-1` / `surface-2` references survived in the files
  people copy from. Fixed, and the token rules now run there.

### Patch Changes

- [#274](https://github.com/devalok-design/shilp-sutra/pull/274) [`f497a6e`](https://github.com/devalok-design/shilp-sutra/commit/f497a6e4e16200cabf0145461b4be6281738585c) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - fix colour-contrast failures in alerts, badges, field placeholders and the chat surfaces

  **Alert's dismiss button was effectively invisible on solid variants.** It was `text-surface-fg-subtle` regardless of variant, so on a saturated step 9 fill it measured 1.07:1 on info, 1.04:1 on error and **1.01:1 on success**, which is no contrast at all. It now inherits the alert's own foreground on solid, exactly as the title and body already do, and measures 4.66 to 7.76 across the five intents.

  **Badge category labels failed AA in dark mode.** The seven category colours painted their solid label with a hardcoded `text-white`, but category step 9 _lightens_ in dark mode, the opposite of the intent ramps. Light passed at 4.59 to 5.10; dark landed at 3.28 to 3.70 on 10px text. Adds `--color-category-fg`, which resolves to `--neutral-0` in light and `--neutral-1` in dark, so it inverts with the theme. Measured 4.59 to 4.97 in light and 5.55 to 6.24 in dark across all seven.

  **Input, Textarea, Select and Combobox placeholders missed AA in light.** `surface-fg-subtle` is compliant on the page canvas, but these controls sit on a tinted field fill, where the same token measures 4.14:1. Placeholders are body sized, so the bar is 4.5. All four now use `surface-fg-muted` (6.63:1) — Combobox included, which the first pass missed. The token itself is unchanged, because it is correct on the page canvas and has around 290 other usages.

  **Seven chat surfaces used opacity to quieten text, which quietens contrast with it.** `Message` timestamps, edited and system markers, `DateSeparator`, `SystemMessage`, and the `MessageInput` / `RichChatInput` disclaimers all set `text-surface-fg-subtle/50` (or `/60`). Composited against the surface that is **2.011:1** in light, 2.369:1 at `/60`, and 2.422:1 in dark — under half the 4.5 bar, in both themes. `MessageInput`'s placeholder was the same, at 2.011:1.

  Opacity was doing a job a token already does. All seven drop the modifier and keep `surface-fg-subtle`, the quietest compliant token, so the visual hierarchy is unchanged while the measurement moves to 5.061:1 light and 6.521:1 dark. The placeholder joins the other field controls on `surface-fg-muted`.

  DataTable's filter and search placeholders also use `surface-fg-subtle`, and were checked rather than assumed: they render `bg-transparent` over the page or a panel — both white in light — where the token measures 5.061:1 and passes. They are left alone.

  The first three were found by porting the design system into Figma and resolving each component's real foreground-on-background pair through the variable chain, rather than by reading tokens in isolation. The rest were found by re-checking that claim: **Combobox had been listed as fixed and was not**, and grepping for what survived turned up the opacity family, which no rule catches because the token is compliant and the modifier is what breaks it.

## 0.56.0

<!-- breaking-summary:start -->

> ### ⚠️ Breaking in 0.56.0
>
> - build!: externalize TipTap + the class utilities, drop `use-sync-external-store`, and remove the `postinstall` entirely
>
> See [`MIGRATION.md`](../../MIGRATION.md) and `docs/recipes/upgrading.md` before bumping.

<!-- breaking-summary:end -->

### Minor Changes

- [#246](https://github.com/devalok-design/shilp-sutra/pull/246) [`db55025`](https://github.com/devalok-design/shilp-sutra/commit/db55025873fe10ad95b8c97efe5515422a4a0cc3) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - build!: externalize TipTap + the class utilities, drop `use-sync-external-store`, and remove the `postinstall` entirely

  Three dependency-hygiene fixes, prompted by a public review of our install footprint. Two of the three were fair hits; investigating them surfaced a fourth, worse bug.

  **Breaking — TipTap is no longer bundled.** `@tiptap/*` and `prosemirror-*` were declared as optional `peerDependencies` **and** bundled into a 641 KB `_chunks/tiptap.js`. Consumers who followed our own peer instructions therefore ran two ProseMirror copies. ProseMirror plugin keys are module-scoped, so the copies could not recognise each other's plugins and the editors misbehaved in ways that were near-impossible to attribute. Same failure class as the framer-motion/sonner externalization in 0.37.

  If you import `RichTextEditor` or `RichChatInput`, you must now install the peers — §2a of your framework's install recipe has the exact command, or run the MCP's `preflight`. Every other component is unaffected, and the package is 641 KB smaller for everyone who never touches rich text. Twelve `@tiptap/*` packages are now declared (previously four), since the full set we import must be resolvable; two internal `prosemirror-state` imports were rerouted to `@tiptap/pm/state` so they ride the existing `@tiptap/pm` peer rather than needing their own.

  **`use-sync-external-store` is gone.** It was never ours: React 18+ has `useSyncExternalStore` built in and `primitives/_internal/react-use-is-hydrated.ts` already called it directly. The dependency existed solely to feed the bundled TipTap chunk, and left with it. Our runtime dependency list is now `class-variance-authority`, `clsx`, `tailwind-merge`, `tw-animate-css`.

  **`clsx` / `class-variance-authority` / `tailwind-merge` are externalized instead of bundled.** All three leak into our published type surface — 25 `.d.ts` files reference `VariantProps`, cva's inferred return type embeds `import('class-variance-authority/types').ClassProp`, and `utils.d.ts` imports `ClassValue` from clsx — so consumers must be able to resolve them for `tsc` to pass. Bundling a second copy on top of declaring them shipped the same code twice and stopped consumers' own copies (near-universal in shadcn-style projects) from deduping with ours. `tailwind-merge` moves from a devDependency to a declared dependency: it was already shipping, just hidden inside our bundle. All three are auto-installed with us — no consumer action.

  **No more `postinstall`. This package now runs zero lifecycle scripts on install.** The old one printed a welcome banner and wrote a project-scoped `.mcp.json` into the consumer's repo pointing at our docs MCP. The banner was noise; silently writing a config file outside our own directory to wire someone's AI agent to our server is the exact behaviour npm's install-script blocking exists to stop, and not something a design system should do to earn a place in a dependency tree. Add the MCP deliberately with `claude mcp add --transport http shilp-sutra https://shilp-sutra.devalok.in/mcp`, or copy the bundled skill — both documented in the README. Nothing to do when upgrading; to clean up after the old behaviour, drop the `shilp-sutra` entry from `.mcp.json` and delete the `node_modules/.shilp-sutra-welcomed` / `.shilp-sutra-mcp-written` sentinels.

  **Peer-map generator fix (found while doing the above).** `derive-peer-map.mjs` scanned only a component's own entry file, so peers reachable through local imports into `composed/extensions/` were never reported. Harmless while TipTap was bundled — nothing to install — but once externalized it meant a consumer could follow the recipe exactly and still hit `Cannot find module '@tiptap/core'`. The generator now walks the transitive local import graph. It also caught a pre-existing under-report unrelated to this work: `rich-chat-input` reaches `date-fns` through `_chunks/use-calendar.js` and was never listed. Under-reporting breaks builds while over-reporting only over-installs, so the graph walk deliberately errs toward listing more.

## 0.55.1

### Patch Changes

- [#245](https://github.com/devalok-design/shilp-sutra/pull/245) [`3bed2d8`](https://github.com/devalok-design/shilp-sutra/commit/3bed2d85b918db60526b323d35583645ebdb9bc2) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Fix Checkbox, Switch and Slider having **no accessible name** inside the documented `FormField` + `Label` pattern — a screen reader announced them unnamed.

  All three read `useFormField()` and wired `state`, `aria-describedby` and `aria-required`, so they looked integrated. None of them adopted `fieldCtx.inputId`, so `<Label htmlFor>` resolved to an element that did not exist. The label rendered, was visible, and was associated with nothing.

  Checkbox and Switch now adopt the field `inputId` (explicit `id` still wins), matching Input, Textarea, Select, Combobox, Autocomplete, NumberInput and ColorInput.

  Slider needed a different mechanism. Radix renders `Slider.Root` as a `<span>` — not a labellable element — and puts `role="slider"` on the **thumb**, so `htmlFor` can never reach it. The thumb now takes `aria-labelledby` from the field label instead. An explicit `aria-label` still wins, and a range slider deliberately does _not_ borrow the field label, because one label cannot disambiguate two thumbs — name each thumb yourself there.

  Found by reading the browser's accessibility tree for every labellable control in three states (no label / placeholder only / `FormField` + `Label`), rather than trusting the DOM or a scanner's summary. The three broken controls turned out to be exactly the three that `form-field-label-association.test.tsx` did not cover — the 0.49.x round fixed the text-like controls and stopped there. Every labellable control including Radio is now asserted, and the new cases assert the accessible **name** via role rather than only label association, because that is what a screen-reader user actually receives. Verified to fail without the fix and pass with it.

  No API change; no consumer action required beyond upgrading.

- [#242](https://github.com/devalok-design/shilp-sutra/pull/242) [`263a81b`](https://github.com/devalok-design/shilp-sutra/commit/263a81b5c2b5bdfa384cf943d8eb5d54219650dd) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Fix `--color-surface-fg-subtle` failing WCAG AA in the light theme, and add a gate so a contrast claim has to be computed rather than asserted.

  The token measured **4.472:1** on the light `surface-base` against AA's required 4.5 for normal text — a 0.028 miss. It is used for secondary text in 87 component files (descriptions, placeholders, captions, metadata), so every one of those was non-compliant to any audit tool a consumer runs. Dark theme was already fine at 5.816:1 and is unchanged.

  `--neutral-9` (light) goes `oklch(0.54 …)` from `0.55`, giving **4.664:1**. The two are visually near-indistinguishable — the fix costs nothing to look at and moves the token from failing to passing.

  The intermediate `0.545` also clears, at 4.567, and was rejected: 0.067 of headroom means a later tweak to `surface-base` would silently push it back under. That is not hypothetical — the token already carried the comment `/* darkened for WCAG AA 4.5:1 */`, so a previous adjustment had been made with exactly this intent and landed short. The value looked right, the comment claimed it was right, and nothing verified it. It reached npm and was found by an external accessibility audit of rendered output.

  So the durable part of this change is the new gate. `scripts/audit-contrast.mjs` computes OKLCH → sRGB → WCAG relative luminance straight from `primitives.css` and fails the release if a listed body-text pairing drops under AA. It runs in `pre-publish-audit`, and is verified in both directions: it reports the exact `4.472 / −0.028` on the old value and passes on the new one. Four pairings are covered today (`surface-fg-subtle` and `surface-fg-muted`, each on `surface-base`, in both themes).

## 0.55.0

### Minor Changes

- [#238](https://github.com/devalok-design/shilp-sutra/pull/238) [`52cf405`](https://github.com/devalok-design/shilp-sutra/commit/52cf4059a61345c5a8c0f2d943fa3f8ca0b1ea0f) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Fix three faults that made the published type declarations unusable for anyone type-checking them, and drop three dependencies that were never needed.

  Reported by a consumer who installed 0.54.0 and hit "a ton of TS errors from your package's `.d.ts` file". Reproduced exactly: one `import { Button } from '@devalok/shilp-sutra/ui'` produced **78 errors**.

  All three faults were invisible on the most common consumer config (`moduleResolution: "bundler"` + `skipLibCheck: true`), which is why they shipped. They appear the moment a consumer turns on declaration checking.

  **`"use client"` no longer emitted into `.d.ts`** — 209 of 284 published declaration files began with a `"use client"` prologue. A `.d.ts` is an ambient context, so that is a statement, and every one was `error TS1036: Statements are not allowed in ambient contexts`. The directive is a bundler/RSC runtime concern, read off the `.js` module graph; declarations are erased before anything runs. `inject-use-client.mjs` now skips `.d.ts` and strips any stale directive.

  **No more undeclared type imports** — `split-button.d.ts` referenced `@floating-ui/dom` and seven files referenced `@tiptap/core` / `@tiptap/react` / `@tiptap/suggestion`, none of them declared anywhere: `error TS2307: Cannot find module`. The cause was a rule that only held for runtime — a module is a consumer peer _iff_ the build externalizes it. Rollup bundles TipTap's JavaScript, but TypeScript's declaration emitter does not bundle third-party types, so the bare specifier survived into our `.d.ts` with nothing declaring it.

  - `@floating-ui/dom`'s `Placement` is now inlined as `SplitButtonPlacement` (same twelve members, also exported) — no install, no leak.
  - `@tiptap/core`, `@tiptap/react` and `@tiptap/suggestion` are now **optional, types-only peers**. The runtime stays bundled; install them as devDependencies only if you import `RichTextEditor` / `RichChatInput` and want the editor object typed. `derive-peer-map.mjs` understands this category, so `preflight` and the recipe tables say "types only" rather than implying a runtime need.

  **Relative imports in `.d.ts` now carry explicit `.js` extensions** — 234 extensionless specifiers broke `moduleResolution: "node16" | "nodenext"` (TS2834/TS2835). Directory specifiers resolve to `/index.js`. A new `fix-dts-extensions.mjs` post-build step handles this.

  **Three dependencies removed — no consumer action required.** `diff`, `frimousse` and `@emoji-mart/data` were declared as runtime dependencies while already being fully bundled into `dist`, so every consumer installed packages they also received a copy of. Nothing resolves them at runtime and nothing references them in the types. Dependencies drop from seven to four; the remaining four are all genuinely required — `class-variance-authority` and `clsx` appear in our published types, `tw-animate-css` is resolved by your CSS build, and `use-sync-external-store` is an externalized TipTap transitive.

  **Two more faults, found only under pnpm.** All of the above was verified with npm, which hoists dependencies flat and auto-installs peers — so an undeclared package still resolves and a forgotten peer still appears. Re-running the same verification under pnpm's isolated layout surfaced two further problems, both of which ship in 0.54.0 today:

  - **`@tiptap/pm` was missing from the peer set.** TipTap's own declarations import `@tiptap/pm/state` and TipTap declares `@tiptap/pm` as _its_ peer, so `pnpm add -D @tiptap/react` still left six `TS2307` errors from inside TipTap. This is not derivable from our imports — the requirement lives in the peer's types — so `derive-peer-map.mjs` gains an explicit companion map.
  - **Two 0-byte emitted modules** (`dist/ui/toast-types.js`, `dist/ai/types.js`). A types-only entry has no runtime content, so the bundler emits an empty file while `exports` still advertises a runtime path. An empty file gives Node's module-type detection nothing to read, and under pnpm's symlinks that ambiguity throws `ERR_REQUIRE_CYCLE_MODULE` on import. A new `fix-empty-modules.mjs` gives them an `export {}` body.

  **Five gates added, so this class cannot ship again.** The 45 existing gates all passed on the broken release because our own consumer smoke test set `skipLibCheck: true` — the exact setting that hides it — and installed npm-style.

  - `scripts/audit-dts.mjs` — no directive prologue, no undeclared bare specifier, no extensionless relative specifier, no 0-byte emitted module.
  - `scripts/consumer-strict-install.mjs` — pnpm with hoisting disabled and auto-install-peers off, importing all 150 subpath exports and checking both types and runtime. This is the gate that found the two faults above.
  - `attw` (pinned, not `npx @latest`) in the pre-publish audit, ignoring only the two by-design rules — ESM-only, and node10's inability to read `exports`.
  - The smoke consumer now runs with `skipLibCheck: false`.
  - The smoke consumer type-checks across `bundler` × `nodenext` × `skipLibCheck` on/off.

  Verified against a packed tarball: 150/150 subpaths type-check clean under pnpm at `skipLibCheck: false` and 150/150 import cleanly at runtime; all four tsconfig combinations report zero errors; `attw`'s `InternalResolutionError` count goes from 301 to 0. Also verified React 18, `require(esm)` on Node 22.12+, a real Tailwind 4 build emitting every DS utility, and an end-to-end Vite app that builds, server-renders, and passes 13 browser interaction checks with no console errors.

  Two behaviours are documented rather than changed, in `docs/recipes/troubleshoot.md`: legacy `moduleResolution: "node"` cannot resolve our subpaths (it predates `exports`), and the package is ESM-only, so CommonJS callers need a dynamic import.

## 0.54.0

<!-- breaking-summary:start -->

> ### ⚠️ Breaking in 0.54.0
>
> - remove(shell)!: `AppSidebar` removed — compose the `Sidebar` primitives or the `sidebar-app` preset
>
> See [`MIGRATION.md`](../../MIGRATION.md) and `docs/recipes/upgrading.md` before bumping.

<!-- breaking-summary:end -->

### Minor Changes

- [#226](https://github.com/devalok-design/shilp-sutra/pull/226) [`461c9bf`](https://github.com/devalok-design/shilp-sutra/commit/461c9bf7adebfc864188444f5fe2aa6b164de93e) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - fix(avatar-group): a11y + motion polish (finish-bar-v2 audit)

  Public API unchanged (one additive prop: `label`). Fixes the two P0s that pinned
  the audit score plus P1/P2 cleanups.

  - **a11y (P0):** each avatar is now a focusable `<button>` with the `focus-ring`
    util + `aria-label`, so member names are reachable by keyboard/AT (they were on
    non-focusable `<div>`s → hover-only). Empty `users` renders nothing instead of a
    focusable "0 team members" group.
  - **motion (P0):** the hover/focus spread + peer-dim are driven by framer
    (`animate={{ x }}`) so `MotionConfig` / `prefers-reduced-motion` governs them —
    no positional animation under reduced-motion.
  - **motion (P1):** avatars and the `+N` badge animate the spread **together** on DS
    spring/duration tokens (avatars used to snap while `+N` glided; off-token
    `duration-300 ease-out` removed).
  - **compose (P1):** the `+N` badge is an `<Avatar>` + `<AvatarFallback>` now,
    deleting the duplicate `avatarSizeVariants` CVA + text-size map.
  - **fix (P1):** the dead indicator ternary is resolved — `admin` dot is
    `bg-warning-9` (matches the docs), `lead` stays accent.
  - **P2:** `max` clamped ≥ 1; ring-offset follows `borderColor` (no seam on a
    `surface-base` blend); `Record` maps tightened to the `AvatarSize`/`AvatarRing` unions.

- [#227](https://github.com/devalok-design/shilp-sutra/pull/227) [`bbbb578`](https://github.com/devalok-design/shilp-sutra/commit/bbbb578e7a7db421e00c962217020d0cfd3e9477) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - fix(bulk-action-bar): ARIA toolbar keyboard model + a11y + composability (audit)

  Non-breaking (additive props). Fixes the P0 keyboard trap + P1/P2 gaps.

  - **a11y (P0):** roving `tabIndex` now sits on the real `<Button>`s, not a wrapper
    `<div>`, so keyboard users can **activate** actions (Enter/Space), not just move
    the ring past them. Single tab stop with Arrow/Home/End roving across ALL controls
    (Select-all, actions, Clear) per the ARIA Toolbar model. Locked by a new
    arrow-then-Enter regression test.
  - **a11y (P1):** inline confirmation is `role="group"` + `aria-live="assertive"`;
    focus moves to Confirm on open and restores to the action on Cancel/Escape.
  - **RTL (P1):** logical positioning (`start-1/2`) + Arrow Left/Right mirrored under
    `dir="rtl"`.
  - **api (P1):** `forwardRef` + spreads `HTMLAttributes`; action `color` widened to
    the full Button union (`accent | error | success | warning | info | neutral`) —
    was 2 of 6. New additive `loading` per-action pending spinner.
  - **motion (P2):** `springs.smooth` for the slide + `useReducedMotion` guard
    (opacity-only under `prefers-reduced-motion`).
  - **docs:** prop table corrected to match source (`icon = IconInput`, full color
    union, `totalCount`/`onSelectAll`/`loading`/confirm props).

- [#217](https://github.com/devalok-design/shilp-sutra/pull/217) [`3bdd137`](https://github.com/devalok-design/shilp-sutra/commit/3bdd137d7342c5ee08b42c1cc62415a2d2181e62) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - fix(combobox): trigger is now `div[role=combobox]`, not a `<button>` — fixes invalid nested buttons in multi-select

  In multi-select mode the trigger rendered selected chips whose remove-`×` are
  `<button>`s **inside** the trigger `<button>`. A button cannot legally contain a
  button — the browser silently splits the DOM (mangling pill layout), the remove
  click can be swallowed, and screen readers misreport what's actionable.

  The trigger is now a `<div role="combobox" tabindex="0">` — the W3C
  select-only-combobox pattern (the same structure MUI, eBay MIND, and React Aria
  use). Chip remove-buttons are now legally nested, layout is stable, and the
  remove affordance is reliably clickable. Single-select is visually and
  behaviourally unchanged.

  **Potentially breaking:**
  - The forwarded `ref` type changes from `HTMLButtonElement` to `HTMLDivElement`.
    A consumer typing the ref as `HTMLButtonElement` will need to update it to
    `HTMLDivElement`. `.focus()` etc. are unaffected.
  - Disabled state is now conveyed via `aria-disabled` + `tabindex="-1"` (a div has
    no `:disabled`). A test asserting `toBeDisabled()` on the trigger should assert
    `aria-disabled="true"` instead. Keyboard open (Enter / Space / ArrowDown) and
    Radix's disabled-blocking are preserved.

- [#229](https://github.com/devalok-design/shilp-sutra/pull/229) [`67c80cf`](https://github.com/devalok-design/shilp-sutra/commit/67c80cfff2233d10e136a9b9a368903f281cabbc) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - fix(error-boundary): alert a11y + boundary contract parity (audit)

  All additive (non-breaking).

  - **a11y (P0):** the message region is `role="alert"` (assertive live region) — screen
    readers announce the error when it appears (there was no live region; the axe tests
    passed only because axe can't detect a _missing_ one). Focus moves to the recovery
    button when `ErrorBoundary` swaps in (`autoFocusReset`).
  - **security (P1):** the raw `error.message` is gated behind development — production
    shows the friendly status-mapped copy (no internal-detail leak); the real message
    stays in the dev-only stack block.
  - **api (P1):** `ErrorBoundary` now implements `componentDidCatch` → `onError(error, info)`
    (wire Sentry/logging), and `ErrorDisplay` gains an `actions` slot for a secondary
    recovery action (default "Try Again" only when absent).
  - **api (P2):** `resetKeys` — the boundary auto-recovers when a dependency changes
    (react-error-boundary parity); the `fallback` render-prop now receives a guaranteed
    `onReset`.
  - **visual (P1/P2):** dead `border-card-strong` → `border-card`; `min-h-[60vh]` gated
    behind a `fullPage` prop (default true) so inline boundaries don't force viewport height.
  - **docs:** documented the full `ErrorBoundary` API + the new props.

- [#230](https://github.com/devalok-design/shilp-sutra/pull/230) [`6efb64d`](https://github.com/devalok-design/shilp-sutra/commit/6efb64d7707a6bbc6c6016b0b961bc6249914123) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - fix(master-detail): a11y naming/live region + selection ownership (audit)

  Additive (non-breaking — controlled `selected` + explicit `active` still work).

  - **a11y (P0):** the `listbox` now has an accessible name via a `label` prop
    (`aria-label`) — it was a nameless listbox to screen readers. The detail pane is a
    `role="region"` `aria-live="polite"` region, so AT users are told the detail changed
    when the selection swaps (was a silent swap).
  - **api (P1):** selection ownership — put `value` on each `MasterDetail.ListItem` and
    `onSelect` / `defaultSelected` on the root; `active` + `aria-selected` derive from
    context automatically. No more hand-wiring `active={id === sel}` **and** `onClick` on
    every row (the DS `value`/`onSelect` model). Controlled `selected` is unchanged.
  - **motion (P2):** the mobile detail slide is gated behind `useReducedMotion`
    (opacity-only / instant under `prefers-reduced-motion`).
  - **RTL (P2):** list divider `border-r` → `border-e`; the mobile back arrow mirrors
    under `dir="rtl"`.
  - **cleanup:** removed the dead `itemCount` context; roving `activeIndex` derives from
    `value` or an explicit `active`.

  Follow-ups noted (not in this change): `asChild`/`href` rows, typeahead, per-item disabled.

- [#221](https://github.com/devalok-design/shilp-sutra/pull/221) [`1596a6f`](https://github.com/devalok-design/shilp-sutra/commit/1596a6fb0edbd8d9db1413c90ec0d59e5d7e22c0) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - remove(shell)!: `AppSidebar` removed — compose the `Sidebar` primitives or the `sidebar-app` preset

  **BREAKING (beta 0.x).** The config-driven `AppSidebar` shell wrapper is removed,
  along with its config types (`AppSidebarProps`, `NavGroup`, `NavItem`,
  `NavSubItem`, `SidebarUser`, `SidebarPromo`, `SidebarFooterConfig`) and the
  `@devalok/shilp-sutra/shell/sidebar` subpath export.

  **Why.** The `Sidebar` primitives (`@devalok/shilp-sutra/ui/sidebar`) are already
  fully composable — logo, grouped nav, collapsible sub-items, badges, group
  actions, user footer. The wrapper only re-expressed those primitives through a
  data-shape config, and every new pattern meant a new config prop. We're moving to
  the shadcn model: **compose the primitives, or copy a preset and own it.**

  **Migration.**
  - Fastest: `npx shadcn@latest add @devalok/sidebar-app`, then replace
    `<AppSidebar navGroups={…} user={…} currentPath={…} />` with the pasted
    `<SidebarApp/>` and wire your router `Link` + active path. Preset gallery:
    https://shilp-sutra.devalok.in/presets (also `sidebar-projects`,
    `sidebar-client`, `sidebar-minimal`).
  - Or compose `@devalok/shilp-sutra/ui/sidebar` directly.

  The `Sidebar` **primitives are unchanged** — only the wrapper on top of them is
  gone. See BREAKING.json (0.54.0) + MIGRATION.md for the full symbol list.

- [#228](https://github.com/devalok-design/shilp-sutra/pull/228) [`42b3b50`](https://github.com/devalok-design/shilp-sutra/commit/42b3b50acf08770b1d73833fe248c78e2d04ecbc) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - fix(skeletons): unify shimmer (S6) + a11y status region (audit)

  `loading-skeleton` (Card/Table/Board/List) + `page-skeletons` (Dashboard/ProjectList/
  TaskDetail). Non-breaking (additive `label` prop).

  - **shimmer unify (S6, P0):** dropped every `bg-surface-raised-hover` fill override —
    all bars now inherit the base `Skeleton`'s `skeleton-base`, so the system shimmers
    from ONE source and bars no longer disappear in forced-colors (Windows HCM).
  - **a11y (P0):** each root is a `role="status"` + `aria-busy` region with an sr-only
    label (loading was silent to AT — every child `Skeleton` is `aria-hidden`). New
    optional `label` prop.
  - **state (P1):** count props (`rows`/`columns`/`cardsPerColumn`) clamped with
    `Math.max(0, floor(...))` — `rows={-1}` / `NaN` can't throw a `RangeError`.
  - **motion (P1):** removed the inert `animationDelay` (it sat on non-animated wrapper
    divs and never fired).
  - **cohesion (P1):** shells use `border-card` + `rounded-surface` (Card's vocabulary)
    rather than `border-card-strong` / `rounded-overlay-lg` (Dialog radius);
    page-skeletons' misleading `shimmer` fill constant removed.
  - **docs:** page-skeletons no longer falsely claims it's "Built on LoadingSkeleton".

### Patch Changes

- [#231](https://github.com/devalok-design/shilp-sutra/pull/231) [`5f054fd`](https://github.com/devalok-design/shilp-sutra/commit/5f054fd3adb6a0245d06cbff6e5df31f8106b4b2) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - fix(file-upload): focus-visible ring + motion hygiene (audit)

  No API change — a11y + motion fixes.

  - **a11y (P0):** the keyboard-operable `role="button"` drop zone now has the DS
    `focus-ring` — a `div[role=button]` gets no usable UA focus outline, so keyboard
    users had no visible focus (WCAG 2.4.7).
  - **a11y (P1):** the disabled drop zone is `tabIndex={-1}` (leaves the tab order) to
    match its `aria-disabled` — it was still focusable while disabled.
  - **motion (P1):** the progress bar animates `scaleX` on a full-width child
    (`transform-origin: left`) instead of `width` — compositor-only and honored by
    `prefers-reduced-motion` (a `width` animation slips past `MotionConfig`).
  - **motion (P1):** removed the default 5-keyframe error shake; the alert now fades/
    slides in calmly.
  - **visual (P2):** the drop zone rests on `bg-surface-base` and tints on hover — the
    hover token was being used at rest; adds real hover feedback.

  Follow-up (not in this change): compose the compact variant on `<Button>`.

- [#223](https://github.com/devalok-design/shilp-sutra/pull/223) [`a0c4c73`](https://github.com/devalok-design/shilp-sutra/commit/a0c4c7306fe6124ba3a60a26dd91f5ec2d4a5b8a) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - fix(docs): correct doc↔source drift in 6 components (finish-bar-v2 audit S3)

  Six shipped docs made claims the source contradicts — actively misleading AI
  agents and consumers. Corrected against source (source is truth):

  - **rich-chat-input** (P0): prop table was materially wrong — `onSubmit` is
    `(message: RichChatInputMessage) => void` (not `(html, plainText)`); removed the
    non-existent `maxRows`; added the `inline` variant + `charCountDisplay`,
    `content`, `onVoiceRecord`, `onTranscribe`, `maxDuration`, `replyTo`,
    `actionButton`, `emojiSet`, `onSchedule`, `sendOptions`; fixed `ChatToolbarItem`
    (no `attach`; adds `blockquote`/`link`); documented `RichChatInputMessage`.
  - **slider**: doc claimed Slider does NOT consume FormField — it does (a11y wiring:
    aria-invalid/describedby/required); reworded to "consumes for a11y, no visual
    validation treatment."
  - **search-input**: removed the false "Escape auto-clears via type=search" claim
    (never wired); added the shipped `xs` size (was `sm|md|lg`).
  - **command-registry**: `icon` is `IconInput` (not `ReactNode`); the pages/adminPages
    split is organizational, NOT access control — clarified the component enforces
    nothing (authorize on the server). Fixed the shell Introduction table's phantom
    "register/unregister/search" API to the real contract.
  - **app-command-palette**: role detection is case-sensitive (`'Admin'`/`'SuperAdmin'`);
    fixed the example's `role: 'admin'` and documented the footgun.
  - **simple-tooltip**: it always mounts its own `TooltipProvider` and does NOT inherit
    an ancestor's `delayDuration` (doc claimed it "respects it if present").

  Docs-only; no runtime or type changes.

- [#234](https://github.com/devalok-design/shilp-sutra/pull/234) [`670c275`](https://github.com/devalok-design/shilp-sutra/commit/670c275df9a8d5f274a0ad9e85c4b618bbba7977) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - fix: P2 audit sweep — notification-preferences a11y names + split-button doc accuracy

  - **notification-preferences (P1 a11y):** the per-row mute `Switch` and min-tier
    `Select` now have accessible names (`aria-label`) — every row's inline controls
    announced their value with no "what" (WCAG 4.1.2). Names include the channel +
    project (e.g. "Mute In-App for Karm V2").
  - **split-button (docs):** corrected the Composability section — it falsely claimed
    SplitButton _inherits_ Button's variant/color/size vocabulary and `ButtonGroup`
    context (it re-implements styling locally and ignores group context). Dropped the
    stale "arrow-key nav planned for 0.45.0" changelog line.

  Deferred (bigger/riskier, noted for a future pass): derive split-button's half styling
  from `buttonVariants` (layout-sensitive), and de-duplicate the context-menu/menubar
  Radix-twin plumbing.

- [#232](https://github.com/devalok-design/shilp-sutra/pull/232) [`03b32e4`](https://github.com/devalok-design/shilp-sutra/commit/03b32e443058c91024ee00f6afda00d92c5efbe9) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - fix: P2 audit sweep — spinner reduced-motion contract, icon-button touch target, separator stories

  - **spinner (P1):** `onComplete` now fires under `prefers-reduced-motion`. The static
    success/error paths render without an `onAnimationComplete`, so the documented
    `onComplete` callback was silently dropped for reduced-motion users — a flow that
    advances on the success tick would stall. It now fires from an effect when the final
    state mounts, regardless of motion preference.
  - **icon-button (P1):** `sm` (32px) and `md` (40px) icon buttons now carry the
    `touch-target` util — an invisible ≥44px press region (visual size unchanged) so
    keyboard/touch targets meet WCAG 2.5.5. `lg` (48px) already cleared it. JSDoc
    taxonomy corrected (adds `soft`; real color axis).
  - **separator:** dropped the dead `variant` radio control from Storybook (the prop is a
    no-op since 0.45.0; the control advertised a feature that does nothing). The prop's
    removal itself is a breaking change deferred to the next major.

- [#233](https://github.com/devalok-design/shilp-sutra/pull/233) [`113695d`](https://github.com/devalok-design/shilp-sutra/commit/113695d5438ddf691e3d0728244f5d57c4f3c600) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - fix: P2 audit sweep — switch RTL + reduced-motion, table forced-colors selection

  - **switch (P1):** the thumb now travels toward the inline-end — mirrored under
    `dir="rtl"` (it previously slid the wrong way in RTL). The thumb spring +
    press-scale are gated behind `useReducedMotion` (instant, no scale under
    `prefers-reduced-motion`).
  - **table (P1):** the selected-row tint (`accent-3`) gets a `forced-colors:outline`
    fallback so selection survives Windows High-Contrast Mode (the tint collapses to
    Canvas with no cue otherwise).

## 0.53.0

### Minor Changes

- [#186](https://github.com/devalok-design/shilp-sutra/pull/186) [`ce3fd1b`](https://github.com/devalok-design/shilp-sutra/commit/ce3fd1ba94f523644ba781997138f547386e6c1e) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - **Autocomplete rebuild (finish-bar).** Re-parented onto the DS `Input` primitive instead of a hand-rolled `<input>`, closing the composition drift and a painted-error gap, and adding the capabilities that put it at market parity.

  - **Composes `Input`** — inherits `size`, error/`state` painting, read-only, hover, and FormField auto-consumption. (Previously re-rolled the field: `ring-offset`/`focus-visible` drift from `Input`, hardcoded height, and it read FormField `error` but never painted it.)
  - **Uncontrolled mode** — new `defaultValue`.
  - **`size` / `state`** forwarded to the field.
  - **Async** — new `isLoading` + `loadingText` (spinner in the field and the listbox).
  - **`renderOption`** slot for custom option content; default now **bolds the matched substring** in each option.
  - Dropped a keystroke-frequency stagger animation, a dead cleanup effect, and copy-pasted AI-filler JSDoc. Option labels truncate. Dropdown fade is reduced-motion gated.
  - Doc corrected (it DOES auto-consume FormField, via Input).

  Non-breaking: the `value` object API + `onValueChange` are unchanged; new props are additive.

- [#184](https://github.com/devalok-design/shilp-sutra/pull/184) [`2ed13fd`](https://github.com/devalok-design/shilp-sutra/commit/2ed13fd1874f5d5e45ba8fa48afffa961c990c87) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - **BottomNavbar rebuild (finish-bar).** The overflow "More" menu is now the DS `Sheet` (`side="bottom"`) instead of a hand-rolled `role="dialog"`, so it inherits focus trap, scroll lock, return-focus, `aria-modal`, and `aria-haspopup`/`aria-controls` trigger wiring — closing a real accessibility gap in primary mobile navigation.

  - **Role gating (new):** `BottomNavItem` gains `roles?: string[]` (visible only when `user.role` matches) and `canView?: (user) => boolean` (arbitrary logic, wins over `roles`). The previously-inert `user` prop now drives this. Non-breaking — items with neither field are always visible.
  - **`indicator` (new):** default **`pill`** (Material-3 tonal pill behind the icon), plus `underline`, `tint` (whole-cell), and `none` (no shape — pair with `activeIcon` for the iOS filled look). The active indicator **animates** — a shared-element (`layoutId`) that slides to the selected item and fades in on first appearance.
  - **`labelVisibility` (new):** `'always'` (default) or `'selected'` (labels only for the active item, for narrow viewports).
  - **`activeIcon` (new):** a per-item filled/alternate icon shown while the route is active (falls back to `icon`) — the iOS/Material filled-when-selected affordance. Icon lozenge padding tightened so icon-only items (e.g. `labelVisibility="selected"`) read less airy.
  - Composes `Badge` for notification counts (was re-rolled); Sheet's built-in close replaces the sub-44px hand-rolled one.
  - Label truncation + logical (RTL-safe) properties; overflow grid adapts to item count instead of a fixed 4 columns.
  - Notification-badge `zoom-in` animation is now reduced-motion gated.
  - Restored test coverage (RTL + vitest-axe: active state, badges, role gating, More-sheet open/close).

- [#185](https://github.com/devalok-design/shilp-sutra/pull/185) [`f088c92`](https://github.com/devalok-design/shilp-sutra/commit/f088c92d0f5653952431e721c9f610d220011d98) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - **PriorityIndicator rebuild (finish-bar).** Recomposed on the `Badge` primitive instead of a bespoke re-rolled chip, fixing two P0s (unguarded infinite motion + no compact accessible name) and the radius/motion drift from `Badge`.

  - **Severity by weight, not motion.** URGENT is now a solid `Badge` (static, high-contrast) so the top tier reads at a glance. The perpetual scale-pulse is **removed** (it was unguarded infinite motion — WCAG 2.2.2 Pause/Stop/Hide). No animation at all now.
  - **Real compact a11y.** Icon-only chips carry `role="img"` + `aria-label` (was a mouse-only `title` on a `<div>`).
  - **New `iconOnly`** replaces the dead `display` CVA axis (both its branches emitted empty strings). `display` is kept as a **deprecated alias** (`'compact'` → icon-only).
  - **New `children`** overrides the label for i18n / custom copy.
  - Unknown `priority` values now fall back to MEDIUM instead of throwing.
  - Doc corrected (LOW = slate, not success; not server-safe).

  Note: because it now composes `Badge`, the rendered element (and forwarded `ref`) is a `span` rather than a `div`, and the chip uses `Badge`'s pill radius. Behavioral API (`priority`) is unchanged.

- [#187](https://github.com/devalok-design/shilp-sutra/pull/187) [`bd929e0`](https://github.com/devalok-design/shilp-sutra/commit/bd929e0a71a6a876b467a4832ae2ae3831f8ea45) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - **ScheduleView rebuild (finish-bar).** Fixes the P0 a11y flood, the overlapping-event illegibility, the stale now-line, and the surface/border regression.

  - **No more phantom tab stops.** Slots are focusable/keyboard-navigable only when `onSlotClick` is set; otherwise they're inert grid lines. A read-only week view previously exposed ~140 sequential tab stops. Interactive slots now use **roving tabindex + Arrow/Home/End** navigation (RTL-aware) — one tab stop into the widget.
  - **Overlapping events** partition into side-by-side columns (greedy interval colouring) instead of stacking on top of each other.
  - **Live now-line** — ticks every minute and scrolls into view on mount (was frozen at mount time).
  - **Surface fix** — shell uses the `surface-2` card tier + `rounded-surface` + a real border (was `surface-raised` + the dead `border-card-strong` class).
  - **RTL** — logical properties throughout; now-dot centered via transform.
  - **New props:** `selectedEventId` (rings the active event), `renderEvent` (custom event body), `header` (toolbar slot), `emptyState`, `height`.

  Non-breaking: `view`/`date`/`events`/`onEventClick`/`onSlotClick` unchanged; new props additive.

  Scope note: full ARIA grid-matrix semantics (`role="grid"` with row/column indices) were intentionally not adopted — the component stays a labelled `region` with keyboard-navigable slots, which is honest and lint-clean rather than a partial/broken grid.

### Patch Changes

- [#182](https://github.com/devalok-design/shilp-sutra/pull/182) [`c441b72`](https://github.com/devalok-design/shilp-sutra/commit/c441b720868ccd85f21edf157954fd036e6fd2e1) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Two DS-wide fixes from the finish-bar audit:

  - **Reduced motion respected without a provider.** `useMotion()` now falls back to the OS `prefers-reduced-motion` setting when no `<MotionProvider>` is mounted (previously the context default hardcoded `reducedMotion: false`, so components ignored the preference unless a provider wrapped them). Every shilp-sutra component that gates animation on `useMotion().reducedMotion` now honors reduced motion out of the box; a provider remains an explicit override.

  - **`border-card-strong` is now a real utility.** It was referenced by ~11 components (kbd caps, code blocks, skeleton/panel outlines, chips) but never defined — the border fell back to `currentColor`. Added `@utility border-card-strong` mapping to the dark-mode-aware `--color-surface-border`, restoring the intended hairline.

## 0.52.0

### Minor Changes

- [#176](https://github.com/devalok-design/shilp-sutra/pull/176) [`a0107f0`](https://github.com/devalok-design/shilp-sutra/commit/a0107f0a7ea420d20da0bfb2d95544933083d86b) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Dogfood fixes: Button `info` color, Icon `style` passthrough, ColorInput hex draft, SearchInput centering, recipe/type drift.

  Addresses agent-filed feedback ([#174](https://github.com/devalok-design/shilp-sutra/issues/174), [#173](https://github.com/devalok-design/shilp-sutra/issues/173), [#143](https://github.com/devalok-design/shilp-sutra/issues/143), [#142](https://github.com/devalok-design/shilp-sutra/issues/142)):

  - **Button** — add `info` to the `color` prop (and `processingColor`). The semantic-intent set is now aligned with Card: `accent · error · success · warning · info · neutral`, so a single intent token can tint a Button + Card + Badge set. Type **widening**, non-breaking. Category hues (`teal`, `amber`, …) remain Badge-only by design — see the new color support matrix in `make-kit/foundations/color.md`. `info` is fully wired through the Button family: `ButtonGroup` dividers, `SplitButton` (both halves + divider + outline border), and the processing marching-ants overlay — previously any `color` outside the old five silently fell back to `accent` in those maps.
  - **Icon** — forwards a `style` prop to the rendered icon (all render paths: static, animated, draw, loading), so decorative `opacity`/`transform` no longer needs a wrapper `<span>`. New optional prop; non-breaking.
  - **ColorInput** — the hex field now keeps a local draft so in-progress (<6 char) typing isn't clobbered by the committed color; commits at 6 chars, discards an incomplete value cleanly on blur/close. Removes the need for consumer `pnpm patch`es. ([#142](https://github.com/devalok-design/shilp-sutra/issues/142))
  - **SearchInput** — the clear (✕) button is now vertically centered in the input; the animated wrapper was uncentered and sat a few px high. ([#143](https://github.com/devalok-design/shilp-sutra/issues/143))
  - **Docs** — fixed `useColorMode()` and `IconProvider`/`Icon size` examples that drifted from the shipped types across setup-vite / setup-remix / server-components recipes (both `skill/references` and `docs/recipes` copies) and the make-kit (`setup.md`, `foundations/dark-mode.md`, `foundations/icons.md`). `useColorMode` returns `{ colorMode, setColorMode, toggleColorMode }`; icon size is a tier (`"sm"`), never a pixel number. ([#173](https://github.com/devalok-design/shilp-sutra/issues/173))

- [#175](https://github.com/devalok-design/shilp-sutra/pull/175) [`39b593e`](https://github.com/devalok-design/shilp-sutra/commit/39b593edc830434e4f192f9f84801f32d59d09b0) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Auto-discover the docs MCP on install.

  On install the package now writes a project-scoped `.mcp.json` declaring the hosted docs MCP (`https://shilp-sutra.devalok.in/mcp`), so an AI coding agent (Claude Code / Cursor / Codex) discovers it right after `install` and the client prompts to approve it — no manual wiring. The write runs even on piped / non-TTY installs (exactly when an agent runs the install), unlike the human-facing welcome banner.

  Safety: additive merge (never clobbers other servers or an existing `shilp-sutra` entry), skips CI and dev installs, write-once via sentinel (a user who deletes `.mcp.json` is not re-nagged), never throws, and opt-out via `SHILP_SUTRA_NO_MCP=1` (or the existing `SHILP_SUTRA_NO_WELCOME=1`).

  `AGENTS.md` also now gives the one-line manual wire — `claude mcp add --transport http shilp-sutra https://shilp-sutra.devalok.in/mcp` — for agents that read the docs instead.

- [#178](https://github.com/devalok-design/shilp-sutra/pull/178) [`22a49a8`](https://github.com/devalok-design/shilp-sutra/commit/22a49a8c37de70d9b7243ec2defd8de846cde7f0) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - **SegmentedControl visual rebuild.** Reconstructed to match the modern segmented-control pattern (iOS / shadcn / Radix), fixing the muddy "edge-soup" look (a bordered + inset-shadowed track under a ring-carrying pill thumb).

  - **Rounded-rect, not full pill** — track `rounded-ds-lg`, thumb `rounded-ds-md` (inner radius sits tighter inside the track).
  - **Single edge treatment** — track is a translucent recess (`--color-segment-track`) with no border and no inset shadow; the thumb defines its own edge with one ring-less soft shadow (`--shadow-segment`). New tokens added to `semantic.css`.
  - **Dark-mode fix** — elevation inverts in dark (faint lighter track fill), so the groove reads on near-black surfaces where a "sunken" darker track vanished.
  - **`fullWidth` prop (new)** — segments split the container equally instead of hugging content; use for full-width toggles and view switchers.
  - **Motion** — crisp bounce-free thumb glide (~300ms, reduced-motion aware) plus a `motion-safe` press-scale on each segment for tactile feedback.
  - **Canonical controlled/uncontrolled API (new)** — `value` / `defaultValue` / `onValueChange`, matching Tabs/ToggleGroup. Uncontrolled mode works with `defaultValue` (falls back to the first option).
  - **44px touch targets** — each segment now meets the WCAG touch minimum (`touch-target`) while keeping its dense visual height.
  - **Option `text` widened `string` → `ReactNode`** and made optional — segments can hold a count badge/custom node, or be icon-only.
  - **Icon-only segments** — set `ariaLabel` per option for the accessible name when `text` is omitted.
  - **RTL** — Arrow-key navigation tracks reading order (ArrowLeft → next, ArrowRight → previous) in a right-to-left context.
  - **Deprecated aliases** — `variant="default"` → `"soft"`, `selectedId` → `value`, `onSelect` → `onValueChange`. All old names still accepted at runtime; update call sites (removed in a future major).

  New tokens: `--color-segment-track`, `--color-segment-thumb`, `--shadow-segment`.

## 0.51.0

### Minor Changes

- [#171](https://github.com/devalok-design/shilp-sutra/pull/171) [`f273c89`](https://github.com/devalok-design/shilp-sutra/commit/f273c89ba947796c4b7c1fd18d26eab19cf0b159) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Card `default` variant is now **tonal** — depth from a surface-tone shift plus a whisper `border-card` hairline, no drop shadow. Previously `default` led with `shadow-raised`. This aligns the base `Card` primitive with the tonal card-edge direction the rest of the DS adopted in 0.50.0 (Setu `tonal-elevation`: depth from tone, not a shadow).

  **Visual change, not an API change.** No props, types, DOM structure, or ARIA changed — a `<Card>` with no `variant` now renders with a tonal hairline instead of a shadow. Cards that want the old floated look should pass `variant="elevated"` (shadow, no border). `outline` (strong border) and `flat` (no edge) are unchanged. `StatCard` inherits this via its delegated `variant`.

## 0.50.0

### Minor Changes

- [#168](https://github.com/devalok-design/shilp-sutra/pull/168) [`1ff5ded`](https://github.com/devalok-design/shilp-sutra/commit/1ff5ded2d56b6af4ecb3b53af47b8f5482d32f66) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Setu-requested components + DS-wide anti-slop pass.

  **New / enhanced components**
  - **`Diff`** (`./composed/diff`) — version-compare viewer wrapping jsdiff: inline / split / structured `fields` (JSON) modes, word-level intra-line highlights, collapse-unchanged, per-hunk accept/reject for review flows, and a compound API (`Diff.Root` / `Diff.Summary` / `Diff.Body` / `Diff.ColumnLabels`, `useDiff`).
  - **`RichTextEditor`** — new `format="markdown"` (bidirectional Markdown via `@tiptap/markdown`), slot composition (`RichTextEditor.Provider` / `.Toolbar` / `.Content`, `useRichTextEditor`), and a built-in source-view toggle (`sourceToggle`, controllable `sourceMode`/`onSourceModeChange`, `.SourceToggle` slot).
  - **`RadarChart`** — supports up to ~16 axes (auto radial labels + truncation past ~10), `target` benchmark ring, `onAxisClick` drill-down, and `axisDescriptions` hover tooltips.

  **Anti-slop DS pass (non-breaking)**
  - Typography migrated from size-only `text-ds-*` to the semantic ramp (`text-body-*` / `text-heading-*` / `text-label-*` / `text-caption`); heading weights now semibold (was regular).
  - New `--color-surface-border-card` token + `border-card` utility — a faint card-edge hairline applied to panel components (interactive-control edges keep their WCAG-contrast border).
  - Fixed `cn`/tailwind-merge to register the ramp utilities as `font-size` (they previously collided with text-colour utilities).

### Patch Changes

- [#166](https://github.com/devalok-design/shilp-sutra/pull/166) [`60c6ec9`](https://github.com/devalok-design/shilp-sutra/commit/60c6ec91712ca1fb5228b51f0b2c8888d3f2512c) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Fix Themer output silently dropping the pasted brand override, and harden the agent theming contract.

  - **Themer CSS output no longer emits a nested `/* */` comment in its header.** CSS comments do not nest, so the inner `*/` closed the header early and the stray `*/` corrupted the `:root{}` block right after it — the entire accent ramp + radius override was silently dropped at build (a warning only, exit 0), so the fetched brand color never applied. Masked whenever the chosen color happened to match the package default.
  - **AGENTS.md theming recipe is explicit about the contract.** The `result.json` endpoint accepts only `archetype` or numeric `hue`/`chroma` — there is no `hex`/`color` param, and passing one is silently ignored (you get the default theme, wrong color, no error). The recipe now tells agents to convert a hex to OKLCH first, sanity-check the echoed `hue`/`chroma`, and verify the accent actually changed.
  - **`verify_setup` now flags nested CSS comments** so a dropped override is caught before it ships instead of failing silently.

## 0.49.5

### Patch Changes

- [#160](https://github.com/devalok-design/shilp-sutra/pull/160) [`595d0f8`](https://github.com/devalok-design/shilp-sutra/commit/595d0f88806b3ac8ec65e56b3aed63085ba918c0) Thanks [@rudraksharma016](https://github.com/rudraksharma016)! - Fix FormField/Label auto-association for every field control. Previously only `Input` adopted the `inputId` that `FormField` generates and `Label` points its `htmlFor` at, so `Textarea`, `Select`, `NumberInput`, `Combobox`, `Autocomplete`, and `ColorInput` rendered a `<label for>` targeting a non-existent element — leaving the control with no accessible name in the documented `<FormField><Label/><Control/></FormField>` pattern (WCAG 4.1.2 / 3.3.2).

  Each control now adopts `id = props.id ?? fieldCtx.inputId` on its labelable element (explicit `id` still wins), and `Combobox`/`ColorInput` let the visible `<Label>` provide the accessible name when inside a `FormField` instead of overriding it with the placeholder. `SearchInput` inherits the fix via `Input`. No public prop changes.

## 0.49.4

### Patch Changes

- [#156](https://github.com/devalok-design/shilp-sutra/pull/156) [`66341af`](https://github.com/devalok-design/shilp-sutra/commit/66341af8204cc7734a4a298bcea8c7ddf1121901) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Dependency maintenance: raise the `use-sync-external-store` floor to `^1.6.0` and refresh dev/peer toolchain (framer-motion 12.42, @tiptap 3.28, tailwind 4.3, vite 8.1, vitest 4.1.10, @typescript-eslint 8.65, storybook 10.5, date-fns 4.4). No API or behavior changes; peer-dependency ranges are unchanged.

## 0.49.3

### Patch Changes

- [#148](https://github.com/devalok-design/shilp-sutra/pull/148) [`876c410`](https://github.com/devalok-design/shilp-sutra/commit/876c4105e24e4afbd8d08f9b1bd11a3024ca2287) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Fix a runtime crash in consumer production builds caused by a minify-hoisting collision in the bundled Radix primitives (issue [#146](https://github.com/devalok-design/shilp-sutra/issues/146)).

  The shipped `dist/_chunks/primitives.js` contained a **block-scoped function declaration** inside the `usePointerDownOutside` handler (vendored `react-dismissable-layer`). Our own minifier gave that function the same mangled identifier as the `isPointerInsideReactTreeRef` ref. Under block scoping this is fine, but when a consumer's build downlevels the chunk, Annex-B semantics hoist the block-level function declaration to a function-scoped `var`, shadowing the ref for the whole handler — so the guard read `!ref.current` resolves to the hoisted-undefined function and throws `TypeError: Cannot read properties of undefined (reading 'current')` from a `document` pointerdown listener. Symptom: outside-click dismiss stops closing overlays (Dialog/Sheet/DropdownMenu/Popover/Select/etc.), producing rage-clicks. Reproduced across esbuild and terser; consumers could not fix it from their own config.

  Fix: emit the affected handlers as non-hoisting `const` arrows instead of block-level function declarations, in `react-dismissable-layer` and — defensively, same hazard class — `react-focus-scope`. Arrows are never Annex-B hoisted, so no consumer downlevel can alias them to a ref. Verified: the pre-fix minified shape throws the exact `[#146](https://github.com/devalok-design/shilp-sutra/issues/146)` error under sloppy/downlevel execution; the post-fix shape runs clean, and the rebuilt chunk gives the inner handler a distinct identifier after downlevel.

  No public API change.

## 0.49.2

### Patch Changes

- [#144](https://github.com/devalok-design/shilp-sutra/pull/144) [`bc3925e`](https://github.com/devalok-design/shilp-sutra/commit/bc3925e41b76c2c95f82d5359fead0daf21423d4) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - De-slop audit polish — removes AI-generated design "tells" flagged by an adversarial pass over the whole system (tokens + all components). No public API removed; two additive opt-in props added.

  **Reliability (the important one): content is now visible by default.** Several components started at `opacity: 0` and only appeared once a Framer entrance fired — so a backgrounded tab, a hydration stall, or a throttled animation engine could render them blank. Most alarming was `StatCard`'s primary value. Content no longer depends on an animation completing.
  - `StatCard`: new **`reveal?: boolean`** prop (default `false`). Off = value/label/progress render statically (content-safe). On = a subtle settle that never hides content. The old always-on roll-up (which strand-hid the number inside `overflow-hidden`) is gone.
  - `EmptyState`, `ActivityFeed`, chat `Message`, AI `Conversation` / `BlockRenderer` / stat-row: entrance reveals no longer gate opacity (pure fades → static; slides keep the slide, drop the opacity gating).
  - `Avatar` image no longer starts transparent.

  **Glow / bloom removal.**
  - `Button`: solid variants no longer bloom a colored `shadow-brand`/`shadow-error/success/warning` halo on hover. Kept the tonal `shadow-raised` base and the fill-deepen.
  - `Dot`: `pulse` now animates a contained fade on the dot itself instead of an expanding `animate-ping` glow ring.
  - `DevadootIcon`: removed the blurred-shape-copy glow layer (kept the gradient fill and shimmer).
  - `CommandBar`: removed the `blur(8px)` outer-glow copy behind the processing border (kept the animated border).

  **Motion polish.**
  - Removed hover-grow (`hover:scale-*`) on Combobox clear button, Slider thumb (kept the active/grab scale), ScheduleView event tiles, and AvatarGroup. `BottomNavbar` tap feedback is a press-shrink, not a lift.
  - `EmptyState` icon is a bare mark now (dropped the filled tile and the infinite bob).

  **Behavior change (minor, opt-out → opt-in):** `Badge` status dot no longer pulses by default. New **`dotPulse?: boolean`** prop (default `false`) restores it. A badge dot that previously pulsed will render static unless `dotPulse` is set.

## 0.49.1

### Patch Changes

- [#140](https://github.com/devalok-design/shilp-sutra/pull/140) [`7c9e498`](https://github.com/devalok-design/shilp-sutra/commit/7c9e498be000b30240901759b83da38b11c18bce) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Fix a build failure in Next.js/Turbopack (App Router / RSC) consumers.

  `0.49.0` shipped `dist/_chunks/primitives.js` with an internal cross-chunk
  export aliased to the JavaScript reserved word `in` (`export { Mo as in }`).
  That is legal ESM, but Next.js turns every export of a `"use client"` module
  into a `const` binding when generating its RSC client-reference proxy —
  emitting the illegal `export const in = …` and failing the consumer's
  `next build` with `Expected ident`.

  The reserved word came from the bundler minifying internal export names into a
  short base-N pool that includes reserved words. Set
  `rollupOptions.output.minifyInternalExports: false` so internal export aliases
  stay readable, valid identifiers. No public API change.

  Fixes [#139](https://github.com/devalok-design/shilp-sutra/issues/139).

## 0.49.0

### Minor Changes

- [#134](https://github.com/devalok-design/shilp-sutra/pull/134) [`df40f8f`](https://github.com/devalok-design/shilp-sutra/commit/df40f8f7a184c5486bfb1644b13feeb7396d504c) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - **`Breadcrumb` is now server-safe**, and `PageHeader` composes it.

  `Breadcrumb`'s only client dependency was the `Icon` component (its chevron/dots glyphs). Those are now inline SVGs, so `Breadcrumb` renders in a React Server Component with no `"use client"` boundary — import it directly in server components. API and markup are unchanged.

  `PageHeader` (itself server-safe) previously hand-rolled its breadcrumb trail (inline chevron SVG + raw `<a>`/`<span>`). It now composes the real `Breadcrumb` / `BreadcrumbList` / `BreadcrumbItem` / `BreadcrumbLink` / `BreadcrumbPage` / `BreadcrumbSeparator` — one breadcrumb implementation instead of two — while staying server-safe. `PageHeader`'s API is unchanged; the trail's colours now match the `Breadcrumb` component (links `surface-fg-muted` → `surface-fg` on hover; current page `surface-fg`).

- [#134](https://github.com/devalok-design/shilp-sutra/pull/134) [`df40f8f`](https://github.com/devalok-design/shilp-sutra/commit/df40f8f7a184c5486bfb1644b13feeb7396d504c) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - **Added `Dot` — a composable status/indicator dot primitive** (`@devalok/shilp-sutra/ui/dot`), and consolidated the existing dots onto it.

  `Dot` is the shared low-level indicator: intent-coloured (`accent`/`success`/`warning`/`error`/`info`/`neutral`, plus `current` to inherit text colour), `size` (`xs`–`lg`), `variant` (`filled`/`ring`/`off` — `off` = faint fill + light border for inactive), a `withBorder` contrast ring (for busy/coloured backgrounds), `pulse` with `pulseSpeed` (slow/normal/fast), and an optional `label` with `labelPosition` (start/end) that makes it an announced `role="status"` (bare dots are decorative/`aria-hidden`). API informed by Chakra `Status.Indicator`, Ant `Badge status`, Mantine `Indicator`.

  Now used everywhere a dot appears, so there's one dot to style/animate:
  - **StatusBadge** now composes `<Badge variant="soft">` + `<Dot>` instead of re-styling its own pill (the leading dot is a static `<Dot>`, not a pulsing one — correct for settled statuses).
  - **StatusDot** is now a thin health-vocabulary wrapper over `<Dot>`.
  - **Badge**'s `dot` prop renders `<Dot color="current" pulse>` inside its entrance animation.
  - **Avatar**'s presence status dot renders `<Dot withBorder>` (colour from status; the wrapper keeps the online breathe + positioning + a11y). Internal only — Avatar's `status` API is unchanged; `offline` is now `neutral`-toned.

  **BREAKING (breaking-minor):**
  - `statusBadgeVariants` CVA export removed from `composed/status-badge` (StatusBadge composes Badge + Dot; no standalone CVA). Style via `<Badge>`/`<Dot>` props or `className`.
  - **`StatusDot` removed — merged into `Dot`.** Its states are now Dot prop-combos (the new `off` variant covers `inactive`): `healthy`→`<Dot color="success" pulse>`, `warning`→`<Dot color="warning">`, `critical`→`<Dot color="error">`, `neutral`→`<Dot color="neutral">`, `inactive`→`<Dot color="neutral" variant="off">`.

- [#134](https://github.com/devalok-design/shilp-sutra/pull/134) [`df40f8f`](https://github.com/devalok-design/shilp-sutra/commit/df40f8f7a184c5486bfb1644b13feeb7396d504c) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - **BREAKING (breaking-minor) — Progress redesigned as a compound component.**

  `Progress` is now a compound built for composition (structure after Ark UI / Chakra; multi-segment bars after Mantine), while the smart `<Progress value={70} />` form still covers the common cases.
  - New parts: `Progress.Root`, `Progress.Track`, `Progress.Indicator`, `Progress.Segment`, `Progress.Label`, `Progress.Value` (also exported as `ProgressRoot` … `ProgressValue`).
  - New props on the smart form: `label`, `max`, `segments` (multi-segment/multi-colour bars), `trackClassName`.
  - `Progress.Track` is the accessible progressbar; name it with `aria-label` or a `Progress.Label` + `aria-labelledby`.

  **Migrate:**
  - `showLabel` → `showValue`: `<Progress value={42} showLabel />` → `<Progress value={42} showValue />`
  - `color="default"` → `color="accent"` (or drop it — `accent` is the default). The type is now `"accent" | "success" | "warning" | "error"`.

  `StatCard`'s internal progress bar now composes `Progress` (keeping StatCard's own 90/70 thresholds); the toast upload bar uses `color="accent"`.

- [#134](https://github.com/devalok-design/shilp-sutra/pull/134) [`df40f8f`](https://github.com/devalok-design/shilp-sutra/commit/df40f8f7a184c5486bfb1644b13feeb7396d504c) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Three consumer-reported fixes (all filed via the MCP `report_issue` tool).

  **Added — `ResponsiveModal` (composed).** One overlay that is a centered Dialog on desktop (md+) and a partial, content-height bottom sheet on mobile (<768px), built on the same accessible dialog primitive as `Dialog`/`Sheet`. Compound API: `ResponsiveModal` / `Trigger` / `Content` / `Background` / `Header` / `Title` / `Description` / `Body` / `Footer` / `Close`. Owns the parts consumers kept hand-rolling: a pinned header/footer, an internal scroll body (capped 85dvh desktop / 90dvh mobile), an optional full-bleed background slot painted at `-z-10` (with the close button correctly stacked above it), drag-to-dismiss on mobile, and optional iOS-style `snapPoints`. Prefer it over `DialogContent responsive`, whose mobile form is a full-screen takeover that leaves dead space under short content ([#115](https://github.com/devalok-design/shilp-sutra/issues/115)).

  **Fixed — `PageHeader` action overflow on mobile.** The `actions` slot was `shrink-0` inside a non-wrapping row, so a header with 2+ buttons overflowed a phone viewport and forced the page to pan sideways. The header row now wraps and the actions cluster drops onto its own line on narrow screens (pure CSS, still server-safe). Desktop layout is unchanged ([#133](https://github.com/devalok-design/shilp-sutra/issues/133)).

  **Fixed — mcp-manifest mis-attributed compound subcomponent props to the root.** The manifest emitter flattened the whole `## Props` section onto the root component, ignoring `### Subpart` headings — so a `numeric` prop belonging to `TableCell`/`TableHead`, an `href` belonging to `TableRowLink`, etc. all read as props of `<Table>`. An agent trusting the manifest wrote `<Table numeric>` / `<TableRow href>` and hit TS2322. Props under a `### Subpart` heading are now emitted under `subComponents[Name].props`, keyed by the owning subcomponent, across all 27 multi-part component docs. Manifest format bumped to 1.2.0 (additive); the hosted docs MCP `get_component` surfaces the new `subComponents` block ([#132](https://github.com/devalok-design/shilp-sutra/issues/132)).

- [#134](https://github.com/devalok-design/shilp-sutra/pull/134) [`df40f8f`](https://github.com/devalok-design/shilp-sutra/commit/df40f8f7a184c5486bfb1644b13feeb7396d504c) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - **ScheduleView cleanup.**
  - **BREAKING (breaking-minor):** the `ScheduleEvent.color` value `"primary"` was renamed `"accent"` to match the DS colour vocabulary used everywhere else. Migrate `{ color: 'primary' }` → `{ color: 'accent' }` (it was also the default, so untyped events are unaffected).
  - **a11y:** the time-slot cells and event blocks now show a focus-visible ring (they had hover states but no keyboard-focus indicator).
  - The hand-rolled current-time indicator dot now uses the shared `<Dot color="error" pulse>` (drops a bespoke scale-bounce animation).

- [#134](https://github.com/devalok-design/shilp-sutra/pull/134) [`df40f8f`](https://github.com/devalok-design/shilp-sutra/commit/df40f8f7a184c5486bfb1644b13feeb7396d504c) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - **BREAKING (breaking-minor) — unified validation state across all form controls.**

  Every form control now takes one prop, `state`, of one type — `FieldState = "default" | "error" | "warning" | "success"` (exported from `@devalok/shilp-sutra/ui`). Previously the same concept was spelled three different ways: `state` (Input/Textarea/NumberInput), `color` (Select), and an `error: boolean` (Checkbox/Switch). Radio and Combobox had no explicit prop at all. Precedence is consistent everywhere: an explicit `state` prop wins over `FormField` context.

  **Migrate:**
  - `<Checkbox error />` → `<Checkbox state="error" />`
  - `<Switch error />` → `<Switch state="error" />` (Switch's `color` prop is unchanged — it's the ON-track tint, not validation)
  - `<SelectTrigger color="error" />` → `<SelectTrigger state="error" />` (also `color="success" | "warning"` → `state=`)
  - `selectTriggerVariants({ color })` → `selectTriggerVariants({ state })` (the CVA axis was renamed)

  **Also in this change (additive, non-breaking):**
  - Checkbox/Switch/Radio gain `warning` + `success` tints (previously error-only).
  - Radio (`RadioGroup`) and Combobox gain an explicit `state` prop; both now also inherit validation state from `FormField` context (Select does too now — previously manual-only). Combobox renders a validation border for the first time.
  - New shared type `FieldState` + internal `resolveFieldState()` helper (`ui/lib/field-state`) — single precedence rule, replaces the per-component copies.
  - `InputState` and `NumberInputState` remain as `@deprecated` aliases of `FieldState`; no type-import breakage.

### Patch Changes

- [#134](https://github.com/devalok-design/shilp-sutra/pull/134) [`df40f8f`](https://github.com/devalok-design/shilp-sutra/commit/df40f8f7a184c5486bfb1644b13feeb7396d504c) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Internal: extracted the controlled/uncontrolled open-state machine that was hand-copied across six overlays (`Dialog`, `Popover`, `Sheet`, `Tooltip`, `DropdownMenu`, `DropdownMenuSub`) into a single shared hook, `useControllableOpen` (`ui/lib/use-controllable-open`). No API or behavior change — one fix site instead of six.

- [#134](https://github.com/devalok-design/shilp-sutra/pull/134) [`df40f8f`](https://github.com/devalok-design/shilp-sutra/commit/df40f8f7a184c5486bfb1644b13feeb7396d504c) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Token hygiene: replaced hand-typed pixel sizing with the equivalent `--spacing-ds-*`
  tokens across `src/ui` + `src/composed` (76 occurrences — e.g. `h-[16px]` → `h-ds-05`,
  `w-[64px]` → `w-ds-10`, `h-[1px]` → `h-px`). Rendered sizes are unchanged. Pixel
  values with no token on the scale (component-specific dimensions, off-scale layout
  sizes) are left as-is.

  Added a gate — `check-arbitrary-sizing` (a new pre-publish-audit gate + `pnpm
check:sizing`, wired into `verify`) — that flags any future `[Npx]` height/width
  whose value has a spacing token, so this doesn't drift back. Internal only; no
  consumer-facing API change.

- [#134](https://github.com/devalok-design/shilp-sutra/pull/134) [`df40f8f`](https://github.com/devalok-design/shilp-sutra/commit/df40f8f7a184c5486bfb1644b13feeb7396d504c) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Our own composed components now follow the house soft-over-outline rule:
  `ConfirmDialog`'s Cancel button and `ErrorBoundary`'s "Try Again" button use
  `variant="soft"` instead of `variant="outline"`. `ConfirmDialog`'s confirm
  button now uses `Button`'s built-in `loading` prop (spinner + `aria-busy`)
  instead of swapping its label to "Processing…". No API changes.

- [#134](https://github.com/devalok-design/shilp-sutra/pull/134) [`df40f8f`](https://github.com/devalok-design/shilp-sutra/commit/df40f8f7a184c5486bfb1644b13feeb7396d504c) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Added a dedicated `surface-chrome` surface tier for app chrome. `TopBar`,
  `Sidebar` (+ its variants), and `BottomNavbar` now paint `bg-surface-chrome`
  instead of `bg-surface-raised`, so chrome's surface is an explicit, independently
  tunable decision (the Carbon/Atlassian/Ant model) rather than coupled to the card
  surface. It's valued equal to `raised` (light `neutral-1` / dark `neutral-2`) —
  **zero visual change** — but can now diverge without affecting cards. Resolves the
  CLAUDE.md-vs-code surface-tier mismatch (audit finding [#7](https://github.com/devalok-design/shilp-sutra/issues/7)); the surface rule is
  updated accordingly.

## 0.48.0

### Minor Changes

- [#130](https://github.com/devalok-design/shilp-sutra/pull/130) [`ab68ecc`](https://github.com/devalok-design/shilp-sutra/commit/ab68ecc3a71bd6075e71c5b1ccf911f39afbccb7) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Emoji picker migrated to **frimousse** (native-only) and an install-"just works" accuracy pass across the optional-peer surface.

  **Breaking — emoji picker (frimousse migration).** The picker no longer supports non-native art styles (apple/google/twitter/facebook); everyone sees their own platform's native emoji. `@emoji-mart/react` still declares `peer react "^16.8 || ^17 || ^18"`, so React-19 consumers using `EmojiPicker`/`RichChatInput`/`RichTextEditor` previously hit a hard `ERESOLVE` on install — frimousse is React 18/19 native.
  - `set` / `theme` / `previewPosition` / `skinTonePosition` (EmojiPicker) and `emojiSet` (RichChatInput/RichTextEditor) are now **deprecated no-ops**; `EmojiSet` is retained for source compatibility.
  - Removed: the `emojiDataLoaders` export. Narrowed: `EmojiNodeAttrs` → `{ id, native }`; `EmojiSuggestionItem` (no `x`/`y`); `createEmojiSuggestion()` now takes no argument.
  - **Zero new peers:** frimousse and `@emoji-mart/data` (dataset for `:shortcode:` search — pure JSON, no React peer) are now **bundled** into a lazy `emoji` chunk. The emoji feature needs no consumer install and no `--legacy-peer-deps`. `@tiptap/*` was already bundled (it never needed to be a peer).
  - **Added:** the picker now has a built-in footer (hovered-emoji preview + skin-tone selector) and a new `emojibaseUrl` prop to self-host the emoji dataset (removes the runtime jsdelivr CDN dependency for strict-CSP / offline consumers).

  **Fixed — optional-peer / recipe accuracy.** The recipe `§2a` tables drifted from what components actually import. Now generated from source truth (each component's imports × the build's externalized set):
  - Added the missing peers: `sonner` (Toaster/Toast), `remark-gfm` (MarkdownViewer), `date-fns` (ScheduleView), `@tanstack/react-table` (DataTableToolbar).
  - Removed phantom install instructions for bundled deps (`@tiptap/*`, `@emoji-mart/*`) and trimmed `charts` to the 4 d3 packages it directly imports.
  - Recipes now warn that on **Vite 8 / Rolldown a missing peer does not fail the build** — it ships a bundle that throws `Could not resolve "…"` at runtime. Fixed the Vite recipe's `App.tsx` default-export mismatch and the stale TanStack detection row in the recipe index.

  No changes to non-emoji component APIs.

## 0.47.0

### Minor Changes

- [`4f20827`](https://github.com/devalok-design/shilp-sutra/commit/4f20827dcf9b9185c2b2078da1a26b83b5419d6f) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Add machine-readable optional-peer data and route AI agents through the MCP setup journey.
  - **`peers` field in `mcp-manifest.json`** — each component that imports an optional peer dependency (data-table, charts, date-picker, rich-text-editor, input-otp, file-preview, markdown-viewer) now carries a structured `peers: [...]` array, mirroring the recipe optional-peer table. Previously this lived only as prose in `gotchas`. The manifest emitter cross-checks the map against the gotchas so it can't silently drift, and the schema documents the field.
  - **AGENTS.md** — new "Setting up in a new project" section that routes agents through `detect_framework → get_setup → preflight → validate_snippet → verify_setup`, plus the hosted MCP URL so agents connect the live docs server instead of reading the frozen `node_modules` copy.
  - **Postinstall banner** — points at the live MCP (`https://shilp-sutra.devalok.in/mcp`) as the primary AI-agent assist; component count made evergreen.

  The hosted MCP server gains four setup-journey tools (`preflight`, `validate_snippet`, `detect_framework`, `verify_setup`) that read this data — they close the peer-dep cliff, silent TW4 dead-class, wrong-recipe, and mis-wired-config traps that break agent-driven installs. No consumer API change; the manifest addition is additive.

### Patch Changes

- [`a63a216`](https://github.com/devalok-design/shilp-sutra/commit/a63a216d12fd2c3ef067d2ed632c1e29a9c09527) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Rewrite the TanStack Start install recipe for the current Vite-plugin setup. The old recipe targeted the retired Vinxi era (`@tanstack/start`, `app.config.ts`, `@tanstack/start/config`) — that package is frozen at 1.120.x while the framework moved to `@tanstack/react-start` (1.168+) with a `vite.config.ts` `tanstackStart()` plugin, `src/routes/__root.tsx` using `createRootRoute` + `HeadContent`/`Scripts`, and CSS wired via a `?url` stylesheet in the root `head`. A consumer following the old recipe on current TanStack Start would hit a wall.

- [`c4e9b2f`](https://github.com/devalok-design/shilp-sutra/commit/c4e9b2fb857a301aa9047380fdd54d0f0ec98054) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Point the npm `homepage` field at the marketing site (`https://shilp-sutra.devalok.in`) instead of the Storybook build. The marketing site is the better first landing for npmjs.com visitors — it carries install commands, the Themer, and links out to Storybook and the docs.

## 0.46.0

### Minor Changes

- [#116](https://github.com/devalok-design/shilp-sutra/pull/116) [`7346724`](https://github.com/devalok-design/shilp-sutra/commit/7346724ba98d8030f42eaa354db50f066401f719) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Add Manrope as the display/heading face and make the design system own the heading font.

  **What changed**
  - Ships `Manrope-Variable.woff2` (OFL, latin variable, weights 200–800) with an `@font-face` declaration in `typography.css`.
  - `--font-display` moves from `"Inter", system-ui, sans-serif` to `"Manrope", "Inter", system-ui, sans-serif`.
  - The DS now binds the display face to headings, which it previously did not do:
    - `base.css` sets `font-family: var(--font-display)` on bare `h1`–`h6` (inside `@layer base`).
    - The `text-heading-{2xl…xs}` utilities now set `font-family: var(--font-display)`.
    - The `Text` component's `heading-*` variants now carry `font-display`.

  **Why**

  Until now `--font-display` was an orphan token — no shipped component or utility consumed it, so `<h1>` inherited the body face (Inter). Each consumer app wired its own heading font by hand. This makes Manrope the single DS-level default so heading typography is consistent across products without per-app wiring.

  **Behavioral change (read before upgrading)**

  Headings that previously rendered in Inter (the body default) now render in Manrope. This is a visible change, not an API change.
  - Apps that already set their own heading `font-family` in **unlayered** CSS (e.g. `app/globals.css` styling `h1–h6`, or a `next/font` variable applied to headings) are unaffected — their rule wins over the DS `@layer base` default. They opt into Manrope by removing that local wiring.
  - Ranade is **unchanged**: it remains `--font-accent` (the brand-moment face) and continues to drive `.prose-devsabha`. Body copy stays Inter.

  Manrope has no italic axis; italic display text falls back per the `@font-face` stack.

- [#111](https://github.com/devalok-design/shilp-sutra/pull/111) [`1f40f8b`](https://github.com/devalok-design/shilp-sutra/commit/1f40f8b6a3a7a59f18f49606c373a07e495bedeb) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Add `Surface` — the low-level elevated container primitive.

  Every mature design system ships one (MUI `Paper`, Carbon `Tile`, Chakra/Polaris `Box`) and builds its semantic Card on top; shilp-sutra had only the opinionated `Card` (gap-model padding, slots), so ~29 components hand-rolled `bg-surface-raised … shadow-raised` because there was nothing lighter to compose. `Surface` fills that gap.

  ```tsx
  import { Surface } from '@devalok/shilp-sutra/ui/surface'

  <Surface elevation="raised" padding="md">…</Surface>
  <Surface elevation="flat" bordered padding="sm">…</Surface>   // on-page tile
  <Surface asChild elevation="raised"><a href="/x">…</a></Surface>
  ```

  - `elevation`: `flat | raised | floating | overlay` (binds a surface-bg token to a shadow token)
  - `padding`: `none | sm | md | lg` (simple all-side — not Card's gap model)
  - `radius`: `none | control | surface | overlay | pill`
  - `bordered`: border-led edge; dev-warns if combined with a shadowed elevation (the double-edge anti-pattern)
  - `asChild`: render as the child element via Slot

  Server-safe. Additive only — no existing component changed. (Follow-ups: refactor `Card` to compose `Surface`, and migrate the hand-rolled surfaces.)

### Patch Changes

- [#110](https://github.com/devalok-design/shilp-sutra/pull/110) [`568db07`](https://github.com/devalok-design/shilp-sutra/commit/568db07b55f446d4bb7d00eaca4516bc1c137d9c) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Round eight hard-coded font-sizes in Message and VideoPreview up to DS type-scale tokens (v0.44 followups item E). Chat sender name and message/edit bodies move `text-[13px]` → `text-ds-md` (14px); the chat timestamp and the video-preview timecode + playback-rate button move `text-[11px]` → `text-ds-sm` (12px).

  Rationale: peer systems closest to our use (Atlassian, IBM Carbon) hold a 12px legibility floor and carry no 11/13px step — chat body is primary reading text, so it takes the canonical `ds-md` body step rather than shrinking. Token utilities set font-size only in TW4, so line-heights are unchanged.

  Visible effect: chat text reads slightly roomier. The `badge-indicator` count pill intentionally keeps its 11px value — a decorative numeral in a fixed 18px pill, not body text, so the text floor doesn't apply. Non-breaking (no API change).

- [#110](https://github.com/devalok-design/shilp-sutra/pull/110) [`6d28c1c`](https://github.com/devalok-design/shilp-sutra/commit/6d28c1c672760c507e40e1d6d550d5fab902c5e5) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Motion compliance pass (anti-convergence v1.1 motion rules / locked decision B "settle, don't bounce").
  - **Reduced-motion guards (2):** the avatar online-status dot and the deadline-indicator overdue/critical state animate a continuous opacity pulse (`repeat: Infinity`). These are non-transform loops that framer's global `MotionConfig reducedMotion="user"` cannot stop, so they now self-guard with `useReducedMotion()` — reduced-motion users get the static variant (colour still signals status/urgency). No change for everyone else.
  - **Spring-overshoot retunes (6):** resting-state indicators that popped with `springs.bouncy` (ζ≈0.53, visible overshoot) now settle — radio dot and filter count → `springs.snappy`; count badge, avatar badge, and stat-card delta → `springs.smooth` (matching the delta's sibling, which was already smooth); multi-select selection check → `springs.snappy`.

  Deliberate-moment pops (toast completion icons, upload-success check, devadoot celebration) and gesture-following springs (segmented-control slider, attachment-strip layout) keep `bouncy` — the rule's allowed exceptions. Non-breaking (no API change).

- [#110](https://github.com/devalok-design/shilp-sutra/pull/110) [`cee32cf`](https://github.com/devalok-design/shilp-sutra/commit/cee32cf3f6e0c4b40775d422ea8c8d7702809ceb) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Compose base primitives instead of hand-rolling them (W6 compose-don't-re-roll).
  - **StatCard** loading state: three `bg-skeleton-base animate-pulse` divs → `<Skeleton>`.
  - **Avatar** loading state: hand-rolled placeholder that also used the wrong token (`bg-surface-raised-hover`); now `<Skeleton>` with the correct `bg-skeleton-base`. (Both Skeleton composes are visually identical — Skeleton defaults to the same `pulse` — and now inherit `motion-reduce:animate-none`.)
  - **DataTableToolbar** column/density/export controls: hand-rolled `<button>`s → `<Button variant="outline" color="neutral" size="sm">`. Standardizes on the real Button (correct hover token, focus ring, active state); horizontal padding steps from `px-ds-03` to Button's `px-ds-04`.

  Non-breaking (no API change).

## 0.45.1

### Patch Changes

- [#102](https://github.com/devalok-design/shilp-sutra/pull/102) [`4bcb70f`](https://github.com/devalok-design/shilp-sutra/commit/4bcb70f7fb3b4883f1338c36aaa82ea9a5da4437) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Fix five reported bugs:
  - **`ui/table-row-link` subpath now exported** ([#101](https://github.com/devalok-design/shilp-sutra/issues/101)). The `TableRowLink` dist file shipped in 0.45.0 but was missing from the `exports` map, so the documented `@devalok/shilp-sutra/ui/table-row-link` import threw `ERR_PACKAGE_PATH_NOT_EXPORTED`. Added the entry.
  - **`Message highlight="mention"` is visible again** ([#99](https://github.com/devalok-design/shilp-sutra/issues/99)). In 0.45.0 the mention row-tint was intentionally dropped in favor of the in-content `@token` — but the token styling only existed on the editor, never on the read-only `Message`, so mentions rendered flat. `Message` now styles in-content `.mention` tokens (accent tint), matching the editor. The row stays flat by design; use the styled `@token` for standout. Mention-token styling is now shared via a single `MENTION_TOKEN_CLASS` across the editor, chat input, and Message to prevent drift.
  - **`RichChatInput` mention callbacks no longer go stale** ([#92](https://github.com/devalok-design/shilp-sutra/issues/92)). `onMentionSelect` was captured once in the memoized extensions and never refreshed; it's now read through a live ref, matching the existing `enterBehaviorRef` pattern. The same fix was applied to the `mentions` list and `onMentionSearch` resolver (same stale-closure class), so swapping them mid-session now takes effect.
  - **`VideoPreview` keyboard rate shortcuts track the current rate** ([#91](https://github.com/devalok-design/shilp-sutra/issues/91)). `>` / `<` cycled from the mount-time rate (always 1×) because the keydown handler closed over stale state; playback rate is now read through a live ref.
  - **`Stepper` now has unit-test coverage** ([#93](https://github.com/devalok-design/shilp-sutra/issues/93)). Added the missing `stepper.test.tsx` (conformance + state derivation + `onStepClick` + `StepperContent`).

## 0.45.0

### Minor Changes

- [#95](https://github.com/devalok-design/shilp-sutra/pull/95) [`f5385b3`](https://github.com/devalok-design/shilp-sutra/commit/f5385b385a149167cf05f7a14d9f1991ed37ef0c) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - AI docs overhaul: hosted MCP live, mcp-manifest.json ships, llms-full.txt/llms-quick.txt removed (BREAKING for doc-path consumers)
  - **NEW hosted MCP at `https://shilp-sutra.devalok.in/mcp`** — six read-only tools (`find_component`, `get_component`, `get_tokens`, `get_setup`, `upgrade`, `search_docs`). Every tool takes a `version` param; pass your installed version for version-exact props/tokens/migration answers. Connect: `claude mcp add --transport http shilp-sutra https://shilp-sutra.devalok.in/mcp`. Docs are served from published npm tarballs, so this release (0.45.0) is the coverage floor; `upgrade(from, to)` accepts older `from` versions as the migration path in.
  - **NEW `mcp-manifest.json`** at the package root — machine-readable component/token reference (122 components, 709 props, 281 tokens; react-docgen prop shape; schema in `mcp-manifest.schema.json`). The MCP's data source and the preferred structured read for agents without it.
  - **`llms.txt` is now a ~2.5K-token router** (llmstxt.org format): what exists + where to get detail. Prop tables and examples no longer live in it.
  - **REMOVED `llms-full.txt` and `llms-quick.txt`.** Fallback chain for MCP-less agents: `llms.txt` router → `docs/components/<tier>/<name>.md` (~3K tokens per component) → `mcp-manifest.json`. Tooling reading the removed paths must switch. See MIGRATION.md.
  - AGENTS.md, the bundled Agent Skill, and recipes updated to the MCP-first priority order. Composition data (compound parts, composes-with relations, contexts, anti-patterns) now parses from doc Composability sections into the manifest (grammar: `docs/specs/mcp-manifest-standard.md`).

- [#95](https://github.com/devalok-design/shilp-sutra/pull/95) [`9439e83`](https://github.com/devalok-design/shilp-sutra/commit/9439e83f8fb168f68596cce8bddd9480fae37871) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Card spacing becomes one CSS variable; CardBleed + horizontal cards; StatCard size axis; padding-fight cleanups

  **Card (`ui/card`):**
  - The `size` axis now assigns `--card-spacing` / `--card-gap` CSS variables; the container, all slots, `CardAction` corner insets, and the new `CardBleed` negations read the same pair. Rendered spacing is unchanged (sm 16/8, md 20/12, lg 24/16). `CardSizeContext` and the per-size class lookup maps are gone — slots work by CSS inheritance. Retune any card with a single override: `className="[--card-spacing:var(--spacing-ds-07)]"`.
  - **Added `<CardBleed side>`** (`x` | `top` | `bottom` | `y` | `all`) — full-bleed escape hatch that negates `--card-spacing`, the shilp-sutra equivalent of Radix Themes' `Inset` / Polaris `Bleed`. `top`/`bottom` inherit the card radius for cover media; `x` escapes a slot's inset for edge-to-edge bands. Direct children of Card are already full-width — don't use `x`/`all` there.
  - **Added `orientation="horizontal"` + `<CardSection>`** — sanctioned horizontal media card: the root becomes a padding-less row, the media pane owns the left edge, and `CardSection` re-establishes the py/gap rhythm from the same variables.
  - **Added** dev-only warning when Card receives bare text or textual elements (`<p>`, `<span>`, headings…) as direct children — the [#1](https://github.com/devalok-design/shilp-sutra/issues/1) "card padding looks broken" footgun (direct children get no horizontal inset by design).

  Compat: rendered pixels are identical; consumer `className` overrides on slots keep winning via tw-merge. Only CSS targeting the old literal classes (`px-ds-05b` on slots, `top-ds-05b` on CardAction) needs to move to the variables.

  **StatCard (`ui/stat-card`):**
  - **Added `size` prop** (`sm | md | lg`, delegated to Card). `sm` tightens padding to 16px and steps the value down to `text-ds-2xl` — for dense KPI rows and narrow stat grids.
  - Internal rhythm is now flex gap instead of stacked margins; `footer` renders behind a full-width rule instead of an inset `border-t`; loading skeleton gets `aria-busy`.

  **Padding-fight cleanups:** `NotificationPreferences` header no longer double-gaps (stale `pb-ds-04` removed); `DataTableCards` mobile rows compose `<Card size="sm">` instead of a hand-rolled 12px bordered box; Card stories/JSDoc and the make-kit spacing/surfaces guides no longer model `p-*` overrides on Card.

- [#95](https://github.com/devalok-design/shilp-sutra/pull/95) [`13e6f5a`](https://github.com/devalok-design/shilp-sutra/commit/13e6f5a78f96a72f39ae82b00c5c591b0318be74) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Table: restore row separators, fix invisible hover, variable-driven density, card-edge alignment

  The original shadcn port had lost TableRow's `border-b` (rows rendered as an unseparated slab) and mis-mapped `hover:bg-muted/50` to `hover:bg-surface-raised` — the card background, so row hover was invisible on any table inside a Card. Fixed, plus a density pass benchmarked against Radix Themes / Carbon / Polaris / Mantine / MUI:
  - **Rows** regain a hairline separator (`border-surface-border-subtle`); hover is `surface-raised-hover`; selected stays `accent-3`.
  - **`density` prop on Table** (`compact | standard | comfortable`) sets `--table-py` → rows ≈ 29 / 37 / 45px (was 29 / 53 / 85 via DataTable's per-cell classes). Header height tracks density instead of a fixed 40px. DataTable forwards its existing `density` state; per-cell `cellPadding` context threading is gone.
  - **Edge alignment:** cells are `px-ds-04` interior; first/last cells read `--table-edge`, which inherits `--card-spacing` inside a Card — table columns line up with the card's header/footer slots. Standalone tables fall back to 12px.
  - **Header** drops to `text-ds-sm` medium muted — quieter than the data, per the cross-system consensus.
  - **`striped` prop** — opt-in zebra (faintest surface step); hairlines remain the default.
  - **Sweep:** sort-button + expander hover tokens fixed; expanded row is a `surface-base` recess; sticky header bg is `surface-raised`; raw `h-24` empty states replaced with `py-ds-07`.
  - **DataTableCards** (mobile) now `variant="outline"` — a phone screen of stacked shadow cards accumulates lift (make-kit dense-list rule).

  Visible default change: standard rows tighten from ~53px to ~37px.

- [#95](https://github.com/devalok-design/shilp-sutra/pull/95) [`638fc28`](https://github.com/devalok-design/shilp-sutra/commit/638fc28000aa3c15bb16e1e920f146dda83ca37a) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Table structural features: TableRowLink, TableRowActions, numeric cells, animated + accessible row expansion
  - **`TableRowLink`** (`ui/table-row-link`) — whole-row navigation as a **real anchor**: cmd/ctrl+click, middle-click, and "open in new tab" work, and screen readers announce a link — none of which `onClick`-on-row gives. Stretch pseudo-element is anchored to the cell (Safari ignores `position:relative` on `<tr>`) and clipped by the table root's new `overflow-x-clip`. Keyboard focus draws a row-level ring (`has-[[data-slot=row-link]:focus-visible]` on TableRow). `stretch={false}` = title-only link that keeps row text selectable.
  - **`TableRowActions`** — action cluster revealed on row hover with the full a11y contract: opacity reveal (never `display:none`) so buttons stay permanently tabbable, `:focus-within` reveals on keyboard entry, always visible on touch (`pointer-coarse`), and a `persist` prop for always-visible mode. Reveal animates with `duration-fast-01 ease-productive-standard`.
  - **`numeric`** boolean on `TableCell`/`TableHead` — right-align + tabular figures in one prop.
  - **Row expansion (DataTable)** — `aria-expanded` now on the toggle button (was missing), visually-hidden header for the expand column, chevron rotation on motion tokens, and the expanded row animates open/closed (height + opacity, `springs.smooth`) with a `useReducedMotion` self-guard; virtualized tables keep the instant reveal.

### Patch Changes

- [#95](https://github.com/devalok-design/shilp-sutra/pull/95) [`c3287fe`](https://github.com/devalok-design/shilp-sutra/commit/c3287fe8a6de108adefee1690e5294ae6aed58fc) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - ColorInput: replace the default preset palette. The old presets were the raw Tailwind-500 set (`#6366F1` indigo, `#8B5CF6` violet, `#3B82F6` blue, …) — the "AI framework-default palette" tell, mislabeled "color-blind accessible." New presets are derived from the design system's own OKLCH brand scales (led by red, not indigo/violet), so they read as one intentional family. Story/doc examples updated off the raw Tailwind hexes.

- [#95](https://github.com/devalok-design/shilp-sutra/pull/95) [`c3287fe`](https://github.com/devalok-design/shilp-sutra/commit/c3287fe8a6de108adefee1690e5294ae6aed58fc) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - FilePreview: the video seek, volume, and audio scrub controls are now keyboard-accessible. They were plain `<div role="slider">` with pointer handlers only — no keyboard, no forced-colors support (a WCAG break). They now compose a shared `MediaSlider` built on the Radix Slider primitive (Arrow / Home / End, focus ring, high-contrast), styled slim with a hover/focus-reveal thumb (white on the dark video overlay, accent on light). Users can now also drag to seek, not just click. (The audio bar's mouse-only hover-time tooltip was removed.)

- [#95](https://github.com/devalok-design/shilp-sutra/pull/95) [`c3287fe`](https://github.com/devalok-design/shilp-sutra/commit/c3287fe8a6de108adefee1690e5294ae6aed58fc) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Separator: deprecate the `variant` prop and its `gradient` / `gradient-left` / `gradient-right` values. They were decorative (our anti-convergence layer flags decorative dividers) and never actually rendered in production — the class interpolated a runtime value (`linear-gradient(${deg}…)`) that the Tailwind 4 scanner can't emit, so it shipped as `bg-transparent`. Separator now always renders a solid hairline. The `variant` prop still type-checks (renders solid) and is removed in 0.45.0.

- [#95](https://github.com/devalok-design/shilp-sutra/pull/95) [`c3287fe`](https://github.com/devalok-design/shilp-sutra/commit/c3287fe8a6de108adefee1690e5294ae6aed58fc) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - SplitButton: the dropdown is now keyboard-accessible. It previously rendered a hand-rolled floating panel (`role="menu"`, positioned with `@floating-ui/dom`) that had no focus management, no arrow/Escape handling, and no focus return — keyboard and screen-reader users couldn't operate it (a broken ARIA contract). It now composes the DS **Popover** primitive: focus moves into the panel on open, Escape and outside-click dismiss, focus returns to the trigger, and on mobile it opens as a bottom sheet. The `dropdownContent` / `open` / `onOpenChange` / `placement` API is unchanged (the trigger now reports `aria-haspopup="dialog"`). Full menu semantics with arrow-key item navigation (via DropdownMenu) are planned for 0.45.0.

- [#95](https://github.com/devalok-design/shilp-sutra/pull/95) [`9e92db4`](https://github.com/devalok-design/shilp-sutra/commit/9e92db489bded38dedca06a721c9d175f15e2ee5) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Table: footer + selected-hover fixes, rich-cell recipes
  - **TableFooter** background was `color-mix(surface-raised 50%)` — invisible on cards (same mis-mapped shadcn `muted/50` family as the row-hover bug). Now a `surface-base` band with a top hairline.
  - **Selected+hover** rows get an explicit step (`data-[state=selected]:hover:bg-accent-4`) — previously the hover and selected classes tied on specificity and stylesheet order decided.
  - **Cell recipes** documented in `table.md` + new `RichCells` / `SelectedRows` stories: user cell (avatar + truncating two-line identity — comfortable density only, per the industry two-line rule), tag group with `+N` overflow, money cells (consistent decimals; negatives never color-only), qualitative-numbers-stay-left, muted em-dash for empty values. Density→avatar mapping: compact = text only, standard = `xs`, comfortable = `xs`/`sm`.

- [#95](https://github.com/devalok-design/shilp-sutra/pull/95) [`c3287fe`](https://github.com/devalok-design/shilp-sutra/commit/c3287fe8a6de108adefee1690e5294ae6aed58fc) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Remove the residual colored accent-rail tell from Toast, AI blocks, Schedule-view, and Chat mentions — extending the v0.44.0 Card decision (a colored side-stripe on a surface is the single most recognizable AI-generated-UI tell). Status/emphasis is now carried by the DS's own subtle surface (`bg-{status}-2`) plus a typed icon, dot, or token.
  - **Toast/Toaster:** the colored left rail is off by default; status is carried by the typed icon + the status-colored timer bar, and error toasts gain a faint `bg-error-2` surface tint. Opt back into the rail with `toast.error(msg, { showAccent: true })`.
  - **AI blocks:** low-confidence blocks now render a faint `bg-warning-2` wash + a "Low confidence" chip (via a shared `BlockShell`) instead of a warning left rail.
  - **Schedule-view:** calendar events drop the `border-l-[3px]` rail in favor of a solid category dot before the title (color-blind-safe, survives forced-colors).
  - **Chat:** `highlight="mention"` no longer tints/rails the message row — the mention is carried by the in-content `@`-token; a `data-highlight` attribute remains as a styling hook.

## 0.44.1

### Patch Changes

- [#89](https://github.com/devalok-design/shilp-sutra/pull/89) [`1760ba6`](https://github.com/devalok-design/shilp-sutra/commit/1760ba661179b44e07f6993dc3991a7788a5f06c) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Add the missing `./ui/truncated-text` subpath export.

  0.44.0 shipped the new `TruncatedText` primitive in `dist/` and re-exported it
  from the package root (`@devalok/shilp-sutra` and `@devalok/shilp-sutra/ui`), but
  the granular subpath was never added to `package.json#exports`. As a result:

  ```ts
  import { TruncatedText } from '@devalok/shilp-sutra/ui/truncated-text'
  // -> Module not found, before 0.44.1
  ```

  Root-barrel imports were unaffected and continue to work. This patch restores
  parity with every other `./ui/*` component.

  To prevent recurrence, `pre-publish-audit.mjs` now gates on every flat
  `src/ui/*.tsx` component having a matching `./ui/<name>` subpath export (or an
  explicit barrel-only allowlist entry). The SSR smoke test iterates the exports
  map, so it now also imports `truncated-text` — closing the gap that let this slip.

## 0.44.0

<!-- breaking-summary:start -->

> ### ⚠️ Breaking in 0.44.0
>
> - `Card`: removed `accent` / `accentColor` (the colored edge-bar) — use `<CardAction>` for corner content or `color` for a tinted border.
> - `StatCard`: `surface` → `variant` (`raised`→`default`, `flat`→`outline`); now composes `<Card>`.
> - `ContentCard` deprecated — compose `Card` + slots directly (still ships; removal in a later minor).
>
> See [`MIGRATION.md`](../../MIGRATION.md) and `docs/recipes/upgrading.md` before bumping.

<!-- breaking-summary:end -->

### Minor Changes

- [#87](https://github.com/devalok-design/shilp-sutra/pull/87) [`7abf33d`](https://github.com/devalok-design/shilp-sutra/commit/7abf33d26c04871e5cf8dc1c74be6b8892451bca) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Card system overhaul: gap-model padding, composable corner slots, a truncation primitive, and an anti-convergence sweep.

  **Breaking**
  - `Card`: removed `accent` / `accentColor` (the decorative colored edge-bar). Use `<CardAction>` for corner content or `color` for a tinted border. A colored rail on a bordered, shadowed card is an AI tell (make-kit rule [#6](https://github.com/devalok-design/shilp-sutra/issues/6)).
  - `StatCard`: renamed `surface` → `variant`, widened to a 4-way scale (`default` | `elevated` | `outline` | `flat`). StatCard now composes `<Card>`, so surface/padding/elevation live in one place. `surface="raised"` → `variant="default"`, `surface="flat"` → `variant="outline"`.
  - `ContentCard` deprecated (`@deprecated` JSDoc) — compose `Card` + `CardHeader`/`CardContent`/`CardAction` directly. Still ships; removal in a later minor.

  **Added**
  - `<CardAction>` — composable corner slot (4 placements, size-aware inset, optional `tuck` to align an icon button's glyph to the content edge). `Card` is now `relative` to anchor it.
  - `StatCard` `deltaPlacement="block" | "inline"` — inline rides the value's baseline for compact dashboards.
  - `<TruncatedText>` — text primitive with `end` / `clamp` / `middle` truncation and overflow-aware tooltip recovery (tooltip only when actually clipped; full string is always the accessible name). Applied across ~25 file/email/user-text/nav sites.
  - `--text-ds-2xs` (9px) micro-type token.

  **Changed (no migration)**
  - `Card` uses a gap-model layout — the container owns vertical padding + inter-slot gap; slots own only horizontal padding, so adding/removing a slot can't unbalance the bottom edge.
  - Replaced colored left-rails with tinted rows in `master-detail`, chat mention highlights, and sidebar active state (anti-convergence).
  - 12 hand-rolled button sites now compose `<Button>`; chat inline-edit composes `<Textarea>`.
  - Long filenames/emails/user names/nav labels truncate with recovery instead of wrapping or silently clipping. Re-baseline Chromatic if you snapshot the DS.

## 0.43.0

<!-- breaking-summary:start -->

> ### ⚠️ Breaking in 0.43.0
>
> - Anti-convergence surface & elevation pass — components no longer stack a visible border and a drop shadow on the same element (the DS's own make-kit Guidelines rule [#6](https://github.com/devalok-design/shilp-sutra/issues/6): the shadow tokens already carry a 1px ring).
>
> See [`MIGRATION.md`](../../MIGRATION.md) and `docs/recipes/upgrading.md` before bumping.

<!-- breaking-summary:end -->

### Minor Changes

- [#82](https://github.com/devalok-design/shilp-sutra/pull/82) [`02d3826`](https://github.com/devalok-design/shilp-sutra/commit/02d3826fc82aff75a8f2a592b35cf38ff2aeec95) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Anti-convergence surface & elevation pass — components no longer stack a visible border and a drop shadow on the same element (the DS's own make-kit Guidelines rule [#6](https://github.com/devalok-design/shilp-sutra/issues/6): the shadow tokens already carry a 1px ring).

  **Breaking: `StatCard` `accent` prop removed.** The colored left-rail (`accent="success" | "error" | …`) is gone (it was the single most recognizable AI design tell — an accent rail on a rounded, shadowed card). Replace with the new accent system, or drop it (the `delta` already carries trend direction + colour):

  ```diff
  - <StatCard label="Revenue" value="$48k" accent="success" />
  + <StatCard label="Revenue" value="$48k" accentStyle="tint" />
  + <StatCard label="Revenue" value="$48k" icon={<IconCurrencyDollar />} accentStyle="icon" />
  ```

  **New — `StatCard` surface, accent & motion (all composable, all opt-in):**
  - `surface="raised" | "flat"` (default `raised`) — elevation-led (ring-in-shadow, no border) or border-led (border, no shadow).
  - `accentStyle="none" | "icon" | "tint"` (default `none`) + `iconFill="soft" | "solid"`.
  - `flash` + `flashSpeed` — opt-in entrance animation: a toned state glyph (`'up' | 'down' | 'goal' | 'record' | 'alert' | 'live'`, or `{ tone, icon }`) flashes, then settles to the metric's `icon`. Gated by `prefers-reduced-motion`.

  **New — `StatFlash` component.** The state→identity flash primitive used by StatCard's `flash`, exported standalone for use in list rows, badges, etc. Composable speed (`speed` preset + `holdMs` / `settleTransition` / `flashTransition` overrides).

  **Visual changes (non-breaking):**
  - Overlays (Dialog, AlertDialog, Popover, HoverCard, Dropdown/Context/Menubar menus, Select, Combobox, Autocomplete, NavigationMenu, Toast, ColorInput picker, SplitButton menu, DataTable bulk actions, floating Sidebar) drop their explicit `border`; the shadow's own ring carries the edge. `--shadow-floating` / `--shadow-overlay` ring strengthened (0.04 → 0.09); dark mode uses a light ring via the new `--shadow-edge-ring` token.
  - `Card` `default` / `elevated` are now ring-in-shadow (no border). Use `variant="outline"` for a border-led card.
  - `StatCard` base no longer stacks border + shadow.
  - `InputOTP` cells are border-led (dropped the redundant `shadow-raised`).

## 0.42.1

### Patch Changes

- [#80](https://github.com/devalok-design/shilp-sutra/pull/80) [`fb73847`](https://github.com/devalok-design/shilp-sutra/commit/fb73847bbea2ac496ec36f1552c93f621e4887c6) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Document the Figma Make kit shipped in 0.42.0:
  - `llms.txt` — new "NEW (v0.42.0)" entry pointing to `make-kit/` + the consumer setup walkthrough.
  - `AGENTS.md` — new "Figma Make" section so coding agents route users to the kit setup page when they ask about Figma Make.
  - README — Make-kit badge + section linking to https://shilp-sutra.devalok.in/figma-make.

  No code change. Tarball gains ~1 KB of docs.

## 0.42.0

### Minor Changes

- [#77](https://github.com/devalok-design/shilp-sutra/pull/77) [`c564477`](https://github.com/devalok-design/shilp-sutra/commit/c564477b247ffffef8e2ccb19660db694f49c219) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Ship Figma Make kit guidelines. New `make-kit/` directory in the published tarball at `node_modules/@devalok/shilp-sutra/make-kit/` containing:
  - `Guidelines.md` — top-level entry, product character + mandatory rules.
  - `setup.md` — install + provider tree + Vite config.
  - `foundations/` — 7 files (color, typography, spacing, surfaces, radius, motion, dark-mode, icons).
  - `components/overview.md` — catalog + decision trees across actions / inputs / overlays / feedback / nav / layout / data display.
  - `components/{button,card,input,dialog,badge,select,tabs,toast,form,table,dropdown-menu,popover,text,stack,icon}.md` — 15 component deep guides.

  Authored for Figma Make to consume when registering this package as a Make kit (per https://developers.figma.com/docs/code/bring-your-design-system-package/). Use these files as paste-in content when configuring the kit in Figma Make.

  New subpath exports: `@devalok/shilp-sutra/make-kit` → `Guidelines.md`, `@devalok/shilp-sutra/make-kit/*` → individual files.

  Smoke-tested in a fresh Vite 8 + React 19 + TW4 + framer-motion 12 app — build green, dev server clean, DS utilities emit. shilp-sutra is Figma Make kit eligible as of this release.

## 0.41.0

### Minor Changes

- [#72](https://github.com/devalok-design/shilp-sutra/pull/72) [`1bb9bd9`](https://github.com/devalok-design/shilp-sutra/commit/1bb9bd9bd6fb84672d0258c43233cf15907b86aa) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - feat(release): ship a machine-readable `BREAKING.json` manifest

  Closes the structured-data half of devalok-design/shilp-sutra#62. AI agents and migration tooling can now answer "what breaks between X and Y?" programmatically instead of parsing CHANGELOG prose.

  ### What ships
  - **`packages/core/BREAKING.json`** — manifest of every breaking change per version, categorised: `moved` (import-path change), `narrowed` (prop type accepts less), `removed`, `renamed`, `notes`. Populated with the full 0.40.0 data: all 27 barrel→subpath moves + the 17-component Icon API narrowing (`React.ReactNode` → `IconInput`), with peer-dep and eslint-rule cross-refs on each move.
  - **`packages/core/BREAKING.schema.json`** — canonical JSON Schema for the manifest. Editors auto-validate via `$schema`.
  - **Two new subpath exports** — `@devalok/shilp-sutra/BREAKING.json` and `@devalok/shilp-sutra/BREAKING.schema.json`. Consumers can `import manifest from '@devalok/shilp-sutra/BREAKING.json'`.
  - **Tarball ships both files** (added to `files[]`).

  ### What the publish mechanism enforces
  - **New pre-publish-audit gate** (`scripts/validate-breaking-manifest.mjs`) — runs as part of every release:
    - manifest structurally valid (required fields, allowed fields, array shapes)
    - every `moved.to` path resolves against the current `package.json#exports` (catches stale manifest entries pointing at non-existent subpaths)
    - **discipline check:** if the current version's CHANGELOG section contains a breaking signal (`feat!` / `**Breaking.`) AND the manifest has no entry for that version → audit fails. Mirrors the `/publish-release` narrowing-is-breaking checklist with tooling teeth.

  ### Consumer usage

  ```js
  import manifest from '@devalok/shilp-sutra/BREAKING.json'

  const fromV = '0.39.0'
  const toV = '0.40.0'
  // Versions between fromV+1 and toV
  const breaksInRange = Object.entries(manifest.versions).filter(
    ([v]) => v > fromV && v <= toV,
  )
  // breaksInRange.flatMap(([_, e]) => e.moved) → every import-path change to apply
  // breaksInRange.flatMap(([_, e]) => e.narrowed) → every type narrowing to inspect
  ```

  Recipes (`docs/recipes/upgrading.md`), `AGENTS.md`, `llms.txt`, and `llms-quick.txt` now route agents at the manifest first, prose second.

  ### Why minor, not patch

  New tarball-shipped file + two new subpath exports = new public API surface. Per `CONTRIBUTING.md → Versioning`, any new public surface is a real semver event → minor under 0.x.

  ### What this does NOT cover
  - The `migrate` CLI from [#62](https://github.com/devalok-design/shilp-sutra/issues/62) item [#5](https://github.com/devalok-design/shilp-sutra/issues/5) — deferred. The eslint plugin's `migration` preset already does the mechanical autofixes; a CLI wrapper that reads `BREAKING.json` is a future build.
  - Backfill of pre-0.40.0 breaking changes — added on demand, not retroactively (per the existing codemod policy).

### Patch Changes

- [#48](https://github.com/devalok-design/shilp-sutra/pull/48) [`513ea40`](https://github.com/devalok-design/shilp-sutra/commit/513ea408dbbc57c020c0777d60cf1c8b860120c3) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - docs(recipes): fix Next.js App Router cold-install friction surfaced by dogfood test

  A cold-install dogfood test against `pnpm create next-app@latest` on Next 16.2.6 + Turbopack + React 19.2 + pnpm 10.30 (2026-05-25) surfaced seven friction points in `install-next-app-router.md`. Recipe still worked end-to-end, but every friction point was a place an AI agent could trip naively. This release updates the recipe.

  ### What changed
  - **Added "Tested on" matrix** at the top of the recipe so agents know the exact stack we last verified against.
  - **`src/app/globals.css` is now listed as the priority-1 location** for the global CSS file (Next 14+ default; was priority-2 in the old recipe).
  - **§ 4b now explicitly tells agents to replace the entire scaffold `globals.css`**, not just append. The scaffold writes `:root` color vars, an `@theme inline` block linked to Geist font vars, a `prefers-color-scheme` block, and a `body { font-family: Arial }` block — any of which can silently override shilp-sutra tokens.
  - **§ 5 calls out Turbopack** as the Next 16 default and confirms `transpilePackages` is respected.
  - **§ 3 PostCSS step rewritten** to say "verify or create" — Next 14+ scaffolds the correct file. Agents were burning cycles re-creating it.
  - **§ 6 layout.tsx replacement now explicitly lists the scaffold lines to remove** — `next/font/google` Geist imports, the `${geistSans.variable}` className on `<html>`, and the `min-h-full flex flex-col` className on `<body>`. Naive agents kept the Geist imports running alongside shilp-sutra's fonts.
  - **§ 7 page.tsx replacement notes the scaffold's existing Vercel marketing layout** so agents know they're replacing real content.
  - **§ 8 gotchas adds three new entries**:
    - Scaffold's `body { font-family: Arial }` wins the cascade over shilp-sutra fonts if kept (most common silent break).
    - Auto-generated `pnpm-workspace.yaml` from pnpm 10+ — harmless standalone, broken inside a monorepo.
    - Auto-generated `AGENTS.md` from `create-next-app` uses `<!-- BEGIN:nextjs-agent-rules -->` markers; shilp-sutra's use `<!-- BEGIN:shilp-sutra-agent-rules -->` — they coexist, but worth knowing.

  ### Why patch, not minor

  Recipe content updates that clarify existing setup do not widen public API surface. They make the same recipe land successfully on more environments. No new exports, no behavior change, no new dependency.

## 0.40.1

### Patch Changes

- [#64](https://github.com/devalok-design/shilp-sutra/pull/64) [`9c91ca6`](https://github.com/devalok-design/shilp-sutra/commit/9c91ca6d804e97c96bdcf74c2303ad6469c73446) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - docs: correct the F-10 Icon API "non-breaking" label — it is a narrowing for `React.ReactNode` props

  The 0.40.0 changelog + `MIGRATION.md` described F-10 (Icon API unification) as **"Non-breaking. Type widening only. Every call site that compiled before keeps compiling."** That is wrong for the 14 components whose `icon` prop was previously `React.ReactNode`.

  `IconInput` is `React.ReactElement | React.ComponentType<{ className?; size? }> | null | undefined` — it **excludes** `string`, `number`, and iterables that `React.ReactNode` allows. So for any component that was on `ReactNode`, 0.40.0 is a type **narrowing**, not a widening. A consumer who stores icons in a `Record<string, React.ReactNode>` map or a `icon?: React.ReactNode` field and passes them to `CommandItem.icon`, `ActivityItem.icon`, or `Chat.Message.Avatar` fails `tsc` on 0.40.0 even though the runtime JSX is valid.

  Reported by the karm-v2 consumer agent (devalok-design/shilp-sutra#61) — 3 call sites broke. Build-time only, no runtime impact, trivial fix (retype the icon source to `React.ReactElement`), but the "non-breaking" label let an initial low-risk assessment form before the break was discovered.

  This patch corrects the wording in `MIGRATION.md → v0.40.0` and `llms.txt` to "mostly non-breaking, one narrowing" with the exact retype fix and affected props. No code change.

## 0.40.0

<!-- breaking-summary:start -->

> ### ⚠️ Breaking in 0.40.0
>
> - feat!: barrel peer-cliff cleanup — remove 12 hard-peer re-exports from `/ui`, `/composed`, `/ai`, `/ai/blocks` barrels
>
> See [`MIGRATION.md`](../../MIGRATION.md) and `docs/recipes/upgrading.md` before bumping.

<!-- breaking-summary:end -->

### Minor Changes

- [#57](https://github.com/devalok-design/shilp-sutra/pull/57) [`eb20cc0`](https://github.com/devalok-design/shilp-sutra/commit/eb20cc097cc09ed8bec7bd206acf9a86d2eed906) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - feat: F-10 — Icon API unification across 22 components (single `IconInput` type)

  **Non-breaking.** Type widening only. Every call site that compiled before keeps compiling.

  ## Why

  Before this release the design system had **6 distinct prop type signatures for the same conceptual "icon"** across 22+ icon-accepting components: `React.ReactElement`, `React.ReactNode`, `React.ReactNode | ComponentType<{className}>`, `ComponentType<{className}>`, `IconProps['icon']`, and (in Toast internals) `ForwardRefExoticComponent<any>`. Consumers had to memorize per-component conventions. Stories drifted. Five separate `iconSizeMap` declarations cropped up across component sources. Dual-detect logic was duplicated in EmptyState + StatCard. Twenty-three of twenty-five components silently ignored size context.

  ## What changed

  ### Foundation (new exports)

  ```ts
  import type { IconInput } from '@devalok/shilp-sutra/ui/lib/icon-input'
  import { normalizeIcon } from '@devalok/shilp-sutra/ui/lib/normalize-icon'

  type IconInput =
    | React.ReactElement
    | React.ComponentType<{ className?: string; size?: number | string }>
    | null
    | undefined

  function normalizeIcon(
    input: IconInput,
    fallbackSize?: IconSize,
  ): React.ReactNode
  ```

  `normalizeIcon` passes React elements through, wraps Tabler-shaped forwardRef refs in `<Icon icon={…} />` (so they participate in `IconContext`), and renders plain function components directly. Falls through to `null` for `null`/`undefined`. 16 vitest tests cover all branches + the type compatibility surface.

  ### Consumer-facing API: every icon prop accepts all four shapes

  ```tsx
  <Button startIcon={<Icon icon={IconPlus} />}>OK</Button>   // canonical
  <Button startIcon={<IconPlus />}>OK</Button>                // raw Tabler element
  <Button startIcon={IconPlus}>OK</Button>                    // component ref
  <Button startIcon={<span>+</span>}>OK</Button>              // custom node
  ```

  ### 22 components migrated

  | Layer          | Components                                                                                                                                                                                                           |
  | -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | ui (P1)        | Button, IconButton                                                                                                                                                                                                   |
  | ui leaf (P2)   | Badge, Combobox, SegmentedControl, Stepper, StatCard, TreeItem (TreeNode.icon), OAuthButton (icon + linkedIcon)                                                                                                      |
  | chat + ai (P3) | Chat.Message.Avatar, Chat.Message.Action, Chat.SystemMessage, AIConversation (agent.icon), AICommandProvider (agent.icon), CommandBar (item.icon)                                                                    |
  | composed (P4)  | EmptyState (kill dual-detect), BulkActionBar (loosen from IconProps['icon']), ActivityFeed, CommandPalette                                                                                                           |
  | shell (P5)     | TopBar (UserMenuItem + TopBar.IconButton), Sidebar (NavItem + NavSubItem + footer.promo — three sites collapsed to one), BottomNavbar, AppCommandPalette (SearchResult.icon), CommandRegistry (CommandPageItem.icon) |

  ### Internals collapsed
  - 5 duplicate `iconSizeMap` declarations across Badge/Combobox/EmptyState/StatCard/etc. → one shared `<IconProvider size={token}>` pattern at each call site
  - 2 duplicate dual-detect branches (`isValidElement(icon) || '$$typeof' in icon`) → one shared `normalizeIcon()` helper
  - `React.createElement(icon, {className})` workarounds across EmptyState/StatCard → call through `normalizeIcon`

  ### Strict-to-loose newly-accepted call sites
  - `SegmentedControl options[*].icon` previously rejected `<IconX />` instantiated elements (only accepted bare component refs)
  - `BulkActionBar actions[*].icon` previously rejected non-Tabler nodes
  - `Chat.Message.Action.icon` previously required `IconProps['icon']` strict Tabler shape
  - All three now accept `IconInput`

  ### Tests
  - 16 new tests in `src/ui/__tests__/normalize-icon.test.tsx` covering all four input shapes, IconProvider context propagation, type compatibility, and the `React.isValidElement` vs forwardRef vs plain-function-component decision tree.
  - `src/composed/empty-state.test.tsx` rewritten to assert px-rendered sizing via `IconProvider` (the new contract) instead of className-based sizing (the old leak).

  ### Not in this patch
  - **Toast internal icons** (`TOAST_TYPE_CONFIG.icon`) keep their sonner ForwardRefExoticComponent shape. Internal config, not a consumer prop — out of scope.
  - **Stories cleanup** (remove `className="h-4 w-4"` overrides from `.stories.tsx`) — voluntary, behavior unchanged.
  - **`pre-publish-audit` Icon API gate** — deferred. The current test coverage + typecheck catches regressions for now.

  ## Closes
  - tbf-tracker F-10 (Icon API consistency) — full scope. Promoted from "accept both at edges" to deep three-layer unification (type alias + normalizer + per-component IconProvider).

  ## Migration checklist for consumers
  1. **Nothing required.** All existing call sites continue to compile.
  2. **Voluntary cleanup:** delete `className="h-4 w-4"` (or similar) overrides on icon prop usages — `IconProvider` now sizes correctly via context.
  3. **New API in your own wrappers:** import `IconInput` + `normalizeIcon` for components that accept icons-like props.

  See `MIGRATION.md → v0.40.0` for the full per-component before/after.

- [#57](https://github.com/devalok-design/shilp-sutra/pull/57) [`a2596bd`](https://github.com/devalok-design/shilp-sutra/commit/a2596bdb206502ac5dc868ca1fd764b77006ef6c) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - feat: F-18 `llms-quick.txt` + F-10 P7 stories cleanup + F-10 P8 Icon API audit gate + StatusBadge migration

  Three small wins finishing Wave 5.

  ## F-18 — `llms-quick.txt` ships in the npm tarball

  New file `packages/core/llms-quick.txt` (~4.5K tokens, 247 lines). Strict slice of `llms.txt` covering setup, peer-cliff matrix, hard constraints, Icon API contract, import-path cheatsheet, two-axis variant system, shadcn-difference table, top 30 components quick-ref, server-safe list, and the 13-symptom troubleshoot index. Fits in one Read call on every major AI agent (Claude Code, Cursor, Codex, Aider) without truncation.

  `AGENTS.md` updated to route agents to `llms-quick.txt` first, then `llms.txt` (~27K tokens), then `llms-full.txt` (~140K tokens) on demand.

  New pre-publish-audit gate `llms-quick.txt ≤ 15K tokens (≈60KB)` blocks future drift — if the slice creeps past the budget, the file loses its read-in-one-shot value and the audit forces a re-trim.

  ## F-10 P7 — stories cleanup

  Removed redundant `className="h-4 w-4"` icon overrides from stories that serve as docs:
  - `combobox.stories.tsx` — five `icon: <IconUser className="h-4 w-4" />` patterns simplified to `icon: <IconUser />`. `IconProvider` now sizes the icon from Combobox's size context, no className needed.
  - `Introduction.mdx` — Tabler icons section rewritten to teach the canonical `<Icon icon={X} />` shape + the IconInput contract (all four shapes work), replacing the old `<IconX className="h-4 w-4" />` recommendation.

  `toggle.stories.tsx`, `toggle-group.stories.tsx`, and other `.stories.tsx` files with `className="h-4 w-4"` were left alone — they pass icons as children (not as props), where className is the right escape hatch.

  ## F-10 P8 — pre-publish-audit Icon API gate

  New gate `Icon-prop components import normalize-icon`. Scans `src/{ui,composed,shell,ai}/**/*.{ts,tsx}` for any component declaring `icon`, `startIcon`, `endIcon`, `leftIcon`, or `rightIcon` as a prop. Requires that the file imports `normalize-icon` OR appears on an explicit allowlist.

  Allowlist (13 entries) covers:
  - Internal sonner pass-through (`toast.tsx`)
  - Type-only exports that don't render (`use-tree.ts`, `command-registry.tsx`, `ai-command-provider.tsx`)
  - Components forwarding icon props to another component that normalizes (`bulk-action-bar.tsx` → Button, `app-command-palette.tsx` → CommandPalette)
  - Internal Tabler config dicts (`error-boundary.tsx`, `priority-indicator.tsx`)
  - TipTap extension components with deliberately distinct shapes (`slash-command.tsx`, `rich-chat-input.tsx` ChatToolbarItem)
  - The `Icon` component itself and `IconButton` (routes through Button)

  Future component additions with an icon-shaped prop fail audit until either migrated or allowlisted with a reviewable comment.

  ## Plus — StatusBadge missed in Wave 5, migrated

  The audit gate caught `composed/status-badge.tsx` declaring `icon?: React.ReactNode` without going through `normalize-icon`. Migrated. `StatusBadge.icon` now takes `IconInput`; the trailing icon slot wraps in `<IconProvider size="xs">{normalizeIcon(icon)}</IconProvider>`. Consumer-facing call sites unchanged.

  ## Closes
  - tbf-tracker F-18 (`llms-quick.txt` for AI-agent read-cap fit)
  - tbf-tracker F-10 P7 (stories cleanup, voluntary surface)
  - tbf-tracker F-10 P8 (audit gate against drift)

  ## Skipped intentionally
  - **CLI (F-15)** — analysis showed ~25% of consumers benefit; the same engineering hours invested in F-18 / better recipes / Themer integration ship higher-leverage wins. Tracked for re-evaluation in 6 months once we have install telemetry.

  Wave 5 complete: F-10 (Icon API), F-11 (ESLint plugin), F-18 (quick file), F-22 (Toaster runtime warn) → subsumed by F-11's `prefer-per-component-import`, F-23 (TW3→TW4 codemod) → subsumed by F-11's autofix rules. F-15 (init CLI) deferred.

- [#57](https://github.com/devalok-design/shilp-sutra/pull/57) [`4c2b111`](https://github.com/devalok-design/shilp-sutra/commit/4c2b111174762b50d9a3c146c8c062bf0af0605c) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - feat(ui): add `OAuthButton` — brand-aware social/login buttons

  A purpose-built component for "Sign in with X" flows that previously had to be
  hand-assembled from `Button + IconBrandGoogle`. The Tabler-glyph approach had
  no shared copy convention across providers, no per-provider loading state, and
  no row pattern. This component bakes in the conventions that matter for
  conversion (brand colours, "Last used" hint, helper copy, iconOnly rows,
  linked-state for settings pages).

  New exports from `@devalok/shilp-sutra/ui/oauth-button`:
  - `OAuthButton` — composes on `Button`, inherits async/loading/sizes.
    - 13 providers: `google` `apple` `github` `microsoft` `x` `linkedin`
      `facebook` `discord` `slack` `gitlab` `sso` `email` `passkey`
    - `intent`: `continue` (default) / `signin` / `signup` drives the label.
    - `appearance`: `brand` (provider colour) / `outline` (DS neutral) /
      `dark` (unified Apple-style across all providers).
    - `icon` — drop in a brand-multicolour SVG to replace the default glyph.
    - `iconOnly` — square button with provider name kept in `aria-label`.
    - `compact` — short label (`"Google"` not `"Continue with Google"`).
      `aria-label` keeps the long form for screen readers. Good under an
      explicit "Or sign in with" divider.
    - `lastUsed` — inline right-edge pill rendered inside the button. The
      stronger conversion pattern is to combine this with `OAuthGroup`'s
      `reorderLastUsedFirst`, which promotes the provider to position 0.
    - `helperText` — reassurance copy below.
    - `data-provider` attribute for analytics.
    - **Dark-mode uniformity:** every brand appearance lands on the same DS
      surface in dark mode — brand identity comes from the glyph, not the
      background — so rows stay visually coherent.
  - `OAuthGroup` — stacked layout wrapper with consistent spacing.
    Optional `reorderLastUsedFirst` pulls a `lastUsed` child to position 0
    (Stripe-style ordering — a stronger conversion lever than a visual badge).
  - `OAuthDivider` — `or`-style horizontal rule between OAuth and email form.
  - `OAuthConnectionRow` — settings-page row representing a linked provider
    with Disconnect / (re-)Connect action.

  Default glyphs are sourced from `@tabler/icons-react` (already a peer dep).
  Pass `icon={<YourBrandSvg />}` to replace any glyph — useful when you want a
  provider's official multicolour mark from their own brand-guidelines page.

- [#57](https://github.com/devalok-design/shilp-sutra/pull/57) [`da368f0`](https://github.com/devalok-design/shilp-sutra/commit/da368f01bd62480a0a6896f1bad4b09f9d8d12ea) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - feat!: barrel peer-cliff cleanup — remove 12 hard-peer re-exports from `/ui`, `/composed`, `/ai`, `/ai/blocks` barrels

  **Breaking.** Twelve symbols that statically `import` optional peer dependencies have been removed from their parent barrels. Every symbol remains fully available via its per-component subpath. Search-and-replace migration is one line per symbol; full table in `MIGRATION.md` under `v0.40.0 — Barrel peer-cliff cleanup`.

  ## Why

  `peerDependenciesMeta.<peer>.optional = true` was a lie at the bundler level: barrels statically re-exported components whose source files contained top-level `import 'sonner'`, `import 'date-fns'`, `import { OTPInput } from 'input-otp'`, `import { useEditor } from '@tiptap/react'`, etc. Fresh consumer doing `import { Text } from '@devalok/shilp-sutra/ui'` without those peers installed → `Module not found: Can't resolve '<peer>'` at `next build` / `vite build` / `astro build`. Surfaced repeatedly across `tbf-tracker` (F-02), `hiring-platform`, and karm-v2.

  Tree-shaking can't drop a static import if the resolver fails first. Lazy-importing moves the failure to runtime, which is worse. Removing the barrel re-export is the only fix.

  ## What moved

  | Symbol family                                                                                                                                         | Old barrel          | New per-component subpath                                     | Peer pulled                                                       |
  | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- | ------------------------------------------------------------- | ----------------------------------------------------------------- |
  | `InputOTP*`                                                                                                                                           | `/ui`               | `/ui/input-otp`                                               | `input-otp`                                                       |
  | `toast`, `formatFileSize`, `Toast*`                                                                                                                   | `/ui`               | `/ui/toast`                                                   | `sonner`                                                          |
  | `Toaster`, `ToasterProps`                                                                                                                             | `/ui`               | `/ui/toaster`                                                 | `sonner`                                                          |
  | `DatePicker`, `DateRangePicker`, `DateTimePicker`, `TimePicker`, `CalendarGrid`, `MonthPicker`, `YearPicker`, `Presets`, `useCalendar` + all `*Props` | `/composed`         | `/composed/date-picker`                                       | `date-fns`                                                        |
  | `EmojiPicker`, `EmojiPickerPopover` + types                                                                                                           | `/composed`         | `/composed/emoji-picker`                                      | `@emoji-mart/data`, `@emoji-mart/react`                           |
  | `EmojiNode`, `EmojiNodeAttrs`                                                                                                                         | `/composed`         | `/composed/extensions/emoji-node` (**new subpath in 0.40.0**) | `@tiptap/*`                                                       |
  | `createEmojiSuggestion`                                                                                                                               | `/composed`         | `/composed/extensions/emoji-suggestion` (**new subpath**)     | `@tiptap/*`                                                       |
  | `FilePreview` + types                                                                                                                                 | `/composed`         | `/composed/file-preview`                                      | `react-pdf`, `react-zoom-pan-pinch`                               |
  | `MarkdownViewer` + types                                                                                                                              | `/composed`         | `/composed/markdown-viewer`                                   | `react-markdown`, `react-syntax-highlighter`, `remark-gfm`        |
  | `RichChatInput`, `AudioPlayer`, `AudioWaveform`, `useVoiceRecorder` + types                                                                           | `/composed`         | `/composed/rich-chat-input`                                   | `@tiptap/*`                                                       |
  | `RichTextEditor`, `RichTextViewer` + types                                                                                                            | `/composed`         | `/composed/rich-text-editor`                                  | `@tiptap/*`                                                       |
  | `BlockRenderer`, `BlockRendererProps`                                                                                                                 | `/ai`               | `/ai/block-renderer`                                          | `react-markdown`, `remark-gfm` (transitive via Text/Error blocks) |
  | `ErrorBlock`                                                                                                                                          | `/ai`, `/ai/blocks` | `/ai/blocks/error` (**new subpath**)                          | `react-markdown`, `remark-gfm`                                    |
  | `TextBlock`                                                                                                                                           | `/ai`, `/ai/blocks` | `/ai/blocks/text` (**new subpath**)                           | `react-markdown`, `remark-gfm`                                    |

  Seven other AI blocks (`BlockTable`, `ConfirmBlock`, `DividerBlock`, `InfoBlock`, `LoadingBlock`, `StatRowBlock`, `SuccessBlock`) are peer-cliff-free and stay in both `/ai` and `/ai/blocks` barrels.

  ## Per-chart subpaths added (non-breaking)

  New: `/ui/charts/area-chart`, `/ui/charts/bar-chart`, `/ui/charts/chart-container`, `/ui/charts/gauge-chart`, `/ui/charts/line-chart`, `/ui/charts/pie-chart`, `/ui/charts/radar-chart`, `/ui/charts/sparkline`. The `/ui/charts` barrel still works and still pulls all 9 d3-\* peers. Per-chart subpath pulls only the d3-\* peers that specific chart needs — `BarChart` = `d3-scale` + `d3-axis` + `d3-selection`; `PieChart`/`RadarChart` = `d3-shape` only. Documented in `llms.txt` as the preferred form for d3-conscious consumers.

  ## Build / packaging
  - `packages/core/vite.config.ts` — 8 new chart entries + 4 new ai/composed peer-cliff entries added to `explicitEntries`.
  - `packages/core/package.json#exports` — 12 new subpath entries (4 newly-added per-cliff + 8 per-chart).
  - No change to `peerDependenciesMeta` — peers stay `optional`. The lie was elsewhere.

  ## What didn't change
  - Component APIs, prop signatures, types, runtime behavior, default styles, accessibility.
  - Per-component subpaths that already existed in 0.39.x — consumers already importing per-component need zero changes.
  - Stories, tests, internal DS imports — all use relative paths, none were ever affected.

  ## Impact
  - `tbf-tracker` (fresh-consumer audit, 18 findings) — closes F-02 (`input-otp` cliff) + F-03 (per-chart subpaths). Other findings tracked separately.
  - `hiring-platform` — closes F-22 (silent sonner peer) docs angle; runtime warning still scheduled for Wave 4.
  - `karm-v2` 0.37→0.40 upgrade — uses `DatePicker`, `toast`, `Toaster`, `MarkdownViewer`, `RichTextEditor`. Estimated 80-120 line touchpoints; mostly one-line `from '@devalok/shilp-sutra/composed'` → `'@devalok/shilp-sutra/composed/date-picker'` etc. Migration recipe in MIGRATION.md.

- [#57](https://github.com/devalok-design/shilp-sutra/pull/57) [`5605a76`](https://github.com/devalok-design/shilp-sutra/commit/5605a760663f6d4dfaf69d7c8d7aaf0b0240cb2a) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - feat: polymorphic types for `Text`, `Stack`, `Container` — element-specific attrs now typecheck

  Components with an `as` prop now widen their accepted props based on the
  rendered element. Previously the `as` prop accepted any element at runtime
  but TypeScript only allowed props of the default element (`<p>` for `Text`,
  `<div>` for `Stack` + `Container`).

  ## Before

  ```tsx
  import { Text } from '@devalok/shilp-sutra/ui/text'

  // Runtime: works. TypeScript: ERROR.
  ;<Text as="label" htmlFor="email">
    Email
  </Text>
  //                ^^^^^^^ Property 'htmlFor' does not exist on type
  //                        '... & Omit<ComponentPropsWithRef<"p">, ...>'.
  //                        Did you mean 'for'?
  ```

  Same shape for `<Stack as="ul" role="list">`, `<Container as="main" aria-label>`.

  ## After

  All `as`-prop components now use a polymorphic type signature that preserves
  the generic across the call site. Element-specific attrs (`htmlFor` on
  `<label>`, `href`/`target` on `<a>`, `aria-label` on `<nav>`, etc.) typecheck
  correctly.

  ```tsx
  <Text as="label" htmlFor="email">Email</Text>      // OK
  <Text as="a" href="/x" target="_blank">link</Text> // OK
  <Stack as="ul" role="list">items</Stack>           // OK
  <Stack as="nav" aria-label="primary">items</Stack> // OK
  <Container as="main" aria-label="main">…</Container> // OK
  ```

  Default behavior unchanged — `<Text>`, `<Stack>`, `<Container>` without `as`
  keep their original element + accept original attrs.

  ## Why not just use the generic at the impl?

  `React.forwardRef` can't keep a generic parameter live across its return
  type — at the call site, `T` would be erased to the default. Fix is the
  standard polymorphic-component cast pattern (Radix, Mantine, Chakra all use
  the same shape):

  ```ts
  type TextComponent = <T extends React.ElementType = 'p'>(
    props: TextProps<T> & { ref?: React.ComponentPropsWithRef<T>['ref'] }
  ) => React.ReactElement | null

  const TextImpl = React.forwardRef<HTMLElement, TextProps>(...)
  const Text = TextImpl as unknown as TextComponent
  ```

  Runtime: identical. Types: strictly wider.

  ## Files
  - `packages/core/src/ui/text.tsx` — `TextComponent` cast added; `as?: React.ElementType` → `as?: T`.
  - `packages/core/src/ui/stack.tsx` — `StackComponent` cast added.
  - `packages/core/src/ui/container.tsx` — `ContainerComponent` cast added.
  - `packages/core/src/ui/__tests__/polymorphic-types.test.tsx` — new
    11-test typetest suite using Vitest's `expectTypeOf` covering `<label>`,
    `<a>`, `<nav>`, `<ul>`, `<main>`, `<section>`. Includes a
    `@ts-expect-error` regression check that `htmlFor` on `<p>` (the default
    for `<Text>`) still errors — we widen, we don't break.

  ## Breaking

  None. Strictly accepts more valid code. Existing code that typechecks today
  keeps typechecking.

  ## Closes
  - tbf-tracker F-01 — `<Text as="label" htmlFor="...">` and
    `<Stack as="ul">` now typecheck.

- [#57](https://github.com/devalok-design/shilp-sutra/pull/57) [`7eb7799`](https://github.com/devalok-design/shilp-sutra/commit/7eb77993cd4e12437b8fab75ca4fc73a752b3cfc) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - feat: Wave 4 — agent-friendly install experience

  Three changes that make the package easier to onboard for both human developers and AI coding agents (Codex, Cursor, Copilot, Aider, Claude Code, Windsurf, …):

  ## AGENTS.md ships inside the npm tarball

  The repo-root `AGENTS.md` is now copied into the package at publish time and is available to consumers at `node_modules/@devalok/shilp-sutra/AGENTS.md`. The 25+ tools that auto-discover `AGENTS.md` from a project root (Codex, Cursor, Copilot, Aider, Windsurf, Devin, Jules, Gemini CLI, Zed, Warp, JetBrains Junie, …) will now also find ours alongside the recipes.

  AGENTS.md is reframed as purely consumer-facing: "how to use shilp-sutra in a downstream app". Maintainer-internal docs (build pipeline, audit gates, internal patterns) stay in the repo-root `CLAUDE.md` and are not shipped.

  > Anthropic Claude Code doesn't auto-load AGENTS.md yet — symlink it (`ln -s AGENTS.md CLAUDE.md`) or copy the contents into your own CLAUDE.md so the same rules apply.

  Files: `packages/core/package.json#files` now includes `AGENTS.md`; `packages/core/scripts/copy-root-docs.mjs` copies repo-root AGENTS.md → `packages/core/AGENTS.md` at build time (gitignored, identical to the existing MIGRATION.md flow).

  ## `agents` field per npm-agentskills convention

  `packages/core/package.json` now declares an `agents` field per the [npm-agentskills](https://github.com/onmax/npm-agentskills) spec:

  ```json
  {
    "agents": {
      "skills": [{ "name": "shilp-sutra", "path": "./skill" }]
    }
  }
  ```

  Consumers running `pnpm dlx @codemcp/agentskills export` (or `pnpm dlx agentskills export --target claude`) will auto-discover the bundled skill and copy it into `.claude/skills/`, `.cursor/skills/`, `.github/skills/`, etc. No package-specific install command needed — opt into the emerging cross-tool convention.

  The existing manual paths (`cp -r node_modules/@devalok/shilp-sutra/skill ~/.claude/skills/shilp-sutra` and the curl installer) still work and are documented as fallbacks in the README.

  ## Pretty postinstall welcome banner

  `packages/core/scripts/welcome.mjs` (new) prints a Devalok-branded ASCII-lotus + setup hint when consumers install the package for the first time per major.minor:

  ```
  ╭───────────────────────────────────────────────────────────────╮
  │         ⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣰⣦⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀                 │
  │         ⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢀⣴⠟⠹⣧⡀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀                 │
  │              … (13-row Braille lotus) …                       │
  │                                                               │
  │   ✦  @devalok/shilp-sutra  0.40.0                             │
  │      Tailwind 4 design system · 110+ components · RSC-safe    │
  │                                                               │
  │   ▸ Setup recipe (pick your framework):                       │
  │     node_modules/@devalok/shilp-sutra/docs/recipes/           │
  │                                                               │
  │   ▸ Theme it in 30 seconds:                                   │
  │     https://shilp-sutra.devalok.in/themer                     │
  │                                                               │
  │   ▸ Wire your AI agent (Claude Code / Cursor / Codex):        │
  │     cp -r node_modules/@devalok/shilp-sutra/skill \           │
  │        ~/.claude/skills/shilp-sutra                           │
  │                                                               │
  │   Disable this banner: SHILP_SUTRA_NO_WELCOME=1               │
  │                                                               │
  │   Built by Devalok · devalok.in                               │
  ╰───────────────────────────────────────────────────────────────╯
  ```

  ### Safety guards (all silent failures, never throws)
  - `process.env.CI` set → silent
  - `process.env.SHILP_SUTRA_NO_WELCOME=1` → opt-out
  - `process.env.NO_COLOR` → strip ANSI
  - `process.stdout.isTTY === false` → silent (piped builds, Docker)
  - `npm_config_loglevel === 'silent'` → silent
  - `INIT_CWD` absent OR inside the package itself → silent (dev install)
  - Sentinel `node_modules/.shilp-sutra-welcomed` carries the version → re-fires only on version change
  - Terminal narrower than 70 cols / shorter than 28 rows → falls back to 6-line compact banner
  - Try/catch wraps everything → consumer install can never break because of this script

  ### Preview mode for maintainers

  `node packages/core/scripts/welcome.mjs --preview` (or `--compact`) bypasses all guards. Used to verify rendering before publish.

  ### Note for pnpm consumers

  Modern `pnpm` blocks postinstall scripts on dependencies by default for supply-chain safety. First-time pnpm consumers will see:

  ```
  WARN  postinstall scripts blocked — run `pnpm approve-builds` to allow
  ```

  …then the banner appears on the next install. `npm`/`yarn`/`bun` consumers see it immediately. This is the modern pnpm contract — same shape as `esbuild`, `sharp`, `husky`, etc.

  ## Updated troubleshoot.md

  New symptom entry: `Cannot find module 'sonner' / 'input-otp' / 'date-fns' / '@tiptap/react' / …`. Table maps each Wave-2 peer-cliff component to the install command. Counts ticked: 13 symptoms total (was 12).

  `<Toaster />`'s JSDoc also gained an ⚠ peer-required callout — IDE hover shows the `pnpm add sonner` hint inline.

  ## What this patch does NOT include
  - **F-22 runtime warning when Toaster mounts without sonner** — not achievable. `toaster.tsx` static-imports sonner, so if the peer is missing the file never loads and runtime code never runs. Replaced with louder JSDoc + the new troubleshoot table above.
  - **Consumer AGENTS.md mutation (F-17)** — deferred to Wave 5 init CLI. No file mutation in postinstall.

  ## Closes
  - tbf-tracker F-08a (ship AGENTS.md in tarball)
  - tbf-tracker F-08b (postinstall hint — implemented as pretty banner)
  - tbf-tracker F-16 (skill discoverability — via npm-agentskills convention)
  - hiring-platform F-22 (sonner peer surface — JSDoc + troubleshoot, runtime warn not possible)

### Patch Changes

- [#57](https://github.com/devalok-design/shilp-sutra/pull/57) [`f63e869`](https://github.com/devalok-design/shilp-sutra/commit/f63e8698f325ae7ecfef600c538f686092716d67) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - docs(recipes/llms/skill/AGENTS): close docs drift surfaced by three downstream consumer audits

  Three independent consumer audits against 0.39.0 landed in the last 48 hours
  (`tbf-tracker`, `hiring-platform`, `karm-v2` [#44](https://github.com/devalok-design/shilp-sutra/issues/44)). None reported runtime or
  type bugs — every finding was a documentation gap, a stale claim, or an AI
  agent following a doc rule that produced no-op churn. This patch fixes the
  documentation-only subset. No component code, types, runtime behavior, peer
  deps, or exports changed — safe to install over 0.39.0 with zero consumer
  edits.

  **Recipes** (`packages/core/docs/recipes/`)
  - All six install recipes (Next App Router, Next Pages, Vite, Astro, Remix,
    TanStack Start) now carry a `2a. Optional peer dependencies` table with
    exact `pnpm add` commands for `d3-*` (charts), `@tanstack/react-table` +
    `@tanstack/react-virtual` (DataTable), `date-fns` (date pickers), `@tiptap/*`
    (RichTextEditor), `input-otp`, `react-pdf` + `react-zoom-pan-pinch`
    (FilePreview), `react-markdown` + `react-syntax-highlighter`
    (MarkdownViewer), `@tabler/icons-react`. The README's "Optional Peer
    Dependencies" section existed but the per-framework recipes never linked
    to it — AI agents following the recipe linearly only discovered missing
    peers at the first `next build` failure.
  - `install-next-app-router.md` §1 — dropped stale "OR `pages/` exists with
    only `_app`/`_document`" clause. `create-next-app@16+` no longer scaffolds
    `pages/` for App Router projects.
  - `install-next-app-router.md` §8 — `p-3` vs `p-ds-03` rule reworded. DS
    spacing tokens (`p-ds-04`) and TW4 numeric scale (`p-4`) coexist by design
    per `tokens/semantic.css:68` — both are valid. The previous "use p-ds-04,
    not p-4" framing was pushing consumers (and their AI agents) into
    churn-PR territory. Explicitly say "do NOT mass-codemod" now.

  **`llms.txt`** (`packages/core/llms.txt`)
  - New "IMPORT PATH CHEATSHEET" section enumerating the exact subpath for
    every component whose import path is NOT the kebab-case of its name
    (`FormField` → `ui/form`, `AppSidebar` → `shell/sidebar`, charts barrel,
    date-picker family, AI primitives, motion primitives, hooks). Fresh AI
    agents no longer have to guess and hit a TS error before learning the
    truth.
  - `IconButton` entry rewritten to make the `icon=` prop vs `children`
    constraint loud: type omits `children` deliberately, raw
    `<IconButton><Icon /></IconButton>` is a TS error, correct form is
    `<IconButton icon={<Icon icon={X} />} aria-label="…" />`. Surfaced by
    hiring-platform's "discovery cost: I tried `children` first" note.
  - `toast` entry rewritten to spell out the positional signature
    `toast.success(message, options?)`. Previously implied object-first API
    (Mantine / Chakra-style), which hiring-platform reporter assumed and got
    wrong. Concrete examples for `success`, `error` with `description`,
    `promise`, `upload`. Reminder that calls without a mounted `<Toaster />`
    are no-ops.

  **Root docs**
  - `README.md`: troubleshoot.md tagline `8 most common breakages` → `12 most
common` (file actually has 12 `## Symptom:` headers).
  - `AGENTS.md`: line 64 "barrel will fail in RSC contexts" rewritten. With
    all peers installed Next 16 honours each per-file `"use client"` and the
    barrel works in RSC — what it does fail on is the peer-dep cliff
    (`input-otp` in `src/ui/index.ts:49`, etc.). New wording covers both:
    "Per-component imports keep RSC fast AND avoid peer-dep cliffs … the
    barrel forces hard peers to be installed AND inflates the client bundle.
    Existing barrel usage is not an emergency." Closes karm-v2 [#44](https://github.com/devalok-design/shilp-sutra/issues/44) sub-A.
  - `AGENTS.md`: line 65 "Use `p-ds-04`, not `p-4`" rewritten — explicit
    coexistence stance, "do NOT mass-codemod". Matches the design intent in
    `tokens/semantic.css:68`. Closes karm-v2 [#44](https://github.com/devalok-design/shilp-sutra/issues/44) sub-B.
  - `AGENTS.md`: troubleshoot tagline → "twelve most common breakages" with
    matching list (Tailwind tokens, framer-motion duplicates,
    `transpilePackages`, CSS import order, dark mode, RSC errors, font 404s,
    hydration, missing optional peer deps, bare `shadow`, missing
    `<Toaster />`, Storybook MCP 404).

  **Agent Skill** (`skills/shilp-sutra/SKILL.md` + bundled
  `packages/core/skill/SKILL.md`)
  - `metadata.version` `0.38.0` → `0.39.0` to match shipped package version.
    Skill had drifted one release behind.
  - Description "eight most common breakages" → "twelve most common".
  - New `scripts/sync-skill-version.mjs` chained into `pnpm version-packages`
    (`changeset version && node scripts/sync-skill-version.mjs`). Future
    changeset bumps now auto-update both skill source and bundled copy.

  **CI gate** (`scripts/pre-publish-audit.mjs`)
  - New gate: `skill/SKILL.md metadata.version matches
packages/core/package.json#version`. Checks both
    `skills/shilp-sutra/SKILL.md` (source) and `packages/core/skill/SKILL.md`
    (build artifact). Blocks future drift recurrence.

  **Investigated, no code change needed**
  - `hiring-platform` reported "Button height is more than Input height in
    comparable sizes". Verified via Playwright @2x against fresh storybook
    build: heights identical at every size (xs=28, sm=32, md=40, lg=48) and
    border-radii identical (`rounded-control` = 6px everywhere). Both
    components use the same `h-ds-*` and `rounded-control` semantic role
    tokens — confirmed across source, fresh build, and pixel measurements.
    Original observation was against a stale local storybook-static built
    before commit `e698df94` (shape-presets radius unification). Closed
    without code change.

  **What this patch does NOT cover** (tracked for 0.40.0 / 0.41.0)
  - Build / packaging: F-02 (barrel `input-otp` static-export drop), F-03
    (per-chart d3 split) → Wave 2.
  - Type system: F-01 (polymorphic Text/Stack generic loss) → Wave 3.
  - Agent integration: F-08a/b (ship AGENTS.md in tarball, postinstall hint,
    optional managed-block injection into consumer AGENTS.md), F-22
    (`<Toaster />` runtime warning when sonner missing) → Wave 4.
  - DX tooling: F-10 (icon API consistency), F-11 (eslint plugin — now
    open-question per F-19 coexistence stance), F-15 (init CLI), F-18
    (`llms-quick.txt` split), F-23 (TW3→TW4 codemod) → Wave 5.

  Each remaining finding will be its own changeset.

## 0.39.0

### Minor Changes

- [#46](https://github.com/devalok-design/shilp-sutra/pull/46) [`df0589c`](https://github.com/devalok-design/shilp-sutra/commit/df0589c186b0f671d4dd84e60029e97340f1899e) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - feat(skill): ship as an [Agent Skill](https://agentskills.io)

  Adds a bundled Anthropic Agent Skill at `skills/shilp-sutra/` (and inside the npm tarball at `node_modules/@devalok/shilp-sutra/skill/`) so AI coding agents — Claude Code, Cursor, Codex, Aider, and anything else that speaks the Agent Skills open standard — can load shilp-sutra's setup playbooks, component API, theming cookbook, RSC import patterns, and troubleshoot tree on demand.

  **Why:** Consumers reported that the design system was hard to onboard onto — you had to drill into each Storybook section to discover what was available, and there was no single drop-in for AI agents. The skill is one install away from full coverage:

  ```bash
  curl -fsSL https://raw.githubusercontent.com/devalok-design/shilp-sutra/main/skills/shilp-sutra/install.sh | bash
  ```

  **Layout:**
  - `skills/shilp-sutra/SKILL.md` — entry, navigation, hard constraints (~135 lines)
  - `skills/shilp-sutra/references/` — bundled cheatsheet (`components.md`), full reference (`components-full.md`), six setup playbooks, brand customization, RSC matrix, troubleshoot tree
  - `skills/shilp-sutra/install.sh` — one-liner installer (sparse fetch from GitHub)
  - `skills/shilp-sutra/README.md` — marketplace listing for skills.sh-style directories
  - `skills/shilp-sutra/LICENSE` — MIT

  **Single source of truth:** `scripts/build-skill.mjs` regenerates `skills/shilp-sutra/references/` from `packages/core/llms.txt`, `packages/core/llms-full.txt`, and `packages/core/docs/recipes/*.md`. The pre-publish audit gates on drift (`build-skill.mjs --check`) and on spec compliance (name format, description ≤1024 chars, body ≤500 lines per [agentskills.io](https://agentskills.io/specification)), so the skill cannot ship out of sync.

  **npm tarball:** `packages/core/scripts/copy-skill.mjs` runs in the post-build pipeline and copies the skill tree into `packages/core/skill/`. Declared in `files[]`, so `cp -r node_modules/@devalok/shilp-sutra/skill ~/.claude/skills/shilp-sutra` works after any `pnpm add @devalok/shilp-sutra`.

  **No runtime changes.** Package exports, peer deps, and CSS/component APIs are unchanged.

- [#46](https://github.com/devalok-design/shilp-sutra/pull/46) [`df0589c`](https://github.com/devalok-design/shilp-sutra/commit/df0589c186b0f671d4dd84e60029e97340f1899e) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - feat(tokens, ui): semantic radius roles + `[data-shape]` shape presets

  **Why:** Roundness is a brand axis (sharp = technical, rounded = consumer). Until now consumers could nudge individual `--radius-ds-*` primitives, but the components themselves baked in ad-hoc per-size radii — Button md (10px) was rounder than Button sm (6px), Input lg (10px) was rounder than Button lg (16px) at the same height, SegmentedControl's "pill" wasn't actually pill, Tooltip drifted from the rest of the overlay tier. This release makes radius role-based and consumer-customizable in one shot.

  **What's new:**
  1. **Eight semantic radius role tokens** in `packages/core/src/tokens/semantic.css` — `--radius-control`, `--radius-control-inner`, `--radius-surface`, `--radius-overlay-sm`, `--radius-overlay`, `--radius-overlay-lg`, `--radius-pill`, `--radius-bubble`. Components reference these, never the primitive `--radius-ds-*` scale.
  2. **Three shape presets** via `[data-shape]` attribute — set on `<html>` or any subtree:
     - `sharp` — 2/4/6 px (technical, dev-tool feel — Vercel/Linear/terminal)
     - `slightly-rounded` (the default if no attribute is set) — 6/10/16 px (modern SaaS — shadcn/Stripe)
     - `rounded` — 10/16/24 px (friendly, consumer — iOS/Notion)
  3. **Per-token overrides still work.** Consumers can override any role token globally or scoped:
     ```css
     :root {
       --radius-control: 4px;
     }
     .checkout {
       --radius-control: 8px;
       --radius-surface: 20px;
     }
     ```
  4. **Pre-publish audit gate.** `pre-publish-audit.mjs` now fails publish if any `rounded-ds-*` or bare `rounded-full` leaks back into `src/ui/**/*.tsx`. Use the role tokens. The gate is scoped to `src/ui/` only; `composed/` and `shell/` migration is the next release.

  **Breaking visual changes (no API breaks):** all changes are class-name swaps in the source; component prop APIs are unchanged. But consumers WILL see these on upgrade:

  | Component                | Before                | After                                | Why                                                     |
  | ------------------------ | --------------------- | ------------------------------------ | ------------------------------------------------------- |
  | Button md                | 10px                  | 6px                                  | Killed per-size radius scaling — same role, same radius |
  | Button lg                | 16px                  | 6px                                  | Same as above                                           |
  | Button icon-lg           | 10px                  | 6px                                  | Same as above                                           |
  | Input lg                 | 10px                  | 6px                                  | Now matches Button lg (was inconsistent)                |
  | Tabs trigger (contained) | 10px                  | 6px                                  | Now matches Button (was inconsistent)                   |
  | SegmentedControl item    | 10px                  | 9999px                               | Renamed pill is now actually pill                       |
  | Menubar trigger          | 2px                   | 6px                                  | Now matches DropdownMenu item (was inconsistent)        |
  | Autocomplete listbox     | 6px                   | 10px                                 | Now matches Popover/DropdownMenu (was inconsistent)     |
  | ChatMessage bubble       | rounded-ds-2xl (24px) | rounded-bubble (24px → preset-aware) |
  | Everything else          | unchanged             |

  **If you preferred the chunkier old look:** set `data-shape="rounded"` on your app root to get the v0.38-era feel back for big controls. Or override `--radius-control: 10px` to keep that one value at the old size.

  **Migration:**

  ```diff
  - <html lang="en">
  + <html lang="en" data-shape="slightly-rounded">  <!-- optional, this is the default -->
  ```

  To go sharp:

  ```diff
  - <html lang="en">
  + <html lang="en" data-shape="sharp">
  ```

  **Files touched:** semantic.css (tokens + 3 preset blocks), 100+ source files migrated across `src/ui/`, `src/composed/`, `src/shell/`, `src/ai/`, `src/motion/` (~480 replacements via `scripts/migrate-radius-roles.mjs`), 7 component tests updated to match new class names, `apps/site/` fully migrated and now sets `data-shape="slightly-rounded"` on `<html>`, pre-publish-audit.mjs gate covers the whole package, customize-brand.md recipe rewritten, new Storybook story `Foundations/Shape Presets`.

  **Coverage:** complete adoption across the published package. Token showcase stories (`forced-colors.stories.tsx`, `FoundationsShowcase.tsx`) are intentionally allowlisted — they demonstrate the primitive scale and must continue to render at fixed values.

- [#46](https://github.com/devalok-design/shilp-sutra/pull/46) [`df0589c`](https://github.com/devalok-design/shilp-sutra/commit/df0589c186b0f671d4dd84e60029e97340f1899e) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - feat: public-launch release — Agent Skill + marketing site

  **Agent Skill (`@devalok/shilp-sutra`):** a fully bundled [Agent Skills](https://agentskills.io)-compatible skill ships in the npm tarball at `node_modules/@devalok/shilp-sutra/skill/` and in the repo at `skills/shilp-sutra/`. AI coding agents — Claude Code, Cursor, Codex, Aider, and any other tool that speaks the open standard — can install once and load setup playbooks, component APIs, theming patterns, and troubleshooting on demand:

  ```bash
  # Personal install
  curl -fsSL https://raw.githubusercontent.com/devalok-design/shilp-sutra/main/skills/shilp-sutra/install.sh | bash

  # Or, after installing the package:
  cp -r node_modules/@devalok/shilp-sutra/skill ~/.claude/skills/shilp-sutra
  ```

  The skill is **built from** the package's own documentation (`llms.txt`, `llms-full.txt`, `docs/recipes/`) by `scripts/build-skill.mjs`. Pre-publish audit gates on drift (`build-skill.mjs --check`) and on spec compliance (name format, description ≤1024 chars, body ≤500 lines per [agentskills.io](https://agentskills.io/specification)), so the skill cannot ship out of sync.

  **Marketing + docs site (shilp-sutra.devalok.in):** a Next.js 15 + Tailwind 4 site eats its own dog food — built entirely from shilp-sutra components. Hosted on Railway. Includes:
  - Landing page with framework-aware install snippets and the Agent Skill one-liner front-and-centre
  - `/components` — browseable index of all 119 components, parsed from `docs/components/*.md`, grouped by layer (UI primitives / composed / shell), with search and filter
  - `/docs/[slug]` — rendered recipes from `packages/core/docs/recipes/` (single source of truth — site reads the same files that ship in the tarball)
  - Dark mode, OKLCH brand tokens, framer-motion animations
  - Storybook stays at `devalok-design.github.io/shilp-sutra` for now; will move to a subpath in v2

  **No runtime changes to the package.** Component APIs, peer deps, and CSS unchanged. This release is additive: skill bundle + new docs surface.

  **Site repo layout:**

  ```
  apps/site/                  # Next 15 marketing/docs site (deploys to Railway)
  skills/shilp-sutra/         # Anthropic-format Agent Skill (ships in npm tarball as skill/)
  scripts/build-skill.mjs     # regenerates skill/references/ from source
  packages/core/scripts/copy-skill.mjs  # copies skill into packages/core/skill/ at build
  railway.toml                # Docker build config for the site service
  ```

## 0.38.0

### Minor Changes

- [#41](https://github.com/devalok-design/shilp-sutra/pull/41) [`db68ada`](https://github.com/devalok-design/shilp-sutra/commit/db68ada99bb33ca95c9a3cc050ed918536816b2b) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - **v0.38.0 — Deprecation sweep (8 breaking removals)**

  Removes all APIs deprecated since v0.29.0–v0.37.0. Migrate using the [v0.38 migration guide](https://github.com/devalok-design/shilp-sutra/blob/main/MIGRATION.md#v0380--deprecation-sweep).

  > **Note on bump magnitude:** these are breaking changes shipped as a `minor` bump per the pre-1.0 semver convention codified in [`CONTRIBUTING.md` § Versioning & Breaking Changes](https://github.com/devalok-design/shilp-sutra/blob/main/CONTRIBUTING.md#versioning--breaking-changes). Once we hit 1.0, equivalent removals will require a `major` bump.

  **Breaking changes:**
  - `Alert`: removed `variant="filled"` → use `variant="solid"`
  - `Banner`: removed `action` prop → use `actions`
  - `Input`: removed `startIcon` / `endIcon` props → use `startSection` / `endSection`
  - `Input`: removed `inputVariants` export → use `inputWrapperVariants`
  - `SegmentedControl`: removed `variant="accent"` → use `variant="solid"`
  - `ResponsiveOverlay`: removed component → use `Dialog` or `Sheet` directly
  - `./tailwind` export: removed (was a no-op stub since 0.37.0) → use CSS-first setup
  - `./hooks/use-toast` export: removed → import `toast` from `@devalok/shilp-sutra`

  **Dependency bumps (no consumer API changes):**
  - TipTap `^3.22.3` → `^3.22.5`
  - `@tabler/icons-react` `^3.41.1` → `^3.42.0`

- [#41](https://github.com/devalok-design/shilp-sutra/pull/41) [`db68ada`](https://github.com/devalok-design/shilp-sutra/commit/db68ada99bb33ca95c9a3cc050ed918536816b2b) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - **Doc-driven AI-agent setup for public release**

  Ships a complete recipes catalog + governance baseline so any AI coding agent (Claude Code, Cursor, Copilot, Codex, Aider) can install and configure shilp-sutra in any consumer project just by reading the bundled docs.

  **Added:**
  - **`AGENTS.md`** at the repo root — Next.js convention. Tells agents to read `llms.txt` + `docs/recipes/` before writing code, with managed `<!-- BEGIN/END:shilp-sutra-agent-rules -->` markers so consumers can layer their own notes without conflict.
  - **`packages/core/docs/recipes/`** ships in the npm package (added to `files`). Reachable from a consumer's `node_modules/@devalok/shilp-sutra/docs/recipes/` with no network round-trip:
    - `index.md` — recipe catalog with framework picker
    - `install-next-app-router.md` — full step-by-step for Next.js 13+ App Router
    - `install-next-pages.md` — Next.js Pages Router
    - `install-vite.md` — Vite + React (also covers React Router)
    - `install-astro.md` — Astro with React islands
    - `install-remix.md` — Remix v2 + Vite
    - `install-tanstack-start.md` — TanStack Start
    - `customize-brand.md` — token override cookbook (color, radius, font, spacing, dark-mode pairings, forced-colors, per-route theming)
    - `server-components.md` — full RSC-safety matrix per layer + import patterns
    - `troubleshoot.md` — decision tree for the 8 most common breakages
  - **`SECURITY.md`** — vulnerability disclosure policy with severity-based timelines and provenance verification instructions. Reports route to `shilp-sutra@devalok.in`.
  - **`CODE_OF_CONDUCT.md`** — Contributor Covenant 2.1 adoption.
  - **`.github/CODEOWNERS`** — review routing to `@devalok-design/shilp-sutra` for high-blast-radius paths (release.yml, pre-publish-audit.mjs, tokens, AI docs).
  - **`.github/ISSUE_TEMPLATE/`** — three GitHub form templates (bug-report, feature-request, ai-agent-feedback) plus a `config.yml` with contact links to SECURITY.md, troubleshoot.md, Storybook, and AGENTS.md.
  - **`packages/core` package.json metadata** — `keywords` (24 SEO terms), `author`, `homepage`, `bugs`. Improves npm discovery.
  - **`packages/brand` package.json metadata** — same hygiene fields.
  - **README.md badges** — npm version, monthly downloads, minzip bundle size, license, sigstore provenance, Storybook, AGENTS.md.
  - **CONTRIBUTING.md "Versioning & Breaking Changes" section** — codifies semver discipline (patch / minor / pre-1.0-major handling), the deprecation policy (one-minor-window before removal, runtime warning + JSDoc + CHANGELOG entry), the changeset requirement for any tarball-shipped surface change, and the explicit list of what counts as public API.

  **Changed:**
  - **`packages/core/llms.txt`** — adds a "QUICK SETUP (AI agents — start here)" block immediately after the intro, pointing agents to the framework-specific recipe in `docs/recipes/`. Existing setup playbook content unchanged below.
  - **`README.md`** — adds a "Setup recipes (per framework)" section linking to all six install recipes plus customization and troubleshooting guides. Removes the stale `@devalok/shilp-sutra/tailwind` package-export row (the JS preset was removed in 0.38). Replaces the package description's "Tailwind preset" suffix with "Tailwind 4 CSS-first tokens".

  **Why minor (not patch):**

  The `files` array now ships `docs/recipes/` to consumers. Existing patch-level changesets only ship code or documentation already in `dist/`; this is the first time a top-level docs tree is part of the npm tarball, which is a meaningful surface change for tooling that scans installed packages.

  **Out of scope:**
  - The `shilp-sutra-cli` init/doctor/info package — deferred until doc-driven setup proves insufficient (see project plan: doc-driven first, CLI second).
  - Marketing/docs site, starter-template repos, per-component bundle-size budgets, public a11y conformance page. Tracked separately for later phases.

  **For consumers:**

  No code changes required. Existing apps continue to work. To opt into the AI-agent contract, add a root `AGENTS.md` to your project — see `node_modules/@devalok/shilp-sutra/llms.txt` for the suggested content (or copy this repo's `AGENTS.md` and adapt).

  **For maintainers:**

  The `CODEOWNERS` file routes reviews to the `@devalok-design/shilp-sutra` GitHub team (<https://github.com/orgs/devalok-design/teams/shilp-sutra>). Vulnerability reports go to `shilp-sutra@devalok.in` (set up as an alias to the maintainer inbox).

## 0.37.1

### Patch Changes

- [`b9103ec`](https://github.com/devalok-design/shilp-sutra/commit/b9103ec07f7733060265280517fd52e8c93f3e53) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - **docs:** comprehensive sweep of every component doc — Composability sections, prop accuracy, and a new publish gate that prevents drift.

  Most of the work is in `docs/components/**/*.md` (which ships in the npm bundle via the `files` array) and `llms-full.txt` (the compiled AI-agent reference, also shipped). No component APIs change.

  **What changed for consumers:**
  - **Every one of the 119 component docs now has a `## Composability` section** — covers required providers, context cascade, sibling/companion components, alternatives, router/framework integration. AI agents reading `llms-full.txt` get richer guidance on how pieces fit together, not just props + defaults.
  - **Prop accuracy fixes on 11 components:** Alert (added `size`, documented `solid` variant), Card (added `color` / `size` / `accent` / `accentColor`), Combobox (`size`), NumberInput (`size` + `state`), Select (`variant` + `color`, size expanded to `xs`), Sidebar (SidebarMenuButton's `variant` / `size` / `isActive` / `tooltip` / `asChild`), Slider (`size` + `color`), Tabs (TabsList `size` + `orientation`), Text (full variant list enumerated), Textarea (`xs` size), Toggle (`color`). These props existed in source but weren't documented — consumers had to read the `.tsx` to find them.
  - **Composability deepening** on 26 context-heavy components — Card (size cascade), ButtonGroup (position-aware radius, focus isolation), Form (FormField auto-consumption by Input/Textarea/NumberInput/InputOTP; explicit for Checkbox/Radio/Switch/Slider), Icon (IconProvider cascade), Sidebar (SidebarProvider state model + three-provider setup), DataTable (server vs client mode switching), etc.
  - **InputOTP** — Props section finally lists `maxLength`, `value`, `onChange`, `onComplete`, `pattern`, `state`, `size` (was "standard input-otp props"). Documented the InputOTPSizeContext cascade.

  **New publish gate:** `scripts/audit-component-docs.mjs --check` runs in `pre-publish-audit.mjs`. Fails the publish on any HIGH drift between a component's CVA source and its Props-section axes. Medium flags (TS-only props the script can't see) stay advisory.

- [`b9103ec`](https://github.com/devalok-design/shilp-sutra/commit/b9103ec07f7733060265280517fd52e8c93f3e53) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - **fix(InlineEdit):** forward `aria-label` / `aria-labelledby` to the `role="textbox"` span.

  InlineEdit renders `role="textbox"` on an inner span but previously spread all props to the outer wrapper `<div>` — so any `aria-label` consumers passed never reached the element that actually needed the accessible name. axe flagged it as "ARIA input fields must have an accessible name"; the existing a11y test even had a rule-disable workaround for this.

  **Fix:**
  - Intercept `aria-label` and `aria-labelledby` from props before spreading to the wrapper; apply them to the textbox span.
  - Fall back to `placeholder` as the aria-label when neither is provided — screen readers always get a meaningful name.
  - Skip entirely in `readOnly` mode (no `role="textbox"` to label).

  **Migration:** no breaking changes. Consumers already passing `aria-label` will now see it on the correct element; consumers relying on the previous (broken) behavior had nothing to rely on — the label was silently dropped.

  Discovered during the `describeConformance` adoption audit (2026-04-21).

## 0.37.0

### Minor Changes

- [`bb1b680`](https://github.com/devalok-design/shilp-sutra/commit/bb1b680c6daf90e7a53c2be78a0cdff2d1fad8e1) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Restore every utility-class mapping dropped in the TW3 JS-preset → TW4 @theme migration. This fixes visible regressions in Avatar (collapsed to text), StatusDot, Badge, Alert, SplitButton, Accordion, Collapsible, Progress, Spinner, Stepper, and any component using `w-ds-*` / `h-ds-*` sizing, `bg-neutral-*`, `bg-surface-1..4`, step-6 status colors, `animate-accordion-*` / `animate-collapsible-*` / `animate-popover-*` / `animate-timer-bar` / `animate-shake`, `border-focus`, `opacity-action-*`, `max-w-layout*`, or `bg-gradient-brand*`.

  **Root cause:** the old TW3 preset (514 lines of `theme.extend` mapping) was deleted during the TW4 migration. Its replacement — TW4 `@theme` CSS variables — only emits utilities for tokens in namespaces TW4 knows about (`--color-*`, `--spacing-*`, `--text-*`, etc.). Any preset entry whose mapping didn't fit a TW4 namespace was silently lost; the `var()` still exists in `:root` but no utility class is generated. TW4 silently drops unknown utilities, so typecheck/lint/tests/build/smoke all pass while visual output is broken.

  **What's restored:**
  - `--color-neutral-{1..12}` aliased into @theme (enables `bg-neutral-*`, `border-neutral-*`)
  - `--color-surface-{1,2,3,4}` aliased for CLAUDE.md surface-layering rule (`bg-surface-1..4`)
  - `--color-{error,success,warning,info}-6` added (SplitButton soft, StatusDot)
  - `--amber-bright-6` primitive added (was missing entirely — warning step-6 would resolve to empty)
  - `--color-overlay` + `--color-disabled` promoted from internal :root into @theme (`bg-overlay`, `bg-disabled`, `text-disabled`)
  - `--spacing-ds-{xs,xs-plus,sm,sm-plus,md,lg,xl}` added — named component sizes driving `w-ds-*` / `h-ds-*` / `min-w-ds-*` / `min-h-ds-*` (fixes Avatar, Button, Input collapse)
  - `--spacing-ico-{sm,md,lg,xl}` added — icon sizes
  - Responsive layout spacing `--spacing-{page-x,page-y,section-gap,card-gap,stack-gap}` corrected (media overrides had `-ds-` prefix but @theme had bare)
  - `@utility` blocks for `border-ds-{sm,md,lg}`, `border-focus`, `opacity-action-{hover,selected,disabled,focus,active}`, `max-w-layout`, `max-w-layout-body`, `bg-gradient-brand`, `bg-gradient-brand-dark`
  - 12 custom `--animate-*` keyframes + timings ported from old preset to tokens/animations.css (accordion-down/up, collapsible-down/up, progress-indeterminate, skeleton-shimmer, caret-blink, timer-bar, popover-in/out, processing-ants-ambient/working/urgent/march/svg, shake)
  - `tw-animate-css ^1.4.0` added to `dependencies` and `@import`ed in shilp-sutra.css (provides `animate-in`, `fade-in-*`, `zoom-*`, `slide-*-from-*` for Radix enter/exit animations)
  - Missing `./ui/split-button` subpath export added to package.json

  **Regression gate:** new `scripts/audit-compiled-css.mjs` runs AFTER the consumer smoke and verifies every DS utility-class pattern referenced in `packages/core/src/**` emits a rule in the compiled consumer CSS. The expanded smoke-consumer page now renders every primitive (Avatar, StatusDot, Badge, Alert, Accordion, Collapsible, Progress, Spinner, SplitButton, Stepper, form controls), so the audit exercises the full class surface. Wired into `release.yml` as a publish-blocking step for both Turbopack and Webpack variants. If a future refactor drops another token mapping, this gate fails the publish.

  Full audit log: `docs/audits/2026-04-20-0.37-token-gap.md`.

  **Consumer impact:** no-code upgrade from 0.37.0-next.1 to 0.37.0-next.2. Visual regressions in Avatar, animations, and any other affected component are fixed on upgrade.

- [#33](https://github.com/devalok-design/shilp-sutra/pull/33) [`e1f24dd`](https://github.com/devalok-design/shilp-sutra/commit/e1f24ddd285db13bbe275dc2ebef04a773a2152d) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Tailwind 4 CSS-first migration. Setup-only breaking release — component APIs are unchanged. See [MIGRATION.md](./MIGRATION.md#v0370--tailwind-4-css-first-migration) for the full guide.

  ### BREAKING
  - **JS preset removed.** `tailwind.config.ts` with `presets: [shilpSutra]` no longer works. Tokens ship as TW4 `@theme` CSS via a single import:

    ```css
    @import 'tailwindcss';
    @import '@devalok/shilp-sutra/css';
    ```

    The old `./tailwind` export is a deprecated no-op stub that logs a dev-mode `console.warn`; scheduled for removal in 0.38.

  - **`framer-motion` is now a required peerDependency** (`^12.0.0`). Module-scoped React contexts (`MotionConfig`, `LayoutGroup`, `AnimatePresence`) break silently when two copies resolve — making framer-motion a peer forces the consumer to control the version and pnpm to dedupe. Install: `pnpm add framer-motion`.
  - **`sonner` is now an optional peerDependency** (`^2.0.0`). Install only if you render `<Toaster />`: `pnpm add sonner`.
  - **`tailwindcss` peer tightened to `^4.0.0`** (was `^3.4.0 || ^4.0.0`). 0.37 is TW4-only.
  - **`use-sync-external-store` moved to `dependencies`** (from optional peer). Auto-installed transitively; no consumer action needed.
  - **Source class modernization** — our source migrated; consumers whose own code uses TW3-era patterns should update:
    - `w-[--var]` → `w-(--var)`
    - `theme(spacing.N)` → literal value
    - `bg-gradient-to-*` → `bg-linear-to-*`
    - bare `shadow` → explicit (e.g., `shadow-raised`)
  - **Token namespaces:** spacing is `--spacing-ds-*` (generates `p-ds-03`), typography is `--text-ds-*` / `--leading-ds-*`. Z-layers (`z-popover`, etc.) and named durations (`duration-fast-01`) are generated via `@utility` blocks since TW4 has no `--z-*` / `--duration-*` auto-namespaces.
  - **Dark mode:** `@custom-variant dark (&:where(.dark *));` — identical behavior to TW3's `darkMode: 'class'`.

  ### Added
  - New export `@devalok/shilp-sutra/css` — the single consumer entry for TW4 setup.
  - New token files at `packages/core/src/tokens/`: `shilp-sutra.css`, `utilities.css`, `variants.css`, `base.css`, `animations.css`.
  - Next 15 + Webpack smoke consumer at `tests/smoke-consumer-next15/` — complements the existing Next 16 + Turbopack variant. Both wired into the release workflow.
  - MIGRATION.md at repo root — new v0.37 section with before/after globals, collision examples, dark-mode sanity check, framer-motion single-copy verification, troubleshooting table.
  - 10 council-gated pre-publish audit checks: peer-vs-dep correctness, tailwindcss peer range, `exports` types-first ordering, bare `shadow` detection, MIGRATION.md presence + 0.37 section, README TW3 residue, dist Node-builtin leak, Next 15 smoke fixture presence.
  - Chromatic visual-regression gate in release.yml (runs pre-RC, blocks on undiffed visual changes).
  - Rollback drill procedure in `docs/rollback.md`.

  ### Changed
  - Build externalization: `framer-motion` and `sonner` are now external (were chunked). Eliminates duplicate-copy risk.
  - `engines.node` floor dropped. Phase 0 spike made the `process.getBuiltinModule` bridge unnecessary.
  - `publishConfig.provenance: true` — every 0.37 publish carries an SLSA attestation visible on npmjs.com.
  - `.github/workflows/release.yml` wired to OIDC trusted publishing and gated on `pre-publish-audit.mjs` + `consumer-smoke-test.mjs` + Chromatic.

  ### Removed
  - Repo-root `tailwind.config.ts`.
  - `docs/MIGRATION.md` (moved to repo root).
  - `rolldown-runtime` CJS bridge patch in `inject-use-client.mjs` (Phase 0 eliminated the need).

### Patch Changes

- [`d4dbbee`](https://github.com/devalok-design/shilp-sutra/commit/d4dbbeecfe57ec20d75d0b082265831af3cd9050) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Restore the full animation utility surface that was silently dropped in 0.37.0-next.0.

  **The bug:** when the JS preset was removed during the TW4 migration, two things went missing:
  1. **`tailwindcss-animate` utilities** (`animate-in`, `animate-out`, `fade-in-0`, `zoom-in-75/95`, `slide-in-from-top/bottom/left`, `slide-out-to-*`, etc.) — used by every Radix primitive (Dialog, Popover, Tooltip, HoverCard, Select, DropdownMenu, ContextMenu, AlertDialog, Sheet, Toast, etc.) for enter/exit animations. Without them, overlays snap in/out with no motion. Avatar's fade-in on image load also goes silent.
  2. **Custom DS animations** (`animate-accordion-down`/`-up`, `animate-collapsible-down`/`-up`, `animate-progress-indeterminate`, `animate-skeleton-shimmer`, `animate-caret-blink`, `animate-timer-bar`, `animate-popover-in`/`-out`, `animate-processing-ants-*`) — their `@keyframes` + `@theme --animate-*` entries existed in the old preset but weren't ported to `tokens/animations.css` during the migration.

  **The fix:**
  - Added `tw-animate-css ^1.4.0` to core `dependencies` (TW4-native rewrite of tailwindcss-animate by the same author).
  - `@import "tw-animate-css"` in `tokens/shilp-sutra.css` so consumers get the full `animate-in`/`fade-*`/`slide-*`/`zoom-*` surface automatically.
  - Ported all 11 custom DS keyframes + `@theme --animate-*` entries from the deleted preset to `tokens/animations.css`. Each references the same timing + easing the preset used (`var(--duration-slow-02)`, `var(--ease-productive-standard)`, etc.), so the motion character is identical to 0.36.

  **Verification:** consumer smoke test (Next 16 + Turbopack) now compiles `animate-in`, `animate-skeleton-shimmer`, `animate-progress-indeterminate`, `animate-caret-blink`, `slide-in-from-bottom`, `zoom-in-75`, and peers into the generated CSS. Previously all of these emitted zero rules.

  **Consumer impact:** existing `animate-*` class names work again without any code change. If you're on `0.37.0-next.0` and seeing broken avatars / motion, upgrading to `0.37.0-next.1` is a no-code fix.

## 0.37.0-next.1

### Minor Changes

- [`bb1b680`](https://github.com/devalok-design/shilp-sutra/commit/bb1b680c6daf90e7a53c2be78a0cdff2d1fad8e1) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Restore every utility-class mapping dropped in the TW3 JS-preset → TW4 @theme migration. This fixes visible regressions in Avatar (collapsed to text), StatusDot, Badge, Alert, SplitButton, Accordion, Collapsible, Progress, Spinner, Stepper, and any component using `w-ds-*` / `h-ds-*` sizing, `bg-neutral-*`, `bg-surface-1..4`, step-6 status colors, `animate-accordion-*` / `animate-collapsible-*` / `animate-popover-*` / `animate-timer-bar` / `animate-shake`, `border-focus`, `opacity-action-*`, `max-w-layout*`, or `bg-gradient-brand*`.

  **Root cause:** the old TW3 preset (514 lines of `theme.extend` mapping) was deleted during the TW4 migration. Its replacement — TW4 `@theme` CSS variables — only emits utilities for tokens in namespaces TW4 knows about (`--color-*`, `--spacing-*`, `--text-*`, etc.). Any preset entry whose mapping didn't fit a TW4 namespace was silently lost; the `var()` still exists in `:root` but no utility class is generated. TW4 silently drops unknown utilities, so typecheck/lint/tests/build/smoke all pass while visual output is broken.

  **What's restored:**
  - `--color-neutral-{1..12}` aliased into @theme (enables `bg-neutral-*`, `border-neutral-*`)
  - `--color-surface-{1,2,3,4}` aliased for CLAUDE.md surface-layering rule (`bg-surface-1..4`)
  - `--color-{error,success,warning,info}-6` added (SplitButton soft, StatusDot)
  - `--amber-bright-6` primitive added (was missing entirely — warning step-6 would resolve to empty)
  - `--color-overlay` + `--color-disabled` promoted from internal :root into @theme (`bg-overlay`, `bg-disabled`, `text-disabled`)
  - `--spacing-ds-{xs,xs-plus,sm,sm-plus,md,lg,xl}` added — named component sizes driving `w-ds-*` / `h-ds-*` / `min-w-ds-*` / `min-h-ds-*` (fixes Avatar, Button, Input collapse)
  - `--spacing-ico-{sm,md,lg,xl}` added — icon sizes
  - Responsive layout spacing `--spacing-{page-x,page-y,section-gap,card-gap,stack-gap}` corrected (media overrides had `-ds-` prefix but @theme had bare)
  - `@utility` blocks for `border-ds-{sm,md,lg}`, `border-focus`, `opacity-action-{hover,selected,disabled,focus,active}`, `max-w-layout`, `max-w-layout-body`, `bg-gradient-brand`, `bg-gradient-brand-dark`
  - 12 custom `--animate-*` keyframes + timings ported from old preset to tokens/animations.css (accordion-down/up, collapsible-down/up, progress-indeterminate, skeleton-shimmer, caret-blink, timer-bar, popover-in/out, processing-ants-ambient/working/urgent/march/svg, shake)
  - `tw-animate-css ^1.4.0` added to `dependencies` and `@import`ed in shilp-sutra.css (provides `animate-in`, `fade-in-*`, `zoom-*`, `slide-*-from-*` for Radix enter/exit animations)
  - Missing `./ui/split-button` subpath export added to package.json

  **Regression gate:** new `scripts/audit-compiled-css.mjs` runs AFTER the consumer smoke and verifies every DS utility-class pattern referenced in `packages/core/src/**` emits a rule in the compiled consumer CSS. The expanded smoke-consumer page now renders every primitive (Avatar, StatusDot, Badge, Alert, Accordion, Collapsible, Progress, Spinner, SplitButton, Stepper, form controls), so the audit exercises the full class surface. Wired into `release.yml` as a publish-blocking step for both Turbopack and Webpack variants. If a future refactor drops another token mapping, this gate fails the publish.

  Full audit log: `docs/audits/2026-04-20-0.37-token-gap.md`.

  **Consumer impact:** no-code upgrade from 0.37.0-next.1 to 0.37.0-next.2. Visual regressions in Avatar, animations, and any other affected component are fixed on upgrade.

### Patch Changes

- [`d4dbbee`](https://github.com/devalok-design/shilp-sutra/commit/d4dbbeecfe57ec20d75d0b082265831af3cd9050) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Restore the full animation utility surface that was silently dropped in 0.37.0-next.0.

  **The bug:** when the JS preset was removed during the TW4 migration, two things went missing:
  1. **`tailwindcss-animate` utilities** (`animate-in`, `animate-out`, `fade-in-0`, `zoom-in-75/95`, `slide-in-from-top/bottom/left`, `slide-out-to-*`, etc.) — used by every Radix primitive (Dialog, Popover, Tooltip, HoverCard, Select, DropdownMenu, ContextMenu, AlertDialog, Sheet, Toast, etc.) for enter/exit animations. Without them, overlays snap in/out with no motion. Avatar's fade-in on image load also goes silent.
  2. **Custom DS animations** (`animate-accordion-down`/`-up`, `animate-collapsible-down`/`-up`, `animate-progress-indeterminate`, `animate-skeleton-shimmer`, `animate-caret-blink`, `animate-timer-bar`, `animate-popover-in`/`-out`, `animate-processing-ants-*`) — their `@keyframes` + `@theme --animate-*` entries existed in the old preset but weren't ported to `tokens/animations.css` during the migration.

  **The fix:**
  - Added `tw-animate-css ^1.4.0` to core `dependencies` (TW4-native rewrite of tailwindcss-animate by the same author).
  - `@import "tw-animate-css"` in `tokens/shilp-sutra.css` so consumers get the full `animate-in`/`fade-*`/`slide-*`/`zoom-*` surface automatically.
  - Ported all 11 custom DS keyframes + `@theme --animate-*` entries from the deleted preset to `tokens/animations.css`. Each references the same timing + easing the preset used (`var(--duration-slow-02)`, `var(--ease-productive-standard)`, etc.), so the motion character is identical to 0.36.

  **Verification:** consumer smoke test (Next 16 + Turbopack) now compiles `animate-in`, `animate-skeleton-shimmer`, `animate-progress-indeterminate`, `animate-caret-blink`, `slide-in-from-bottom`, `zoom-in-75`, and peers into the generated CSS. Previously all of these emitted zero rules.

  **Consumer impact:** existing `animate-*` class names work again without any code change. If you're on `0.37.0-next.0` and seeing broken avatars / motion, upgrading to `0.37.0-next.1` is a no-code fix.

## 0.37.0-next.0

### Minor Changes

- [#33](https://github.com/devalok-design/shilp-sutra/pull/33) [`e1f24dd`](https://github.com/devalok-design/shilp-sutra/commit/e1f24ddd285db13bbe275dc2ebef04a773a2152d) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - Tailwind 4 CSS-first migration. Setup-only breaking release — component APIs are unchanged. See [MIGRATION.md](./MIGRATION.md#v0370--tailwind-4-css-first-migration) for the full guide.

  ### BREAKING
  - **JS preset removed.** `tailwind.config.ts` with `presets: [shilpSutra]` no longer works. Tokens ship as TW4 `@theme` CSS via a single import:

    ```css
    @import 'tailwindcss';
    @import '@devalok/shilp-sutra/css';
    ```

    The old `./tailwind` export is a deprecated no-op stub that logs a dev-mode `console.warn`; scheduled for removal in 0.38.

  - **`framer-motion` is now a required peerDependency** (`^12.0.0`). Module-scoped React contexts (`MotionConfig`, `LayoutGroup`, `AnimatePresence`) break silently when two copies resolve — making framer-motion a peer forces the consumer to control the version and pnpm to dedupe. Install: `pnpm add framer-motion`.
  - **`sonner` is now an optional peerDependency** (`^2.0.0`). Install only if you render `<Toaster />`: `pnpm add sonner`.
  - **`tailwindcss` peer tightened to `^4.0.0`** (was `^3.4.0 || ^4.0.0`). 0.37 is TW4-only.
  - **`use-sync-external-store` moved to `dependencies`** (from optional peer). Auto-installed transitively; no consumer action needed.
  - **Source class modernization** — our source migrated; consumers whose own code uses TW3-era patterns should update:
    - `w-[--var]` → `w-(--var)`
    - `theme(spacing.N)` → literal value
    - `bg-gradient-to-*` → `bg-linear-to-*`
    - bare `shadow` → explicit (e.g., `shadow-raised`)
  - **Token namespaces:** spacing is `--spacing-ds-*` (generates `p-ds-03`), typography is `--text-ds-*` / `--leading-ds-*`. Z-layers (`z-popover`, etc.) and named durations (`duration-fast-01`) are generated via `@utility` blocks since TW4 has no `--z-*` / `--duration-*` auto-namespaces.
  - **Dark mode:** `@custom-variant dark (&:where(.dark *));` — identical behavior to TW3's `darkMode: 'class'`.

  ### Added
  - New export `@devalok/shilp-sutra/css` — the single consumer entry for TW4 setup.
  - New token files at `packages/core/src/tokens/`: `shilp-sutra.css`, `utilities.css`, `variants.css`, `base.css`, `animations.css`.
  - Next 15 + Webpack smoke consumer at `tests/smoke-consumer-next15/` — complements the existing Next 16 + Turbopack variant. Both wired into the release workflow.
  - MIGRATION.md at repo root — new v0.37 section with before/after globals, collision examples, dark-mode sanity check, framer-motion single-copy verification, troubleshooting table.
  - 10 council-gated pre-publish audit checks: peer-vs-dep correctness, tailwindcss peer range, `exports` types-first ordering, bare `shadow` detection, MIGRATION.md presence + 0.37 section, README TW3 residue, dist Node-builtin leak, Next 15 smoke fixture presence.
  - Chromatic visual-regression gate in release.yml (runs pre-RC, blocks on undiffed visual changes).
  - Rollback drill procedure in `docs/rollback.md`.

  ### Changed
  - Build externalization: `framer-motion` and `sonner` are now external (were chunked). Eliminates duplicate-copy risk.
  - `engines.node` floor dropped. Phase 0 spike made the `process.getBuiltinModule` bridge unnecessary.
  - `publishConfig.provenance: true` — every 0.37 publish carries an SLSA attestation visible on npmjs.com.
  - `.github/workflows/release.yml` wired to OIDC trusted publishing and gated on `pre-publish-audit.mjs` + `consumer-smoke-test.mjs` + Chromatic.

  ### Removed
  - Repo-root `tailwind.config.ts`.
  - `docs/MIGRATION.md` (moved to repo root).
  - `rolldown-runtime` CJS bridge patch in `inject-use-client.mjs` (Phase 0 eliminated the need).

## 0.36.1

### Patch Changes

- [#31](https://github.com/devalok-design/shilp-sutra/pull/31) [`daad9c4`](https://github.com/devalok-design/shilp-sutra/commit/daad9c4d89afdc9165edb05d3caf9c59116e2207) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - **Fix TW4 codemod regressions (resolves [#30](https://github.com/devalok-design/shilp-sutra/issues/30)).**

  The TW 3→4 migration in 0.34.0 left several class-name artifacts that slipped past our gates. 0.36.1 repairs all of them and adds pre-publish-audit coverage so the same class of bug can't ship again.
  - **RichChatInput + RichTextEditor (`[#30](https://github.com/devalok-design/shilp-sutra/issues/30)`, runtime-breaking):** `[[&_mark]:rounded-sm_mark]:rounded-xs` — a garbled nested arbitrary variant — was emitted as invalid CSS by the codemod and crashed Turbopack on every page load for TW4 consumers. Replaced with the intended `[&_mark]:rounded-xs`.
  - **BarChart, LineChart, Stepper (silent a11y regression):** `focus-visible:outline-none` escaped the rename to `outline-hidden`. In TW4, `outline-none` also strips the outline under `forced-colors: active`, which meant the 0.36.0 forced-colors feature had **no focus indicator** on these components in Windows high-contrast mode. Now all three use `outline-hidden` and focus renders correctly under forced-colors.
  - **SegmentedControl (silent visual shift):** `shadow-sm` in TW4 renders as TW3's bare `shadow` (one step larger). Migrated to `shadow-raised` for semantic consistency.
  - **Stepper:** `flex-shrink-0` → `shrink-0` (TW4 spelling).
  - **Sidebar menu button:** three `:!size-8` / `:!p-ds-03` / `:!p-0` used TW3's leading-`!` important prefix; now use TW4's trailing `class!` form.

  **Process hardening** — the `pre-publish-audit.mjs` script now includes a **Tailwind 4 Migration Hygiene** section:
  - **HARD GATES**: fails publish on doubled-bracket arbitrary variants (`[[&_x]:class_x]:class` — the exact pattern from [#30](https://github.com/devalok-design/shilp-sutra/issues/30)) or any stray `outline-none`.
  - **ADVISORIES**: warns on `rounded-sm` / `shadow-sm` / `blur-sm` / `backdrop-blur-sm` (silently-shifted meaning in TW4), TW3 `flex-shrink-*` / `flex-grow-*`, and TW3 `:!prefix` important syntax.

  `.github/workflows/release.yml` also gains `workflow_dispatch` so future publish re-runs don't require a throwaway commit.

## 0.36.0

### Minor Changes

- [#26](https://github.com/devalok-design/shilp-sutra/pull/26) [`e61fd3c`](https://github.com/devalok-design/shilp-sutra/commit/e61fd3c0118714d5424379eaf7af733731d3fcc6) Thanks [@Mudit-Lal](https://github.com/Mudit-Lal)! - **Forced-colors (Windows high-contrast) support.** Added `@media (forced-colors: active)` block in `semantic.css` that maps every semantic color token to system keywords (Canvas, CanvasText, Highlight, HighlightText, LinkText, GrayText, Mark, ButtonText, VisitedText). Applies to both light and dark themes — forced-colors is orthogonal to theme. Also adds belt-and-suspenders focus-ring outline (Highlight) and forced visible borders on interactive elements so ghost/link buttons remain perceivable. Decorative grain (`[data-grain]`) is hidden, skeleton shimmer freezes. Zero runtime impact when forced-colors is inactive.

  **FormField auto-wires Label + Input ids.** `FormField` now publishes an `inputId` via context. `Label` reads `htmlFor` from it, `Input` reads `id` from it, unless either is explicitly set on the child. Eliminates manual id-juggling and a whole class of Label-input mismatch bugs.

  **Toast error variants announce assertively.** `toast.error()` now renders `role="alert"` + `aria-live="assertive"` + `aria-atomic="true"` so screen readers interrupt speech on errors. Other toast types remain `role="status"` + `aria-live="polite"`. Upload toasts go assertive only when a file fails.

  **Dev-mode warning for missing `<Toaster />`.** `toast()` called without a mounted `Toaster` now logs a one-time console warning pointing to the fix. Production-silent.

  **Button processing ants no longer drift outside the button.** The marching-ant overlay was sizing its SVG + rect against the wrapper via `calc(100% - 2px)`, which could diverge from the button's actual rendered size during width transitions and async-feedback icon swaps — producing a visible gap between the button edge and the ants' outline. Now measured directly from `btnEl.offsetWidth/offsetHeight` with a ResizeObserver keeping it locked.

  **Alert solid-variant body-text legibility.** Fixed two compounding bugs: body text was hardcoded to `text-surface-fg-muted` (grey), overriding the CVA's foreground on solid variants; and solid compound variants all used `text-accent-fg` instead of the matching per-color `-fg` token. Warning in particular was silently broken — white-on-amber fails contrast, dark-text-on-amber is the right pairing. Now uses per-color `text-{info|success|warning|error}-fg` on solid/filled variants, and skips the muted body override there.

  **Per-color `-fg` tokens on non-accent status backgrounds.** Button async success/error states, BottomNavbar notification badge, and TopBar item badge now use `text-error-fg` / `text-success-fg` instead of `text-accent-fg`. No visible change today (all `-fg` tokens resolve to the same near-white), but brand-swap-safe — an override of `--color-accent-fg` won't silently mis-color error badges.

  **vitest testTimeout 15s → 30s.** Sequential-file execution plus accumulated jsdom pressure on tiptap + axe tests at the tail of a full run was grazing the 15s wall. Isolated runs finish under 1s; real regressions still hit the new ceiling.

  **Documentation cleanup.** Fixed six `data-table-*.md` stub files that shipped literal bash template headers to `llms-full.txt` (`# $(echo $f | sed ...)`). Reconstructed `packages/core/CHANGELOG.md` entries for 0.33.x–0.35.0 (was frozen at 0.33.0). Removed fake Button `variant="default"` / `"destructive"` aliases from the llms Props block (removed in 0.32.0). Updated README component counts (60+/14/7 → 78/29/8 + AI tier) and tech stack. Added Badge `truncate` prop to docs.

  **Design preference codified.** `variant="soft"` is now the Devalok default over `variant="outline"` for non-primary Button actions. Captured in CLAUDE.md, llms.txt, and llms-full.txt.

  **Forced-colors verification story.** New `Foundations → Forced Colors → Component Matrix` in Storybook with a solid-bg legibility sub-section showing every status color × every component (Button, Badge, BadgeIndicator, counter pills, checkables) side-by-side.

  **CI: bundle budget excludes sourcemaps.** The 5MB bundle-size gate was measuring `dist` including `.map` files (~5.4MB of sourcemaps alone). Now measures runtime JS + CSS + types only, reporting sourcemaps separately for transparency.

> See the root [CHANGELOG.md](../../CHANGELOG.md) for detailed per-release notes.
> This file is the Changesets-generated summary shipped alongside releases.

## 0.35.0

### Minor Changes

- World-Class Audit wave 1–5: dark-mode contrast fix, responsive clamp() typography, letter spacing, surface-fg-subtle darkening, size/color axes on Combobox/NumberInput/Slider/InputOTP/Toggle, Tabs `orientation="vertical"`, Stepper `onStepClick`, AlertDialog `responsive`, Chart keyboard a11y + `ariaDescription`, typography composite utilities (text-heading-xl/text-body-md/etc.), layout/link/duration tokens, `useFormField` wired into 8 components, Autocomplete portal, NotificationCenter mobile Sheet, 136+ new tests + coverage thresholds.

### Breaking

- `MessageList` prop `isLoadingMore` → `loadingMore`.
- `AppCommandPalette` Karm defaults removed — use `CommandRegistryProvider`.
- `NumberInput` shape: pill → rounded rectangle.
- `Alert.variant="filled"` deprecated → use `"solid"` (alias still works).
- `SegmentedControl.variant="accent"` deprecated → use `"solid"` (alias still works).
- `@floating-ui/dom`, `@tiptap/*`, `prosemirror-state` now bundled (moved to devDeps).

## 0.34.1

### Patch Changes

- Upgrade Vite 7 → 8 (Rolldown bundler) + @vitejs/plugin-react 6 (Oxc). SSR safety patch for Rolldown CJS interop.

## 0.34.0

### Minor Changes

- Tailwind CSS 4, TypeScript 6, ESLint 10, tailwind-merge 3.5, react-zoom-pan-pinch 4 — full toolchain upgrade

## 0.33.2

### Patch Changes

- Upgrade TypeScript 6.0.2, ESLint 10, typescript-eslint 8.58.1, react-zoom-pan-pinch 4 (peer dep)

## 0.33.1

### Patch Changes

- Bump all safe patch/minor dependencies: React 19.2.5, Storybook 10.3.5, Vitest 4.1.4, framer-motion 12.38, @floating-ui/dom 1.7.6, @tabler/icons-react 3.41.1, esbuild 0.28, jsdom 29, and more

## 0.33.0

### Minor Changes

- Custom EmojiNode with spritesheet rendering, SplitButton component, schedule send, ButtonGroup rebuild, RichChatInput v2 enhancements, TipTap v3 upgrade
