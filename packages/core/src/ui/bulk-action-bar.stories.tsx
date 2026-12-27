import { expect, waitFor, within } from 'storybook/test'
import React, { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { BulkActionBar } from './bulk-action-bar'
import { IconArchive, IconCopy, IconTag, IconTrash } from '@tabler/icons-react'

const meta: Meta<typeof BulkActionBar> = {
  title: 'Patterns/BulkActionBar',
  component: BulkActionBar,
  tags: ['autodocs', 'stable'],
  parameters: {
    layout: 'fullscreen',
  },
}
export default meta
type Story = StoryObj<typeof BulkActionBar>

function DefaultDemo() {
  const [show, setShow] = useState(true)
  return (
    <div className="h-[300px] flex items-center justify-center">
      <button
        className="text-ds-sm text-accent-11 underline"
        onClick={() => setShow(!show)}
      >
        {show ? 'Hide bar' : 'Show bar'}
      </button>
      <BulkActionBar
        show={show}
        count={5}
        onClearSelection={() => setShow(false)}
        actions={[
          { label: 'Archive', icon: IconArchive, onClick: () => {} },
          { label: 'Duplicate', icon: IconCopy, onClick: () => {} },
          { label: 'Add label', icon: IconTag, onClick: () => {} },
        ]}
      />
    </div>
  )
}

export const Default: Story = {
  render: () => <DefaultDemo />,
}

function WithErrorActionDemo() {
  const [show, setShow] = useState(true)
  return (
    <div className="h-[300px] flex items-center justify-center">
      <button
        className="text-ds-sm text-accent-11 underline"
        onClick={() => setShow(!show)}
      >
        {show ? 'Hide bar' : 'Show bar'}
      </button>
      <BulkActionBar
        show={show}
        count={3}
        onClearSelection={() => setShow(false)}
        actions={[
          { label: 'Archive', icon: IconArchive, onClick: () => {} },
          { label: 'Duplicate', icon: IconCopy, onClick: () => {} },
          { label: 'Delete', icon: IconTrash, onClick: () => {}, color: 'error' },
        ]}
      />
    </div>
  )
}

export const WithErrorAction: Story = {
  render: () => <WithErrorActionDemo />,
}

/** On a phone the bar uses the width it has and wraps; no control leaves the screen. */
export const OnPhone: Story = {
  name: 'Test: every control stays on a phone screen',
  parameters: {
    viewport: {
      defaultViewport: 'phone320',
      options: { phone320: { name: 'Phone 320', styles: { width: '320px', height: '720px' } } },
    },
  },
  render: () => <WithErrorActionDemo />,
  play: async () => {
    const bar = await within(document.body).findByRole('toolbar')
    const width = document.documentElement.clientWidth
    await waitFor(() => {
      const box = bar.getBoundingClientRect()
      expect(box.left).toBeGreaterThanOrEqual(0)
      expect(box.right).toBeLessThanOrEqual(width)
    })
    const box = bar.getBoundingClientRect()
    for (const button of within(bar).getAllByRole('button')) {
      await expect(button.getBoundingClientRect().right).toBeLessThanOrEqual(box.right)
      await expect(button.getBoundingClientRect().left).toBeGreaterThanOrEqual(box.left)
    }
    // Close sits beside the count, not alone on a last row.
    const close = within(bar).getByRole('button', { name: 'Clear selection' })
    await expect(close.getBoundingClientRect().top).toBeLessThan(within(bar).getByRole('button', { name: 'Archive' }).getBoundingClientRect().top)
    // "3 selected" stays on one line.
    await expect(within(bar).getByText('3 selected').getBoundingClientRect().height).toBeLessThanOrEqual(24)
  },
}
