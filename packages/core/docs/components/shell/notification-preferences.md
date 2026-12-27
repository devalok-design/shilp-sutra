# NotificationPreferences

- Import: @devalok/shilp-sutra/shell/notification-preferences
- Server-safe: No
- Category: shell

A settings panel for choosing which notifications arrive, by project and channel, and for muting the rest.

## Props
    preferences?: NotificationPreference[]
    projects?: NotificationProject[]
    isLoading?: boolean
    onSave?: (preference: { projectId, channel, minTier, muted }) => void | Promise<void>
    onToggleMute?: (preference: NotificationPreference) => void | Promise<void>
    onUpdateTier?: (preference: NotificationPreference, newTier: string) => void | Promise<void>
    onDelete?: (preferenceId: string) => void | Promise<void>
    className?: string

NotificationPreference: { id: string, userId?: string, projectId: string | null, channel: string, minTier: string, muted: boolean }
NotificationProject: { id: string, title: string }

## Defaults
    None

## Example
```jsx
<NotificationPreferences
  preferences={prefs}
  projects={projectList}
  onSave={handleSavePref}
  onToggleMute={handleToggleMute}
  onUpdateTier={handleUpdateTier}
  onDelete={handleDeletePref}
/>
```

## Accessibility
- The tier picker and the switch on each row are named by channel and project, such as "Mute In-App for Global (all projects)".
- The switch is on when the channel is active. Its name changes between "Mute" and "Unmute" as it is pressed, and the text beside it reads "Active" or "Muted".
- "Add Rule" opens a dialog with focus on the first field. Escape closes it, but focus does not go back to "Add Rule".
- The delete button is named by channel only, so two rules for the same channel sound the same. Deleting a rule also drops focus to the page.
- If `onSave` fails, the dialog stays open and shows no message. Show the error yourself.

## Do and don't
- **Do** confirm a save, a delete or a failure with a Toast.
- **Do** give it the full width on small screens. The tier picker, switch and delete button move below the channel name there.
- **Don't** delete a rule at once if it is hard to set up again. Ask first with ConfirmDialog.
- **Don't** use it for a single on or off setting. Use Switch with a Label.

## Composability
- **Full-page preferences UI** — typically rendered on a settings page (`/settings/notifications`). Not an overlay; not a dropdown.
- **Per-project preferences** — each preference is tied to a project + channel + tier. Users can mute/unmute and adjust tier (INFO / IMPORTANT / CRITICAL threshold) per project-channel combo.
- **All callback props accept a Promise<void>**, but only `onSave` is waited for: the dialog's button is disabled until it finishes. Handle pending and failed states for the other three yourself.
- **Pairs with NotificationCenter** — NotificationCenter shows notifications in real time (driven by these preferences); NotificationPreferences lets users tune the rules.
- **Data ownership is consumer-side** — you pass `preferences` + `projects`; NotificationPreferences renders. No built-in persistence or sync.

## Gotchas
- Manages per-project notification preferences (channel, tier, mute)
- All callback props support async (Promise<void>) for server-side operations
- Typically rendered on a settings/preferences page

## Changes
### v0.1.0
- **Added** Initial release
