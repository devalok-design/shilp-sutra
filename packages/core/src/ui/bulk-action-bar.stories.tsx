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
    // Close sits at the end of the first row, not alone on a last one.
    const close = within(bar).getByRole('button', { name: 'Clear selection' })
    await expect(close.getBoundingClientRect().top).toBeLessThan(within(bar).getByRole('button', { name: 'Archive' }).getBoundingClientRect().top)
    // "3 selected" stays on one line.
    await expect(within(bar).getByText('3 selected').getBoundingClientRect().height).toBeLessThanOrEqual(24)
  },
}

/** What fits stays on one row, and in a narrow panel nothing leaves the panel. */
export const FewActionsAndNarrowPanel: Story = {
  name: 'Test: two actions keep one row, a narrow panel holds the bar',
  parameters: {
    viewport: {
      defaultViewport: 'phone390',
      options: { phone390: { name: 'Phone 390', styles: { width: '390px', height: '720px' } } },
    },
  },
  render: () => (
    <div data-testid="panel" style={{ width: 300 }}>
      <BulkActionBar
        show
        placement="inline"
        aria-label="Panel"
        count={12}
        onClearSelection={() => {}}
        actions={['Assign', 'Move to stage', 'Archive', 'Delete'].map((label) => ({ label, onClick: () => {} }))}
      />
      <BulkActionBar
        show
        aria-label="Two actions"
        count={12}
        onClearSelection={() => {}}
        actions={[{ label: 'Archive', onClick: () => {} }, { label: 'Delete', color: 'error', onClick: () => {} }]}
      />
    </div>
  ),
  play: async () => {
    const body = within(document.body)
    const two = await body.findByRole('toolbar', { name: 'Two actions' })
    await waitFor(() => expect(two.offsetHeight).toBeLessThanOrEqual(50))

    const bar = body.getByRole('toolbar', { name: 'Panel' })
    const box = body.getByTestId('panel').getBoundingClientRect()
    for (const button of within(bar).getAllByRole('button')) {
      await expect(button.getBoundingClientRect().right).toBeLessThanOrEqual(box.right)
    }
    const close = within(bar).getByRole('button', { name: 'Clear selection' })
    const middle = (element: Element) => element.getBoundingClientRect().top + element.getBoundingClientRect().height / 2
    await expect(Math.abs(middle(close) - middle(within(bar).getByText('12 selected')))).toBeLessThanOrEqual(1)
  },
}
