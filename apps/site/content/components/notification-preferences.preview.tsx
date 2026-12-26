'use client'

import { useState } from 'react'
import {
  NotificationPreferences,
  type NotificationPreference,
} from '@devalok/shilp-sutra/shell/notification-preferences'

export function NotificationPreferencesHero() {
  const [prefs, setPrefs] = useState<NotificationPreference[]>([
    { id: 'all', projectId: null, channel: 'IN_APP', minTier: 'INFO', muted: false },
    { id: 'web', projectId: 'web', channel: 'GOOGLE_CHAT', minTier: 'IMPORTANT', muted: true },
  ])
  const change = (id: string, next: Partial<NotificationPreference>) =>
    setPrefs((all) => all.map((p) => (p.id === id ? { ...p, ...next } : p)))
  return (
    <div className="w-full overflow-x-auto">
      <NotificationPreferences
        className="min-w-[520px]"
        preferences={prefs}
        projects={[
          { id: 'web', title: 'Website redesign' },
          { id: 'report', title: 'Annual report' },
        ]}
        onSave={(added) => setPrefs((all) => [...all, { ...added, id: String(all.length + 1) }])}
        onToggleMute={(p) => change(p.id, { muted: !p.muted })}
        onUpdateTier={(p, minTier) => change(p.id, { minTier })}
        onDelete={(id) => setPrefs((all) => all.filter((p) => p.id !== id))}
      />
    </div>
  )
}
