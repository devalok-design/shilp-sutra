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
  /** Taken back while the box was in use. The words wait here. */
  takenBack?: boolean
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

function Row({ entry, onUndo, onEdit }: { entry: Entry; onUndo: () => void; onEdit?: () => void }) {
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
        {entry.takenBack && (
          <div className="mt-ds-02 flex flex-wrap items-center justify-end gap-ds-03 text-body-sm">
            <p role="status">Not sent. Only you see this.</p>
            {onEdit && <Button size="sm" variant="soft" color="neutral" onClick={onEdit}>Edit</Button>}
          </div>
        )}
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
  const [writing, setWriting] = React.useState(!!start?.draft)
  const wrapper = React.useRef<HTMLDivElement>(null)

  const send = (message: RichChatInputMessage) => {
    onSend?.(message)
    // Ask for the client by name: anything else stays inside the team.
    const team = message.reader !== 'client'
    setEntries((all) => [
      ...all,
      {
        id: Math.max(...all.map((e) => e.id)) + 1,
        ...you,
        at: 'now',
        text: message.plainText,
        team,
        ...(!team && {
          sendsAt: new Date(Date.now() + undoSeconds * 1000),
          draft: {
            html: message.html,
            reader: message.reader,
            readerOutside: message.readerOutside,
            attachments: message.attachments,
          },
        }),
      },
    ])
  }

  // The words go back into the box with the reader they were written for.
  const edit = (entry: Entry) => {
    setEntries((all) => all.filter((e) => e.id !== entry.id))
    setBox((b) => ({ key: b.key + 1, draft: entry.draft }))
    setWriting(true)
    window.setTimeout(() => wrapper.current?.querySelector<HTMLElement>('[role="textbox"]')?.focus(), 50)
  }

  // Undo always stops the message. If something else is being written by now,
  // the words wait in the chat, so the two are never mixed.
  const undo = (entry: Entry) => {
    if (!writing) return edit(entry)
    setEntries((all) => all.map((e) => (e.id === entry.id ? { ...e, sendsAt: undefined, takenBack: true } : e)))
  }

  return (
    <div ref={wrapper} className="flex h-full min-h-0 flex-1 flex-col">
      <MessageList className="min-h-0 flex-1">
        {entries.map((entry) => (
          <Row key={entry.id} entry={entry} onUndo={() => undo(entry)} onEdit={writing ? undefined : () => edit(entry)} />
        ))}
      </MessageList>
      <RichChatInput
        key={box.key}
        aria-label="Message about Label design"
        className="px-ds-04"
        readers={readers}
        draft={box.draft}
        onDraftChange={(draft) => setWriting(draft !== null)}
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

/** The words of the send button have all the room they need, to the last part of a pixel. */
export const TestSendLabelIsWhole: Story = {
  play: async ({ canvas }) => {
    for (const [reader, words] of [['Asha', 'Send to Asha'], ['Team only', 'Post to team']] as const) {
      await userEvent.click(canvas.getByRole('radio', { name: reader }))
      const label = await canvas.findByText(words)
      const text = document.createRange()
      text.selectNodeContents(label)
      // `scrollWidth` is rounded, so it says "fits" while the ellipsis shows.
      await waitFor(() =>
        expect(text.getBoundingClientRect().width).toBeLessThanOrEqual(label.getBoundingClientRect().width + 0.1),
      )
    }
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

export const TestUndoWhileWriting: Story = {
  name: 'Test: Undo stops the message while something else is being written',
  play: async ({ canvas }) => {
    await userEvent.click(await canvas.findByRole('radio', { name: 'Asha' }))
    await userEvent.type(await box(canvas), 'It costs ₹18,500{Enter}')
    await userEvent.type(await box(canvas), 'Our margin is 40%')
    await userEvent.click(await canvas.findByRole('button', { name: 'Undo' }))
    await expect(canvas.queryByRole('button', { name: 'Undo' })).toBeNull()
    await expect(canvas.getByText('Not sent. Only you see this.')).toBeVisible()
    await expect(await box(canvas)).toHaveTextContent('Our margin is 40%')
    await expect(canvas.getByRole('radio', { name: 'Team only' })).toBeChecked()

    await userEvent.type(await box(canvas), '{Enter}')
    await userEvent.click(await canvas.findByRole('button', { name: 'Edit' }))
    await waitFor(async () => expect(await box(canvas)).toHaveTextContent('It costs ₹18,500'))
    await expect(canvas.getByRole('radio', { name: 'Asha' })).toBeChecked()
  },
}

const undoKey = () =>
  userEvent.keyboard(/Mac/.test(navigator.platform) ? '{Meta>}z{/Meta}' : '{Control>}z{/Control}')

export const TestCtrlZAfterSending: Story = {
  name: 'Test: Ctrl+Z does not bring a sent team note back into the box',
  args: { onSend: fn() },
  play: async ({ canvas, args }) => {
    const editor = await box(canvas)
    await userEvent.type(editor, 'Our margin is 40%')
    // Typing and sending within half a second would be one step for undo.
    await new Promise((resolve) => setTimeout(resolve, 700))
    await userEvent.type(editor, '{Enter}')
    await expect(args.onSend).toHaveBeenCalledOnce()
    await userEvent.click(canvas.getByRole('radio', { name: 'Asha' }))
    await userEvent.click(editor)
    await undoKey()
    await expect(editor.textContent).toBe('')
    await userEvent.keyboard('{Enter}')
    await expect(args.onSend).toHaveBeenCalledOnce()

    // Undo still works on the words of the next message.
    await userEvent.type(editor, 'Hello')
    await undoKey()
    await expect(editor.textContent).toBe('')
  },
}

export const TestLongNameOnAPhone: Story = {
  name: 'Test: a long name on the send button stays inside the box',
  render: () => (
    <div className="w-[320px]">
      {[undefined, () => {}].map((onSchedule, i) => (
        <RichChatInput
          key={i}
          aria-label={`Composer ${i + 1}`}
          readers={[{ ...readers[1]!, label: 'Team', sendLabel: 'Post to Lakshmi Venkataraman Iyer and team' }]}
          content="<p>Hello</p>"
          onSubmit={() => {}}
          onSchedule={onSchedule}
          onFileUpload={async (file) => ({ url: '', name: file.name, size: file.size })}
        />
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const [plain, split] = await canvas.findAllByRole('region', { name: /^Composer/ })
    const send = await within(plain!).findByRole('button', { name: /^Post to Lakshmi/ })
    const arrow = await within(split!).findByRole('button', { name: 'More options' })
    await waitFor(() => {
      for (const [button, region] of [[send, plain], [arrow, split]] as const) {
        const right = region!.getBoundingClientRect().right
        expect(button.getBoundingClientRect().right).toBeLessThanOrEqual(right)
        expect(button.getBoundingClientRect().width).toBeGreaterThanOrEqual(20)
      }
    })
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
