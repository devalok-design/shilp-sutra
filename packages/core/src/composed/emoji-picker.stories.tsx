import React, { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import axe from 'axe-core'
import { EmojiPicker, EmojiPickerPopover, type EmojiData } from './emoji-picker'
import { Button } from '../ui/button'

const meta: Meta<typeof EmojiPicker> = {
  title: 'Components/Selectors/EmojiPicker',
  component: EmojiPicker,
  tags: ['autodocs', 'stable'],
  parameters: {
    layout: 'centered',
  },
}
export default meta
type Story = StoryObj<typeof EmojiPicker>

export const Default: Story = {
  args: {
    onSelect: (emoji: EmojiData) => {
      // eslint-disable-next-line no-console
      console.log('Selected emoji:', emoji.native)
    },
  },
}

/**
 * Regression test (runs in real Chromium): grid row/column numbers are 1-based
 * as ARIA requires, the scrolling emoji area is a keyboard Tab stop, and arrow
 * keys keep the highlighted emoji fully inside the scroller.
 */
export const KeyboardAndScreenReader: Story = {
  tags: ['!autodocs'],
  args: { onSelect: () => {} },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await waitFor(() => expect(canvas.getAllByRole('gridcell').length).toBeGreaterThan(20), {
      timeout: 15_000,
    })
    const results = await axe.run(canvasElement, {
      runOnly: ['aria-valid-attr-value', 'scrollable-region-focusable'],
    })
    await expect(results.violations.map((v) => v.id)).toEqual([])

    const viewport = canvas.getByRole('group', { name: 'Emoji' })
    await userEvent.click(canvas.getByPlaceholderText('Search emoji…'))
    await userEvent.tab()
    await expect(viewport).toHaveFocus()
    const box = viewport.getBoundingClientRect()
    // 40 rows down crosses category headers; then all the way back up.
    const keys = [...Array(40).fill('{ArrowDown}'), ...Array(40).fill('{ArrowUp}')]
    for (const key of keys) {
      await userEvent.keyboard(key)
      const active = viewport.querySelector('[data-active]')
      await expect(active).not.toBeNull()
      const r = active!.getBoundingClientRect()
      await expect(r.top).toBeGreaterThanOrEqual(box.top - 1)
      await expect(r.bottom).toBeLessThanOrEqual(box.bottom + 1)
    }
  },
}

function InPopoverDemo() {
  const [selected, setSelected] = useState<string | null>(null)

  return (
    <div className="flex items-center gap-ds-04">
      <EmojiPickerPopover
        onSelect={(emoji) => setSelected(emoji.native)}
      >
        <Button variant="soft">
          {selected ? `${selected} Change emoji` : 'Pick an emoji'}
        </Button>
      </EmojiPickerPopover>
      {selected && (
        <span className="text-ds-sm text-surface-fg-muted">
          Selected: {selected}
        </span>
      )}
    </div>
  )
}

export const InPopover: Story = {
  render: () => <InPopoverDemo />,
}

// Native-only since the frimousse migration — the picker renders each
// platform's own emoji glyphs. The former apple/google/twitter/facebook
// art-style stories were removed with `@emoji-mart/react`.
