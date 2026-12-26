import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'

import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarShortcut,
  MenubarTrigger,
} from './menubar'

const meta: Meta<typeof Menubar> = {
  title: 'Components/Navigation/Menubar',
  component: Menubar,
  tags: ['autodocs', 'stable'],
}
export default meta
type Story = StoryObj<typeof Menubar>

export const Default: Story = {
  render: () => (
    <Menubar>
      <MenubarMenu>
        <MenubarTrigger>File</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>
            New Tab <MenubarShortcut>Ctrl+T</MenubarShortcut>
          </MenubarItem>
          <MenubarItem>
            New Window <MenubarShortcut>Ctrl+N</MenubarShortcut>
          </MenubarItem>
          <MenubarSeparator />
          <MenubarItem>
            Save <MenubarShortcut>Ctrl+S</MenubarShortcut>
          </MenubarItem>
          <MenubarSeparator />
          <MenubarItem>
            Exit <MenubarShortcut>Ctrl+Q</MenubarShortcut>
          </MenubarItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>Edit</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>
            Undo <MenubarShortcut>Ctrl+Z</MenubarShortcut>
          </MenubarItem>
          <MenubarItem>
            Redo <MenubarShortcut>Ctrl+Y</MenubarShortcut>
          </MenubarItem>
          <MenubarSeparator />
          <MenubarItem>
            Cut <MenubarShortcut>Ctrl+X</MenubarShortcut>
          </MenubarItem>
          <MenubarItem>
            Copy <MenubarShortcut>Ctrl+C</MenubarShortcut>
          </MenubarItem>
          <MenubarItem>
            Paste <MenubarShortcut>Ctrl+V</MenubarShortcut>
          </MenubarItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>View</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>
            Zoom In <MenubarShortcut>Ctrl++</MenubarShortcut>
          </MenubarItem>
          <MenubarItem>
            Zoom Out <MenubarShortcut>Ctrl+-</MenubarShortcut>
          </MenubarItem>
          <MenubarSeparator />
          <MenubarItem>
            Full Screen <MenubarShortcut>F11</MenubarShortcut>
          </MenubarItem>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  ),
}

/**
 * WAI-ARIA menubar keyboard pattern: with a menu open, ArrowRight / ArrowLeft
 * close it and open the neighbouring menu, wrapping at the ends. The menu that
 * closes keeps its exit animation; it must not close the menu that replaces it.
 */
export const KeyboardNavigation: Story = {
  render: Default.render,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const doc = canvasElement.ownerDocument
    const openMenus = () => doc.querySelectorAll('[role="menu"][data-state="open"]')
    const expectOpen = async (name: string) => {
      const trigger = canvas.getByRole('menuitem', { name })
      await waitFor(() => {
        expect(trigger).toHaveAttribute('aria-expanded', 'true')
        expect(openMenus()).toHaveLength(1)
        expect(openMenus()[0]).toHaveAttribute('aria-labelledby', trigger.id)
        expect(openMenus()[0].contains(doc.activeElement)).toBe(true)
      })
      // Outlast the closing menu's exit animation: the new menu must stay open.
      await new Promise((resolve) => setTimeout(resolve, 400))
      expect(trigger).toHaveAttribute('aria-expanded', 'true')
      expect(openMenus()).toHaveLength(1)
    }

    canvas.getByRole('menuitem', { name: 'File' }).focus()
    await userEvent.keyboard('{Enter}')
    await expectOpen('File')

    await userEvent.keyboard('{ArrowRight}')
    await expectOpen('Edit')
    await userEvent.keyboard('{ArrowRight}')
    await expectOpen('View')
    await userEvent.keyboard('{ArrowRight}')
    await expectOpen('File')

    await userEvent.keyboard('{ArrowLeft}')
    await expectOpen('View')
    await userEvent.keyboard('{ArrowLeft}')
    await expectOpen('Edit')
  },
}
