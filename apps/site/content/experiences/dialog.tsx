'use client'

import { useId, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Button } from '@devalok/shilp-sutra/ui/button'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@devalok/shilp-sutra/ui/alert-dialog'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@devalok/shilp-sutra/ui/dialog'
import { FormField, FormHelperText } from '@devalok/shilp-sutra/ui/form'
import { Input } from '@devalok/shilp-sutra/ui/input'
import { Label } from '@devalok/shilp-sutra/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@devalok/shilp-sutra/ui/popover'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@devalok/shilp-sutra/ui/sheet'
import { Switch } from '@devalok/shilp-sutra/ui/switch'
import { toast } from '@devalok/shilp-sutra/ui/toast'
import { Toaster } from '@devalok/shilp-sutra/ui/toaster'
import { FramedDemo } from '@/components/workbench/framed-demo'
import { Workbench, useTry, type DemoProps } from '@/components/workbench/workbench'
import { CopyButton } from '@/components/workbench/copy-button'
import type { TryField, TryValues } from '@/lib/try-fields'
import { Choose, SectionTitle } from './choose'

export const fields: TryField[] = [
  {
    key: 'saving',
    label: 'Saving',
    type: 'choice',
    default: 'works',
    options: [
      { id: 'works', text: 'Works' },
      { id: 'fails', text: 'Fails once' },
    ],
  },
  { key: 'ask', label: 'Asks before changes are lost', type: 'switch', default: true },
  { key: 'long', label: 'Long content', type: 'switch', default: false },
  { key: 'fill', label: 'Fills the screen on a phone', type: 'switch', default: true },
]

type Client = { name: string; email: string; city: string }
const START: Client = { name: 'Asha Textiles', email: 'accounts@asha.example', city: 'Pune' }
const LONG_FIELDS = ['Address', 'State', 'PIN code', 'GSTIN', 'Contact person', 'Phone', 'Payment terms', 'Notes']

