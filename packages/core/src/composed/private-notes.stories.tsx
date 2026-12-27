import { IconArrowLeft } from '@tabler/icons-react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import * as React from 'react'
import { expect, fn, userEvent, waitFor, within } from 'storybook/test'
import { Avatar, AvatarFallback } from '../ui/avatar'
import { Button } from '../ui/button'
import { Message, MessageList } from '../ui/chat'
import { VisuallyHidden } from '../ui/visually-hidden'
import {
  type ChatReader,
  RichChatInput,
  type RichChatInputDraft,
  type RichChatInputMessage,
} from './rich-chat-input'

const readers: ChatReader[] = [
  {
    value: 'client',
    label: 'Asha',
    hint: 'Asha will read this',
    placeholder: 'Write to Asha',
    sendLabel: 'Send to Asha',
    outside: true,
  },
  {
    value: 'team',
    label: 'Team only',
    hint: 'Asha won’t see it',
    placeholder: 'Write to the team',
    sendLabel: 'Post to team',
  },
]

interface Entry {
  id: number
  name: string
  initials: string
  at: string
  text: string
  team?: boolean
  mine?: boolean
  sendsAt?: Date
  draft?: RichChatInputDraft
}

const asha = { name: 'Asha', initials: 'AM' }
const dev = { name: 'Dev', initials: 'DI', team: true }
const mira = { name: 'Mira', initials: 'MR', team: true }
const you = { name: 'You', initials: 'KS', mine: true }

const history: Entry[] = [
  { id: 1, ...asha, at: '10:02', text: 'Good morning. Could we see the second label before Thursday?' },
  { id: 2, ...dev, at: '10:05', text: 'The printer needs files by Wednesday, so that is tight.' },
  { id: 3, ...mira, at: '10:06', text: 'इनका बजट अभी तय नहीं है। Let’s not promise a third round.' },
  { id: 4, ...you, at: '10:12', text: 'Yes. You will have it on Wednesday evening.' },
  { id: 5, ...asha, at: '10:15', text: 'Perfect. The green felt a little dark on the shelf.' },
  { id: 6, ...mira, at: '10:18', text: 'Asha said the same about the jar. I can lift it two steps.' },
  { id: 7, ...dev, at: '10:19', text: 'Do that. It stays inside the old quote.' },
  { id: 8, ...you, at: '10:24', text: 'We will send a lighter green beside this one.' },
  { id: 9, ...asha, at: '10:31', text: 'धन्यवाद। What would a third size cost?' },
  { id: 10, ...dev, at: '10:33', text: 'Please don’t send a price yet. I’m asking the printer.' },
]

const Face = ({ entry }: { entry: Entry }) => (
  <Avatar size={entry.team ? 'xs' : 'sm'}>
    <AvatarFallback colorSeed={entry.name}>{entry.initials}</AvatarFallback>
  </Avatar>
)

function Row({ entry, onUndo }: { entry: Entry; onUndo: () => void }) {
  if (entry.team) {
    return (
      <Message highlight="internal">
        <Message.Avatar><Face entry={entry} /></Message.Avatar>
        <Message.Content className="gap-ds-01">
          <Message.Author name={entry.name} formattedTimestamp={entry.at} />
          <Message.Body>{entry.text}</Message.Body>
        </Message.Content>
      </Message>
    )
  }
  return (
    <div className="flex items-end gap-ds-03">
      {!entry.mine && <Face entry={entry} />}
      <div className="min-w-0 flex-1">
        <Message variant="bubble" placement={entry.mine ? 'end' : 'start'}>
          <VisuallyHidden>{entry.mine ? 'You to Asha' : 'Asha'}</VisuallyHidden>
          <Message.Body>{entry.text}</Message.Body>
        </Message>
        {entry.sendsAt && (
          <Message.Undo className="mt-ds-02" to="Asha" sendsAt={entry.sendsAt} onUndo={onUndo} />
        )}
      </div>
    </div>
  )
}

interface ChatProps {
  /** How long a message to the client can still be taken back. */
  undoSeconds?: number
  onSend?: (message: RichChatInputMessage) => void
  start?: { draft?: RichChatInputDraft; entries?: Entry[] }
}

