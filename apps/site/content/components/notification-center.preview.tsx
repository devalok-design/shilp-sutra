'use client'

import { useState } from 'react'
import { NotificationCenter, type Notification } from '@devalok/shilp-sutra/shell/notification-center'

const minutesAgo = (n: number) => new Date(Date.now() - n * 60_000).toISOString()

export function NotificationCenterHero() {
  const [items, setItems] = useState<Notification[]>(() => [
    {
      id: '1',
      title: 'Asha asked for a review',
      body: 'Homepage, second draft',
      tier: 'IMPORTANT',
      isRead: false,
      createdAt: minutesAgo(5),
    },
    {
      id: '2',
      title: 'The export failed',
      body: 'The file is larger than 25 MB.',
      tier: 'CRITICAL',
      isRead: false,
      createdAt: minutesAgo(40),
    },
    { id: '3', title: 'Imran joined the project', tier: 'INFO', isRead: true, createdAt: minutesAgo(180) },
  ])
  return (
    <NotificationCenter
      notifications={items}
      onMarkRead={(id) => setItems((all) => all.map((n) => (n.id === id ? { ...n, isRead: true } : n)))}
      onMarkAllRead={() => setItems((all) => all.map((n) => ({ ...n, isRead: true })))}
      onDismiss={(id) => setItems((all) => all.filter((n) => n.id !== id))}
    />
  )
}