export function DialogDemo({ values: v, report }: DemoProps) {
  const [client, setClient] = useState(START)
  const [draft, setDraft] = useState(START)
  const [open, setOpen] = useState(false)
  const [asking, setAsking] = useState(false)
  const [saving, setSaving] = useState(false)
  const [failed, setFailed] = useState(false)
  const [tried, setTried] = useState(false)
  const attempts = useRef(0)
  const how = useRef<string | null>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const form = useRef<HTMLFormElement>(null)
  const formId = useId()

  const dirty = (Object.keys(client) as (keyof Client)[]).some((k) => client[k] !== draft[k])
  const nameError = tried && !draft.name.trim() ? 'Enter the client’s name.' : null
  const emailError = tried && !/^\S+@\S+$/.test(draft.email) ? 'Enter an email address, such as accounts@asha.example.' : null

  const start = () => {
    setDraft(client)
    setTried(false)
    setFailed(false)
    attempts.current = 0
  }

  const onOpenChange = (next: boolean) => {
    const by = how.current ?? 'the close button or Cancel'
    how.current = null
    if (next) {
      start()
      setOpen(true)
      report({ name: 'onOpenChange', detail: 'true' })
      return
    }
    // Leaving in the middle of a save would hide whether it worked.
    if (saving) return
    report({ name: 'onOpenChange', detail: `false, by ${by}` })
    if (dirty && v.ask) setAsking(true)
    else setOpen(false)
  }

  const save = (e: FormEvent) => {
    e.preventDefault()
    setTried(true)
    if (!draft.name.trim() || !/^\S+@\S+$/.test(draft.email)) {
      report({ name: 'onSubmit', detail: 'stopped, a field needs attention' })
      // After the fields have been marked.
      requestAnimationFrame(() => form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus())
      return
    }
    setSaving(true)
    setFailed(false)
    report({ name: 'onSubmit', detail: 'saving' })
    setTimeout(() => {
      setSaving(false)
      attempts.current += 1
      if (v.saving === 'fails' && attempts.current === 1) {
        setFailed(true)
        report({ name: 'save', detail: 'failed, the dialog stays open' })
        return
      }
      const before = client
      setClient(draft)
      setOpen(false)
      report({ name: 'save', detail: 'done, the dialog closes' })
      toast.undo('Client saved', {
        onUndo: () => {
          setClient(before)
          report({ name: 'onUndo', detail: `${before.name} is back` })
        },
      })
    }, 900)
  }

  const field = (key: keyof Client, label: string, error: string | null, type = 'text') => (
    <FormField required={key !== 'city'} state={error ? 'error' : 'helper'}>
      <Label>{label}</Label>
      <Input type={type} value={draft[key]} onChange={(e) => setDraft((d) => ({ ...d, [key]: e.target.value }))} />
      {error && <FormHelperText>{error}</FormHelperText>}
    </FormField>
  )

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-ds-05">
        <div className="min-w-0">
          <p className="text-ds-lg font-semibold text-surface-fg wrap-anywhere">{client.name}</p>
          <p className="text-ds-md text-surface-fg-muted wrap-anywhere">
            {client.email}
            {client.city && `, ${client.city}`}
          </p>
        </div>
        <Dialog open={open} onOpenChange={onOpenChange}>
          <DialogTrigger asChild>
            <Button ref={trigger}>Edit client</Button>
          </DialogTrigger>
          <DialogContent
            responsive={v.fill === true}
            className={v.long ? 'grid-rows-[auto_minmax(0,1fr)_auto] md:max-h-[85dvh]' : 'content-start'}
            onEscapeKeyDown={() => {
              how.current = 'Escape'
            }}
            onInteractOutside={() => {
              how.current = 'a click outside'
            }}
            onCloseAutoFocus={() => {
              requestAnimationFrame(() => {
                if (document.activeElement === trigger.current) report({ name: 'focus', detail: 'is back on Edit client' })
              })
            }}
          >
            <DialogHeader>
              <DialogTitle>Edit client</DialogTitle>
              <DialogDescription>Invoices use this name and email.</DialogDescription>
            </DialogHeader>
            <form
              id={formId}
              ref={form}
              noValidate
              onSubmit={save}
              className={`flex flex-col gap-ds-05 ${v.long ? '-mx-ds-02 overflow-y-auto px-ds-02 py-ds-01' : ''}`}
            >
              {field('name', 'Name', nameError)}
              {field('email', 'Email', emailError, 'email')}
              {field('city', 'City', null)}
              {v.long &&
                LONG_FIELDS.map((label) => (
                  <FormField key={label}>
                    <Label>{label}</Label>
                    <Input />
                  </FormField>
                ))}
              {failed && (
                <p role="alert" className="text-ds-md text-error-11">
                  That did not save. Nothing you typed is lost. Try again.
                </p>
              )}
            </form>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="soft" disabled={saving}>
                  Cancel
                </Button>
              </DialogClose>
              <Button type="submit" form={formId} loading={saving}>
                Save client
              </Button>
            </DialogFooter>

            <AlertDialog open={asking} onOpenChange={setAsking}>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Discard your changes?</AlertDialogTitle>
                  <AlertDialogDescription>What you typed for {client.name} is not saved.</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Keep editing</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => {
                      setOpen(false)
                      report({ name: 'discard', detail: 'the dialog closes' })
                    }}
                  >
                    Discard changes
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </DialogContent>
        </Dialog>
      </div>
      <Toaster />
    </>
  )
}

