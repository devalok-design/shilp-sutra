'use client'

/**
 * NotificationPreferences -- Manage notification rules per channel/project.
 *
 * Props-driven: accepts preferences array, projects, and callbacks.
 * No internal fetching -- the consumer is responsible for data loading.
 */
import { IconBell, IconMessage,IconPlus, IconTrash } from '@tabler/icons-react'
import * as React from 'react'
import { useState } from 'react'

import { Button } from '../ui/button'
import { Card, CardContent,CardHeader, CardTitle } from '../ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog'
import { Icon } from '../ui/icon'
import { IconButton } from '../ui/icon-button'
import { cn } from '../ui/lib/utils'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select'
import { Spinner } from '../ui/spinner'
import { Switch } from '../ui/switch'

// -----------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------

export interface NotificationPreference {
  id: string
  userId?: string
  projectId: string | null
  channel: string
  minTier: string
  muted: boolean
}

export interface NotificationProject {
  id: string
  title: string
}

export interface NotificationPreferencesProps
  extends Omit<React.ComponentPropsWithRef<'div'>, 'onSave'> {
  /** Current preference rules */
  preferences?: NotificationPreference[]
  /** Available projects for scoping rules */
  projects?: NotificationProject[]
  /** Whether data is loading */
  isLoading?: boolean
  /** Called to add or update a preference */
  onSave?: (preference: {
    projectId: string | null
    channel: string
    minTier: string
    muted: boolean
  }) => void | Promise<void>
  /** Called to toggle mute on a preference */
  onToggleMute?: (preference: NotificationPreference) => void | Promise<void>
  /** Called to update the tier on a preference */
  onUpdateTier?: (
    preference: NotificationPreference,
    newTier: string,
  ) => void | Promise<void>
  /** Called to delete a preference */
  onDelete?: (preferenceId: string) => void | Promise<void>
  /** Additional className */
  className?: string
}

// -----------------------------------------------------------------------
// Constants
// -----------------------------------------------------------------------

const CHANNEL_LABELS: Record<string, { label: string; icon: React.ReactNode }> = {
  IN_APP: { label: 'In-App', icon: <Icon icon={IconBell} size="sm" /> },
  GOOGLE_CHAT: { label: 'Google Chat', icon: <Icon icon={IconMessage} size="sm" /> },
}

const TIER_LABELS: Record<string, string> = {
  INFO: 'All (Info+)',
  IMPORTANT: 'Important+',
  CRITICAL: 'Critical only',
}

// -----------------------------------------------------------------------
// NotificationPreferences
// -----------------------------------------------------------------------

