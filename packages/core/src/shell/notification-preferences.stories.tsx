import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'

import type {
  NotificationPreference,
  NotificationProject,
} from './notification-preferences'
import { NotificationPreferences } from './notification-preferences'

// ── Mock Data ────────────────────────────────────────────────

const mockProjects: NotificationProject[] = [
  { id: 'proj-1', title: 'Client Portal' },
  { id: 'proj-2', title: 'Karm V2' },
  { id: 'proj-3', title: 'Website Redesign' },
  { id: 'proj-4', title: 'Acme Mobile App' },
  { id: 'proj-5', title: 'Internal Tools' },
]

const mockPreferences: NotificationPreference[] = [
  {
    id: 'pref-1',
    userId: 'user-1',
    projectId: null,
    channel: 'IN_APP',
    minTier: 'INFO',
    muted: false,
  },
  {
    id: 'pref-2',
    userId: 'user-1',
    projectId: null,
    channel: 'GOOGLE_CHAT',
    minTier: 'IMPORTANT',
    muted: false,
  },
  {
    id: 'pref-3',
    userId: 'user-1',
    projectId: 'proj-1',
    channel: 'IN_APP',
    minTier: 'INFO',
    muted: false,
  },
  {
    id: 'pref-4',
    userId: 'user-1',
    projectId: 'proj-2',
    channel: 'GOOGLE_CHAT',
    minTier: 'CRITICAL',
    muted: true,
  },
]

// ── Meta ─────────────────────────────────────────────────────

const meta: Meta<typeof NotificationPreferences> = {
  title: 'Shell/NotificationPreferences',
  component: NotificationPreferences,
  tags: ['autodocs', 'stable'],
  parameters: {
    layout: 'centered',
  },
  decorators: [
    (Story) => (
      <div style={{ width: '100%', maxWidth: 640, padding: 16 }}>
        <Story />
      </div>
    ),
  ],
  argTypes: {
    onSave: { action: 'save' },
    onToggleMute: { action: 'toggleMute' },
    onUpdateTier: { action: 'updateTier' },
    onDelete: { action: 'delete' },
  },
}
export default meta
type Story = StoryObj<typeof NotificationPreferences>

// ── Stories ──────────────────────────────────────────────────

export const Default: Story = {
  args: {
    preferences: mockPreferences,
    projects: mockProjects,
  },
}

export const Empty: Story = {
  args: {
    preferences: [],
    projects: mockProjects,
  },
}

export const Loading: Story = {
  args: {
    preferences: [],
    projects: [],
    isLoading: true,
  },
}

export const GlobalOnly: Story = {
  name: 'Global Rules Only',
  args: {
    preferences: mockPreferences.filter((p) => p.projectId === null),
    projects: mockProjects,
  },
}

export const AllMuted: Story = {
  args: {
    preferences: mockPreferences.map((p) => ({ ...p, muted: true })),
    projects: mockProjects,
  },
}

export const SinglePreference: Story = {
  args: {
    preferences: [
      {
        id: 'pref-single',
        userId: 'user-1',
        projectId: null,
        channel: 'IN_APP',
        minTier: 'INFO',
        muted: false,
      },
    ],
    projects: mockProjects,
  },
}

export const ManyPreferences: Story = {
  name: 'Many Rules (Scrollable)',
  args: {
    preferences: [
      ...mockPreferences,
      {
        id: 'pref-5',
        userId: 'user-1',
        projectId: 'proj-3',
        channel: 'IN_APP',
        minTier: 'IMPORTANT',
        muted: false,
      },
      {
        id: 'pref-6',
        userId: 'user-1',
        projectId: 'proj-3',
        channel: 'GOOGLE_CHAT',
        minTier: 'CRITICAL',
        muted: false,
      },
      {
        id: 'pref-7',
        userId: 'user-1',
        projectId: 'proj-4',
        channel: 'IN_APP',
        minTier: 'INFO',
        muted: true,
      },
      {
        id: 'pref-8',
        userId: 'user-1',
        projectId: 'proj-5',
        channel: 'GOOGLE_CHAT',
        minTier: 'IMPORTANT',
        muted: false,
      },
    ],
    projects: mockProjects,
  },
}

export const CriticalOnlySetup: Story = {
  name: 'Critical-Only Configuration',
  args: {
    preferences: [
      {
        id: 'pref-crit-1',
        userId: 'user-1',
        projectId: null,
        channel: 'IN_APP',
        minTier: 'CRITICAL',
        muted: false,
      },
      {
        id: 'pref-crit-2',
        userId: 'user-1',
        projectId: null,
        channel: 'GOOGLE_CHAT',
        minTier: 'CRITICAL',
        muted: false,
      },
    ],
    projects: mockProjects,
  },
}

/** On a phone the controls wrap under the rule name instead of leaving the card. */
export const Narrow: Story = {
  args: {
    preferences: mockPreferences,
    projects: mockProjects,
  },
  decorators: [
    (Story) => (
      <div style={{ width: 294 }}>
        <Story />
      </div>
    ),
  ],
  play: async ({ canvasElement }) => {
    for (const toggle of canvasElement.querySelectorAll('[role="switch"]')) {
      const row = toggle.closest('.py-ds-04') as HTMLElement
      await expect(row.scrollWidth).toBeLessThanOrEqual(row.clientWidth)
      await expect(row.querySelector('p')!.getBoundingClientRect().width).toBeGreaterThan(100)
    }
  },
}

/** A project name without spaces breaks inside its row. */
export const LongProjectNameOnPhone: Story = {
  name: 'Test: a long project name stays inside its row',
  parameters: {
    viewport: {
      defaultViewport: 'phone320',
      options: { phone320: { name: 'Phone 320', styles: { width: '320px', height: '720px' } } },
    },
  },
  args: {
    preferences: [{ ...mockPreferences[2], projectId: 'long' }],
    projects: [{ id: 'long', title: 'Devalok_Brand_Guidelines_Final_v3_approved_by_client_2026' }],
  },
  play: async ({ canvasElement }) => {
    const name = Array.from(canvasElement.querySelectorAll('p')).find((p) => p.textContent?.startsWith('Devalok_Brand'))!
    await expect(name.scrollWidth).toBeLessThanOrEqual(name.clientWidth)
    await expect(name.getBoundingClientRect().right).toBeLessThanOrEqual(document.documentElement.clientWidth)
  },
}