function Chat({ undoSeconds = 8, onSend, start }: ChatProps) {
  const [entries, setEntries] = React.useState<Entry[]>(start?.entries ?? history)
  const [box, setBox] = React.useState<{ key: number; draft?: RichChatInputDraft }>({ key: 0, draft: start?.draft })
  const writing = React.useRef(!!start?.draft)
  const wrapper = React.useRef<HTMLDivElement>(null)

  const send = (message: RichChatInputMessage) => {
    onSend?.(message)
    const team = message.reader === 'team'
    setEntries((all) => [
      ...all,
      {
        id: all.length + 1,
        ...you,
        at: 'now',
        text: message.plainText,
        team,
        ...(!team && {
          sendsAt: new Date(Date.now() + undoSeconds * 1000),
          draft: { html: message.html, reader: message.reader, attachments: message.attachments },
        }),
      },
    ])
  }

  // The words go back into the box with the reader they were written for. If
  // something else is being written by now, that is kept and nothing is mixed.
  const undo = (entry: Entry) => {
    if (writing.current) return
    setEntries((all) => all.filter((e) => e !== entry))
    setBox((b) => ({ key: b.key + 1, draft: entry.draft }))
    writing.current = true
    window.setTimeout(() => wrapper.current?.querySelector<HTMLElement>('[role="textbox"]')?.focus(), 50)
  }

  return (
    <div ref={wrapper} className="flex h-full min-h-0 flex-1 flex-col">
      <MessageList className="min-h-0 flex-1">
        {entries.map((entry) => <Row key={entry.id} entry={entry} onUndo={() => undo(entry)} />)}
      </MessageList>
      <RichChatInput
        key={box.key}
        aria-label="Message about Label design"
        className="px-ds-04"
        readers={readers}
        draft={box.draft}
        onDraftChange={(draft) => { writing.current = draft !== null }}
        onSubmit={send}
        onFileUpload={async (file) => ({ url: `https://files.example/${file.name}`, name: file.name, size: file.size })}
      />
    </div>
  )
}

const Header = () => (
  <header className="flex items-center gap-ds-03 border-b border-surface-border px-ds-05 py-ds-04">
    <span className="sm:hidden"><IconArrowLeft size={20} aria-hidden="true" /></span>
    <div>
      <h2 className="text-body-md font-semibold">Label design</h2>
      <p className="text-body-sm text-surface-fg-muted">Kaveri Foods</p>
    </div>
  </header>
)

const meta: Meta<typeof Chat> = {
  title: 'Components/Chat/Private notes',
  component: Chat,
  tags: ['stable'],
  parameters: {
    layout: 'fullscreen',
    options: { phone390: { name: 'Phone 390', styles: { width: '390px', height: '780px' } } },
  },
  decorators: [
    (Story) => (
      <div className="flex h-[780px] w-full max-w-3xl flex-col bg-surface-base text-surface-fg">
        <Header />
        <Story />
      </div>
    ),
  ],
}
export default meta
type Story = StoryObj<typeof Chat>

const box = (canvas: ReturnType<typeof within>) => canvas.findByRole('textbox')
const prompt = (el: HTMLElement) => el.querySelector('p')?.getAttribute('data-placeholder')

/** A chat with a client. Bubbles are what Asha sees; the team's words sit between them without one. */
export const ClientChat: Story = {}

/** The same chat, with a message to Asha waiting for a few seconds. */
export const JustSent: Story = {
  args: {
    undoSeconds: 8,
    start: {
      entries: [
        ...history,
        { id: 11, ...you, at: 'now', text: 'A third size adds ₹18,500 and two days. Shall we go ahead?', sendsAt: new Date(Date.now() + 3_600_000 * 24) },
      ],
    },
  },
  render: (args) => {
    // Fixed at eight seconds from the moment the story opens.
    const [entries] = React.useState(() =>
      args.start!.entries!.map((e) => (e.sendsAt ? { ...e, sendsAt: new Date(Date.now() + 8000) } : e)),
    )
    return <Chat {...args} start={{ entries }} />
  },
}

