# MemberPicker

- Import: @devalok/shilp-sutra/composed/member-picker
- Server-safe: No
- Category: composed

A searchable popover for picking one or more people from a list, opened from any trigger you give it.

## Props
    members: MemberPickerMember[] (REQUIRED) — { id, name, avatar? }
    selectedIds: string[] (REQUIRED)
    onSelect: (memberId: string) => void (REQUIRED)
    multiple: boolean (default: false)
    placeholder: string (default: "Search members...")
    children: ReactNode (trigger element)

## Defaults
    multiple=false, placeholder="Search members..."

## Example
```jsx
<MemberPicker members={teamMembers} selectedIds={assignees} onSelect={toggleAssignee} multiple>
  <Button variant="outline">Assign Members</Button>
</MemberPicker>
```

## Accessibility
- Opening it moves focus to the search field, which is named "Search". Escape closes it and focus goes back to the trigger. On a phone it is a bottom sheet, and focus goes back the same way.
- Up and Down arrows move the highlight and wrap around at the ends. Enter picks the highlighted person. Tab also reaches each person, and Space or Enter picks them.
- The list stays open after each pick, in single mode too.
- Selected people are marked with `aria-selected` and a check icon, not by color alone.
- The panel has no name on wider screens. Pass `aria-label` to MemberPicker to add one. On phones it opens as a bottom sheet titled "Options".

## Do and don't
- **Do** show the current choice on the trigger, such as "Assigned: 2".
- **Do** give an icon-only trigger an `aria-label`, such as "Assign people".
- **Don't** use it for things that are not people. Use MultiSelectPopover.
- **Don't** use it as a labelled field in a form. Use Combobox.

## Composability
- **Trigger + Popover + search list.** Pass any button/element as `children` to act as the trigger. Typical pairing: outline Button that says "Assign" or an IconButton with avatar overflow.
- **Single vs multi:** `multiple={true}` allows multiple selections; `false` (default) replaces the previous selection. `selectedIds` is always an array in both modes — consumer controls semantics.
- **onSelect with a single ID:** Fires once per click with one memberId. Toggle logic in multi mode is consumer responsibility (derive the new array from the click).
- **Avatar display:** Uses ui/Avatar internally — supply `avatar` URL in the member object, fallback to initials from `name`.
- **For general-purpose multi-select** (non-members), use MultiSelectPopover which has the same popover+search pattern without member-specific avatar rendering.

## Gotchas
- `children` is used as the trigger element (e.g., a Button)
- `onSelect` is called with a single `memberId` — toggle logic is up to the consumer
- When `multiple=false`, selecting a new member replaces the previous selection

## Changes
### v0.18.0
- **Fixed** Added `aria-label` to search input

### v0.1.0
- **Added** Initial release