export function code(v: TryValues): string {
  const content = [
    v.fill === false && 'responsive={false}',
    v.long === true && 'className="grid-rows-[auto_minmax(0,1fr)_auto] md:max-h-[85dvh]"',
  ].filter(Boolean)
  const contentTag = content.length ? `<DialogContent\n      ${content.join('\n      ')}\n    >` : '<DialogContent>'
  return `import { useState } from 'react'
import { Button } from '@devalok/shilp-sutra/ui/button'
import {
  Dialog, DialogClose, DialogContent, DialogDescription,
  DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from '@devalok/shilp-sutra/ui/dialog'
import { toast } from '@devalok/shilp-sutra/ui/toast'

const [open, setOpen] = useState(false)
const [saving, setSaving] = useState(false)
const [error, setError] = useState(null)
${v.ask ? 'const [asking, setAsking] = useState(false)\n' : ''}
function onOpenChange(next) {
  if (saving) return
${v.ask ? '  if (!next && dirty) setAsking(true) // opens an AlertDialog: Discard your changes?\n  else setOpen(next)' : '  setOpen(next)'}
}

async function save(event) {
  event.preventDefault()
  setSaving(true)
  setError(null)
  try {
    await saveClient(draft)
    setOpen(false)
    toast.undo('Client saved', { onUndo: restore })
  } catch {
    setError('That did not save. Nothing you typed is lost. Try again.')
  } finally {
    setSaving(false)
  }
}

<Dialog open={open} onOpenChange={onOpenChange}>
  <DialogTrigger asChild>
    <Button>Edit client</Button>
  </DialogTrigger>
  ${contentTag.replace(/\n {4}/g, '\n  ')}
    <DialogHeader>
      <DialogTitle>Edit client</DialogTitle>
      <DialogDescription>Invoices use this name and email.</DialogDescription>
    </DialogHeader>
    <form id="client" onSubmit={save}${v.long ? ' className="overflow-y-auto"' : ''}>
      {/* your fields */}
      {error && <p role="alert">{error}</p>}
    </form>
    <DialogFooter>
      <DialogClose asChild>
        <Button variant="soft" disabled={saving}>Cancel</Button>
      </DialogClose>
      <Button type="submit" form="client" loading={saving}>Save client</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>`
}

type Way = 'escape' | 'outside'
const WAYS: { key: Way; label: string; prop: string }[] = [
  { key: 'escape', label: 'Escape closes it', prop: 'onEscapeKeyDown' },
  { key: 'outside', label: 'A click outside closes it', prop: 'onInteractOutside' },
]

/** Two of the ways out can be closed off. The close button and your own buttons always work. */
function WaysOut() {
  const [allowed, setAllowed] = useState<Record<Way, boolean>>({ escape: true, outside: true })
  const [last, setLast] = useState<string | null>(null)
  const how = useRef<string | null>(null)
  const id = useId()
  const blocked = WAYS.filter((w) => !allowed[w.key])
  const source = blocked.length
    ? `<DialogContent\n${blocked.map((w) => `  ${w.prop}={(event) => event.preventDefault()}`).join('\n')}\n>`
    : '<DialogContent>'
  const on = (way: Way, name: string) => (e: Event) => {
    if (allowed[way]) how.current = name
    else {
      e.preventDefault()
      setLast(`${name} did nothing. The dialog is still open.`)
    }
  }

  return (
    <div className="grid gap-ds-06 sm:grid-cols-2">
      <div className="flex flex-col items-start gap-ds-04">
        {WAYS.map((w) => (
          <div key={w.key} className="flex min-h-11 w-full items-center justify-between gap-ds-04 sm:min-h-9">
            <label htmlFor={id + w.key} className="text-ds-md text-surface-fg">
              {w.label}
            </label>
            <Switch
              id={id + w.key}
              size="sm"
              checked={allowed[w.key]}
              onCheckedChange={(next) => setAllowed((a) => ({ ...a, [w.key]: next }))}
            />
          </div>
        ))}
        <Dialog
          onOpenChange={(next) => {
            setLast(next ? null : `Closed by ${how.current ?? 'a button inside it'}.`)
            how.current = null
          }}
        >
          <DialogTrigger asChild>
            <Button variant="soft">Open it and get out</Button>
          </DialogTrigger>
          <DialogContent onEscapeKeyDown={on('escape', 'Escape')} onInteractOutside={on('outside', 'A click outside')}>
            <DialogHeader>
              <DialogTitle>How do you get out?</DialogTitle>
              <DialogDescription>Press Escape, click outside, or use a button.</DialogDescription>
            </DialogHeader>
            <p className="min-h-6 text-ds-md text-surface-fg">{last}</p>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="soft">Close dialog</Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        <p role="status" className="min-h-6 text-ds-md text-surface-fg">
          {last}
        </p>
      </div>
      <div className="flex min-w-0 flex-col items-start gap-ds-04">
        <pre tabIndex={0} role="region" aria-label="Code for the ways out" className="w-full overflow-x-auto rounded-control border border-surface-border bg-surface-overlay p-ds-05 font-mono text-ds-sm leading-relaxed text-surface-fg focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-accent-9">
          <code>{source}</code>
        </pre>
        <CopyButton label="Copy code" context="dialog-ways-out" text={() => source} />
        <p className="text-ds-md text-surface-fg-muted">
          Close off a way out only while something would be lost, and keep a button in the dialog that closes it.
        </p>
      </div>
    </div>
  )
}