export const TestReaderIsAlwaysNamed: Story = {
  name: 'Test: the reader is named in the prompt, the hint and the button',
  args: { onSend: fn() },
  play: async ({ canvas, args }) => {
    const editor = await box(canvas)
    const at = async (label: string, name: string, hint: string, send: string) => {
      await expect(canvas.getByRole('radio', { name: label })).toBeChecked()
      await waitFor(() => expect(editor).toHaveAccessibleName(name))
      await expect(editor).toHaveAccessibleDescription(hint)
      await waitFor(() => expect(prompt(editor)).toBe(name))
      await expect(canvas.getByRole('button', { name: send })).toBeVisible()
      await expect(canvas.getAllByRole('status').map((s) => s.textContent)).toContain(hint)
    }
    await at('Team only', 'Write to the team', 'Asha won’t see it', 'Post to team')
    await userEvent.click(canvas.getByRole('radio', { name: 'Asha' }))
    await at('Asha', 'Write to Asha', 'Asha will read this', 'Send to Asha')

    await userEvent.type(editor, 'The files are ready')
    await userEvent.click(canvas.getByRole('button', { name: 'Send to Asha' }))
    await expect(args.onSend).toHaveBeenLastCalledWith(expect.objectContaining({ reader: 'client', plainText: 'The files are ready' }))
    // Back to the team after every message, with the cursor still in the box.
    await at('Team only', 'Write to the team', 'Asha won’t see it', 'Post to team')
    await expect(editor).toHaveFocus()

    await userEvent.type(editor, 'Told her{Enter}')
    await expect(args.onSend).toHaveBeenLastCalledWith(expect.objectContaining({ reader: 'team', plainText: 'Told her' }))
    await expect(canvas.getByText('You to the team')).toBeVisible()
  },
}

export const TestUndo: Story = {
  name: 'Test: Undo puts the words back with their reader',
  play: async ({ canvas }) => {
    await userEvent.click(await canvas.findByRole('radio', { name: 'Asha' }))
    await userEvent.type(await box(canvas), 'It costs ₹18,500{Enter}')
    await userEvent.click(await canvas.findByRole('button', { name: 'Undo' }))
    await waitFor(async () => expect(await box(canvas)).toHaveTextContent('It costs ₹18,500'))
    await expect(canvas.getByRole('radio', { name: 'Asha' })).toBeChecked()
    await expect(canvas.queryByRole('button', { name: 'Undo' })).toBeNull()
    // Ready to go again without touching the box first.
    await expect(await canvas.findByRole('button', { name: 'Send to Asha' })).not.toHaveAttribute('aria-disabled')
  },
}

export const TestFilesFollowTheSwitch: Story = {
  name: 'Test: files go to the reader chosen when the message is sent',
  args: { onSend: fn() },
  play: async ({ canvas, canvasElement, args }) => {
    await box(canvas)
    const input = canvasElement.querySelector<HTMLInputElement>('input[type="file"]')!
    await userEvent.upload(input, new File(['a'], 'label.pdf', { type: 'application/pdf' }))
    await canvas.findByText('label.pdf')
    await userEvent.click(canvas.getByRole('radio', { name: 'Asha' }))
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Send to Asha' })).not.toHaveAttribute('aria-disabled'))
    await userEvent.click(canvas.getByRole('button', { name: 'Send to Asha' }))
    await expect(args.onSend).toHaveBeenCalledWith(
      expect.objectContaining({ reader: 'client', attachments: [expect.objectContaining({ name: 'label.pdf' })] }),
    )
  },
}

function TwoChats() {
  const drafts = React.useRef<Record<string, RichChatInputDraft | null>>({})
  const [chat, setChat] = React.useState('label')
  return (
    <div className="p-ds-05">
      <div className="flex gap-ds-03">
        {['label', 'poster'].map((id) => (
          <Button key={id} size="sm" variant="soft" color="neutral" onClick={() => setChat(id)}>{`Open ${id}`}</Button>
        ))}
      </div>
      <RichChatInput
        key={chat}
        readers={readers}
        draft={drafts.current[chat] ?? undefined}
        onDraftChange={(draft) => { drafts.current[chat] = draft }}
        onSubmit={() => {}}
      />
    </div>
  )
}

export const TestDraftKeepsItsReader: Story = {
  name: 'Test: a draft keeps its reader, a new chat starts with the team',
  render: () => <TwoChats />,
  play: async ({ canvas }) => {
    await box(canvas)
    await userEvent.click(canvas.getByRole('radio', { name: 'Asha' }))
    await userEvent.type(await box(canvas), 'Half a thought')
    await userEvent.click(canvas.getByRole('button', { name: 'Open poster' }))
    await expect(await canvas.findByRole('radio', { name: 'Team only' })).toBeChecked()
    // Asha chosen here but nothing written: nothing to keep.
    await userEvent.click(canvas.getByRole('radio', { name: 'Asha' }))
    await userEvent.click(canvas.getByRole('button', { name: 'Open label' }))
    await waitFor(async () => expect(await box(canvas)).toHaveTextContent('Half a thought'))
    await expect(canvas.getByRole('radio', { name: 'Asha' })).toBeChecked()
    await userEvent.click(canvas.getByRole('button', { name: 'Open poster' }))
    await expect(await canvas.findByRole('radio', { name: 'Team only' })).toBeChecked()
  },
}