const NotificationPreferences = React.forwardRef<HTMLDivElement, NotificationPreferencesProps>(
  function NotificationPreferences(
    {
      preferences = [],
      projects = [],
      isLoading = false,
      onSave,
      onToggleMute,
      onUpdateTier,
      onDelete,
      className,
      ...props
    },
    ref,
  ) {
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [newProjectId, setNewProjectId] = useState<string>('global')
  const [newChannel, setNewChannel] = useState<string>('IN_APP')
  const [newMinTier, setNewMinTier] = useState<string>('INFO')
  const [newMuted, setNewMuted] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const handleAdd = async () => {
    if (!onSave) return
    setIsSaving(true)
    try {
      await onSave({
        projectId: newProjectId === 'global' ? null : newProjectId,
        channel: newChannel,
        minTier: newMinTier,
        muted: newMuted,
      })
      setShowAddDialog(false)
      resetForm()
    } catch (error) {
      console.error('[Preferences] Failed to save:', error)
    } finally {
      setIsSaving(false)
    }
  }

  const resetForm = () => {
    setNewProjectId('global')
    setNewChannel('IN_APP')
    setNewMinTier('INFO')
    setNewMuted(false)
  }

  const getProjectName = (projectId: string | null) => {
    if (!projectId) return 'Global (all projects)'
    const project = projects.find((p) => p.id === projectId)
    return project?.title || 'Unknown project'
  }

  return (
    <>
      <Card ref={ref} className={className} {...(props as Omit<typeof props, 'color'>)}>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-ds-03">
          <CardTitle className="text-body-md font-semibold">
            Notification Preferences
          </CardTitle>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setShowAddDialog(true)}
          >
            <Icon icon={IconPlus} size="sm" className="mr-ds-02b" />
            Add Rule
          </Button>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-ds-07">
              <Spinner />
            </div>
          ) : preferences.length === 0 ? (
            <div className="py-ds-07 text-center">
              <p className="text-body-md text-surface-fg-subtle">
                No custom preferences set. All notifications are delivered by
                default.
              </p>
            </div>
          ) : (
            <div className="flex flex-col">
              {preferences.map((pref, i) => {
                const channelInfo =
                  CHANNEL_LABELS[pref.channel] || CHANNEL_LABELS.IN_APP
                return (
                  <div
                    key={pref.id}
                    className={cn(
                      'flex flex-wrap items-center gap-ds-05 py-ds-04',
                      i < preferences.length - 1 &&
                        'border-b border-surface-border-strong',
                    )}
                  >
                    {/* Channel icon */}
                    <div className="flex h-ds-sm w-ds-sm shrink-0 items-center justify-center rounded-surface bg-surface-panel-hover">
                      <span className="[&>svg]:h-ico-sm [&>svg]:w-ico-sm text-surface-fg-muted" aria-hidden="true">{channelInfo.icon}</span>
                    </div>

                    {/* Info */}
                    <div className="min-w-[10rem] flex-1">
                      <p className="text-body-md font-medium text-surface-fg">
                        {channelInfo.label}
                      </p>
                      <p className="text-body-sm break-words text-surface-fg-subtle">
                        {getProjectName(pref.projectId)}
                      </p>
                    </div>

                    {/* Controls move together to their own line on narrow screens */}
                    <div className="ml-auto flex flex-wrap items-center justify-end gap-ds-05">
                      {/* Min tier */}
                      <Select
                        value={pref.minTier}
                        onValueChange={(v) => onUpdateTier?.(pref, v)}
                      >
                        <SelectTrigger
                          aria-label={`Minimum notification tier for ${channelInfo.label} on ${getProjectName(pref.projectId)}`}
                          className="h-ds-xs-plus w-[130px] text-body-sm"
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.entries(TIER_LABELS).map(([key, label]) => (
                            <SelectItem key={key} value={key}>
                              {label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>

                      {/* Toggle and delete never split across lines */}
                      <div className="flex items-center gap-ds-05">
                        {/* Muted toggle */}
                        <div className="flex items-center gap-ds-02b">
                          <span className="text-body-sm text-surface-fg-subtle">
                            {pref.muted ? 'Muted' : 'Active'}
                          </span>
                          <Switch
                            aria-label={`${pref.muted ? 'Unmute' : 'Mute'} ${channelInfo.label} for ${getProjectName(pref.projectId)}`}
                            checked={!pref.muted}
                            onCheckedChange={() => onToggleMute?.(pref)}
                          />
                        </div>

                        {/* Delete */}
                        <IconButton
                          aria-label={`Delete ${channelInfo.label} notification rule`}
                          icon={<Icon icon={IconTrash} />}
                          variant="ghost"
                          color="error"
                          size="sm"
                          onClick={() => onDelete?.(pref.id)}
                          className="shrink-0"
                        />
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add Preference Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add Notification Rule</DialogTitle>
            <DialogDescription>
              Customize how you receive notifications for a specific channel
              and project.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-ds-05 pt-ds-03">
            <div className="flex flex-col gap-ds-02b">
              <label htmlFor="pref-scope" className="text-body-sm font-medium text-surface-fg-muted">
                Scope
              </label>
              <Select value={newProjectId} onValueChange={setNewProjectId}>
                <SelectTrigger id="pref-scope">
                  <SelectValue placeholder="Select scope" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="global">
                    Global (all projects)
                  </SelectItem>
                  {projects.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-ds-02b">
              <label htmlFor="pref-channel" className="text-body-sm font-medium text-surface-fg-muted">
                Channel
              </label>
              <Select value={newChannel} onValueChange={setNewChannel}>
                <SelectTrigger id="pref-channel">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="IN_APP">In-App</SelectItem>
                  <SelectItem value="GOOGLE_CHAT">Google Chat</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-ds-02b">
              <label htmlFor="pref-min-tier" className="text-body-sm font-medium text-surface-fg-muted">
                Minimum Tier
              </label>
              <Select value={newMinTier} onValueChange={setNewMinTier}>
                <SelectTrigger id="pref-min-tier">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(TIER_LABELS).map(([key, label]) => (
                    <SelectItem key={key} value={key}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between">
              <label htmlFor="pref-muted" className="text-body-md text-surface-fg">
                Mute this channel
              </label>
              <Switch id="pref-muted" checked={newMuted} onCheckedChange={setNewMuted} />
            </div>

            <div className="flex justify-end gap-ds-03 pt-ds-03">
              <Button
                variant="ghost"
                onClick={() => {
                  setShowAddDialog(false)
                  resetForm()
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={handleAdd}
                disabled={isSaving}
              >
                {isSaving ? 'Saving...' : 'Save Rule'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
  },
)

NotificationPreferences.displayName = 'NotificationPreferences'

export { NotificationPreferences }
