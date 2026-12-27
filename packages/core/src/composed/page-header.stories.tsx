import { expect } from 'storybook/test'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { PageHeader } from './page-header'

const meta: Meta<typeof PageHeader> = {
  title: 'Patterns/PageHeader',
  component: PageHeader,
  tags: ['autodocs', 'stable'],
  parameters: {
    layout: 'padded',
  },
  decorators: [
    (Story) => (
      <div style={{ width: '100%', maxWidth: 800 }}>
        <Story />
      </div>
    ),
  ],
}
export default meta
type Story = StoryObj<typeof PageHeader>

export const Default: Story = {
  args: {
    title: 'Projects',
  },
}

export const WithSubtitle: Story = {
  args: {
    title: 'Projects',
    subtitle: 'Manage and track all active projects across the organization.',
  },
}

export const WithBreadcrumbs: Story = {
  args: {
    title: 'Website Redesign',
    subtitle: 'Due March 15, 2026',
    breadcrumbs: [
      { label: 'Home', href: '#' },
      { label: 'Projects', href: '#' },
      { label: 'Website Redesign' },
    ],
  },
}

export const WithActions: Story = {
  args: {
    title: 'Team Members',
    subtitle: '12 active members across 3 departments.',
    actions: (
      <div style={{ display: 'flex', gap: 8 }}>
        <button
          style={{
            padding: '6px 14px',
            borderRadius: 8,
            border: '1px solid var(--color-surface-border-strong)',
            background: 'var(--color-surface-base)',
            color: 'var(--color-surface-fg)',
            fontSize: 13,
            cursor: 'pointer',
          }}
        >
          Export
        </button>
        <button
          style={{
            padding: '6px 14px',
            borderRadius: 8,
            border: 'none',
            background: '#D33163',
            color: '#fff',
            fontSize: 13,
            cursor: 'pointer',
          }}
        >
          Add Member
        </button>
      </div>
    ),
  },
}

export const WithBreadcrumbsAndActions: Story = {
  args: {
    title: 'Sprint Board',
    subtitle: 'Sprint 14 — Feb 24 to Mar 7, 2026',
    breadcrumbs: [
      { label: 'Home', href: '#' },
      { label: 'Projects', href: '#' },
      { label: 'Mobile App', href: '#' },
      { label: 'Sprint Board' },
    ],
    actions: (
      <button
        style={{
          padding: '6px 14px',
          borderRadius: 8,
          border: 'none',
          background: '#D33163',
          color: '#fff',
          fontSize: 13,
          cursor: 'pointer',
        }}
      >
        New Task
      </button>
    ),
  },
}

export const SingleBreadcrumb: Story = {
  args: {
    title: 'Dashboard',
    breadcrumbs: [{ label: 'Dashboard' }],
  },
}

export const LongTitle: Story = {
  args: {
    title:
      'Enterprise Resource Planning System Migration and Integration Project',
    subtitle:
      'Phase 2 of the digital transformation initiative covering all regional offices.',
    breadcrumbs: [
      { label: 'Home', href: '#' },
      { label: 'Enterprise', href: '#' },
      { label: 'ERP Migration' },
    ],
  },
}

/**
 * On a narrow viewport a header with several actions wraps the action cluster
 * onto its own line instead of forcing the page to scroll sideways (#133).
 * Resize the canvas below ~420px to see the buttons drop under the title.
 */
export const ManyActionsNarrow: Story = {
  decorators: [
    (Story) => (
      <div style={{ width: 360 }}>
        <Story />
      </div>
    ),
  ],
  args: {
    title: 'Pay period 15–29 Jan',
    actions: (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {['Axis file', 'NEFT file', 'Record box paid'].map((label) => (
          <button
            key={label}
            style={{
              padding: '6px 14px',
              borderRadius: 8,
              border: '1px solid var(--color-surface-border-strong)',
              background: 'var(--color-surface-base)',
              color: 'var(--color-surface-fg)',
              fontSize: 13,
              cursor: 'pointer',
            }}
          >
            {label}
          </button>
        ))}
      </div>
    ),
  },
}

export const CustomTitleClass: Story = {
  args: {
    title: 'Analytics',
    subtitle: 'Real-time performance metrics and insights.',
    titleClassName: 'text-ds-2xl font-bold',
  },
}

/** A long unbroken title or subtitle breaks inside the header on a phone. */
export const LongWordOnPhone: Story = {
  name: 'Test: a long word stays on a phone screen',
  parameters: {
    viewport: {
      defaultViewport: 'phone320',
      options: { phone320: { name: 'Phone 320', styles: { width: '320px', height: '720px' } } },
    },
  },
  args: {
    title: 'Devalok_Brand_Guidelines_Final_v3_approved_by_client_2026.pdf',
    subtitle: 'https://karm.example.com/projects/brand/deliverables/2026/december/final',
  },
  play: async ({ canvasElement }) => {
    for (const el of canvasElement.querySelectorAll<HTMLElement>('h1, p')) {
      await expect(el.scrollWidth).toBeLessThanOrEqual(el.clientWidth)
      await expect(el.getBoundingClientRect().right).toBeLessThanOrEqual(document.documentElement.clientWidth)
    }
  },
}

/** What is always true about the page. It is not a warning, so it has no icon and no colour. */
export const WithNote: Story = {
  args: {
    title: 'Studio facts',
    note: (
      <>
        <strong>Rows marked personal hold a real person’s details.</strong> Do not clear the mark to make a row
        easier to share. Other tools read this page, so a change here shows up there at once.
      </>
    ),
    actions: <button type="button" className="text-body-md">Add a row</button>,
  },
  play: async ({ canvas }) => {
    const note = canvas.getByText(/Do not clear the mark/)
    await expect(note.scrollHeight).toBeLessThanOrEqual(note.clientHeight + 1)
    const button = canvas.getByRole('button', { name: 'Add a row' })
    await expect(button.getBoundingClientRect().top).toBeLessThan(note.getBoundingClientRect().top)
  },
}