const opener = (label: string): ReactNode => (
  <Button variant="soft" size="sm" aria-label={`Open ${label}`}>
    Open
  </Button>
)

export function DialogExperience() {
  const { values, set, load } = useTry(fields)
  return (
    <div className="mb-ds-09 flex flex-col gap-ds-09">
      <section aria-labelledby="preview" className="flex flex-col gap-ds-05">
        <SectionTitle id="preview">Try it</SectionTitle>
        <p className="max-w-prose text-body-md text-surface-fg-muted">
          Edit the client and save. Then change something and press Escape.
        </p>
        <Workbench
          slug="dialog"
          title="Dialog"
          fields={fields}
          values={values}
          onChange={set}
          onReset={() => load({})}
          Demo={DialogDemo}
          code={code}
          hears="Open the dialog, and every step your code hears about is listed here."
        />
      </section>

      <section aria-labelledby="ways-out" className="flex flex-col gap-ds-05">
        <SectionTitle id="ways-out">Every way out</SectionTitle>
        <WaysOut />
      </section>

      <section aria-labelledby="which-one" className="flex flex-col gap-ds-04">
        <SectionTitle id="which-one">Which one to use</SectionTitle>
        <Choose
          label="Which kind of layer to use"
          rows={[
            {
              need: 'A short task that must be finished or left',
              use: 'Dialog',
              why: 'The page behind waits. One to five fields.',
              action: (
                <Dialog>
                  <DialogTrigger asChild>{opener('a Dialog')}</DialogTrigger>
                  <DialogContent className="content-start">
                    <DialogHeader>
                      <DialogTitle>Rename project</DialogTitle>
                      <DialogDescription>Everyone in the project sees the new name.</DialogDescription>
                    </DialogHeader>
                    <FormField>
                      <Label>Name</Label>
                      <Input defaultValue="Orbit redesign" />
                    </FormField>
                    <DialogFooter>
                      <DialogClose asChild>
                        <Button>Rename project</Button>
                      </DialogClose>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              ),
            },
            {
              need: 'A yes or no before something that cannot be undone',
              use: 'AlertDialog',
              why: 'A click outside does not close it, so there is always an answer.',
              action: (
                <AlertDialog>
                  <AlertDialogTrigger asChild>{opener('an AlertDialog')}</AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete project?</AlertDialogTitle>
                      <AlertDialogDescription>Its 12 tasks go too. This cannot be undone.</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Keep project</AlertDialogCancel>
                      <AlertDialogAction color="error">Delete project</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              ),
            },
            {
              need: 'Details or filters beside a list',
              use: 'Sheet',
              why: 'Tall and narrow, at the edge of the screen.',
              action: (
                <Sheet>
                  <SheetTrigger asChild>{opener('a Sheet')}</SheetTrigger>
                  <SheetContent>
                    <SheetHeader>
                      <SheetTitle>Orbit redesign</SheetTitle>
                      <SheetDescription>12 tasks, due on 14 February.</SheetDescription>
                    </SheetHeader>
                  </SheetContent>
                </Sheet>
              ),
            },
            {
              need: 'One small choice about the thing next to it',
              use: 'Popover',
              why: 'It hangs on its button, and the page stays usable.',
              action: (
                <Popover>
                  <PopoverTrigger asChild>{opener('a Popover')}</PopoverTrigger>
                  <PopoverContent aria-label="Reminder" align="end">
                    <p className="text-ds-md text-surface-fg">You get a reminder one day before the due date.</p>
                  </PopoverContent>
                </Popover>
              ),
            },
            {
              need: 'More than five fields, or a link people share',
              use: 'A page of its own',
              why: 'It has an address, and Back works.',
              action: null,
            },
          ]}
        />
      </section>
    </div>
  )
}

export function DialogFrame() {
  return <FramedDemo fields={fields} Demo={DialogDemo} />
}
