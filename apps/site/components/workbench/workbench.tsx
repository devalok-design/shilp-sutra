'use client'

import { useCallback, useEffect, useId, useRef, useState, type ComponentType, type ReactNode } from 'react'
import { IconExternalLink } from '@tabler/icons-react'
import { Button } from '@devalok/shilp-sutra/ui/button'
import { SegmentedControl } from '@devalok/shilp-sutra/ui/segmented-control'
import { decodeTry, defaultsOf, encodeTry, type TryField, type TryValue, type TryValues } from '@/lib/try-fields'
import { CopyButton } from './copy-button'
import type { Report, TryEvent } from './frame-messages'
import { PhoneFrame } from './phone-frame'
import { Settings } from './settings'

export type DemoProps = { values: TryValues; report: Report }

/** The settings of a live example. They start from `?try=` in the address when a link brought them. */
export function useTry(fields: TryField[]) {
  const [values, setValues] = useState(() => defaultsOf(fields))
  useEffect(() => {
    const text = new URLSearchParams(window.location.search).get('try')
    if (text) setValues(decodeTry(text, fields))
  }, [fields])
  const set = useCallback((key: string, value: TryValue) => setValues((v) => ({ ...v, [key]: value })), [])
  const load = useCallback((next: TryValues) => setValues({ ...defaultsOf(fields), ...next }), [fields])
  return { values, set, load }
}

const MAX_EVENTS = 6

/** What the example told your code, newest first. */
function EventLog({ events, empty }: { events: { id: number; event: TryEvent }[]; empty: string }) {
  return (
    <div role="log" aria-label="What your code hears" className="min-h-24">
      {events.length === 0 ? (
        <p className="text-ds-md text-surface-fg-muted">{empty}</p>
      ) : (
        <ol className="flex flex-col gap-ds-02">
          {events.map(({ id, event }, i) => (
            <li key={id} className={`font-mono text-ds-sm wrap-anywhere ${i === 0 ? 'text-surface-fg' : 'text-surface-fg-muted'}`}>
              <span className="font-semibold">{event.name}</span>
              {event.detail && ` ${event.detail}`}
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}

/**
 * A live example with its settings, the code for exactly those settings, and
 * what the example hands to your code. It can be seen at a phone's width.
 */
export function Workbench({
  slug,
  title,
  fields,
  values,
  onChange,
  onReset,
  Demo,
  code,
  hears,
  wide = false,
  got,
}: {
  slug: string
  title: string
  fields: TryField[]
  values: TryValues
  onChange: (key: string, value: TryValue) => void
  onReset: () => void
  Demo: ComponentType<DemoProps>
  code: (values: TryValues) => string
  /** The line shown before anything has happened. */
  hears: string
  /** The example takes the full width and its settings go below it. */
  wide?: boolean
  /** Explains the newest event, under the list. */
  got?: (events: TryEvent[]) => ReactNode
}) {
  const [view, setView] = useState<'computer' | 'phone'>('computer')
  const [events, setEvents] = useState<{ id: number; event: TryEvent }[]>([])
  const report = useCallback<Report>((event) => {
    setEvents((list) => [{ id: (list[0]?.id ?? 0) + 1, event }, ...list].slice(0, MAX_EVENTS))
  }, [])
  const settingsRef = useRef<HTMLDivElement>(null)
  const codeId = useId()
  const hearsId = useId()

  const changed = encodeTry(values, fields)
  const link = changed ? `?try=${changed}` : ''
  const source = code(values)

  const example = (
    <div className="min-w-0 rounded-control border border-surface-border bg-surface-base p-ds-05 sm:p-ds-06">
      {view === 'phone' ? (
        <PhoneFrame slug={slug} title={title} link={link} values={values} report={report} />
      ) : (
        <Demo values={values} report={report} />
      )}
    </div>
  )
  const settings = <Settings ref={settingsRef} fields={fields} values={values} onChange={onChange} columns={wide} />
  const log = (
    <section aria-labelledby={hearsId} className="flex flex-col gap-ds-03">
      <h3 id={hearsId} className="text-ds-lg font-semibold text-surface-fg">
        What your code hears
      </h3>
      <EventLog events={events} empty={hears} />
      {got?.(events.map((e) => e.event))}
    </section>
  )

  return (
    <div className="flex flex-col gap-ds-05">
      <div className="flex flex-wrap items-center gap-ds-03">
        {/* On a phone the page itself is the phone view. */}
        <SegmentedControl
          size="sm"
          aria-label="Screen"
          className="hidden md:inline-flex"
          options={[
            { id: 'computer', text: 'Computer' },
            { id: 'phone', text: 'Phone' },
          ]}
          value={view}
          onValueChange={(id) => setView(id === 'phone' ? 'phone' : 'computer')}
        />
        <div className="flex flex-wrap items-center gap-ds-03 md:ml-auto">
          {changed && (
            <Button
              variant="soft"
              size="sm"
              onClick={() => {
                onReset()
                // The button goes away, so the focus moves to what it changed.
                settingsRef.current?.focus({ preventScroll: true })
              }}
            >
              Reset
            </Button>
          )}
          <CopyButton
            label="Copy link to this setup"
            context="try-link"
            text={() => `${window.location.origin}/components/${slug}${link}#preview`}
          />
          <Button asChild variant="soft" size="sm">
            <a href={`/frame/${slug}${link}`} target="_blank" rel="noopener" aria-label="Open on its own (new tab)">
              Open on its own
              <IconExternalLink aria-hidden className="size-ico-sm" />
            </a>
          </Button>
        </div>
      </div>

      {wide ? (
        <>
          {example}
          {settings}
          {log}
        </>
      ) : (
        // What the code hears fills the room beside the settings, right under the example.
        <div className="grid gap-ds-06 md:grid-cols-5">
          <div className="flex min-w-0 flex-col gap-ds-06 md:col-span-3">
            {example}
            {log}
          </div>
          <div className="md:col-span-2">{settings}</div>
        </div>
      )}

      <section aria-labelledby={codeId} className="flex flex-col gap-ds-03">
        <div className="flex flex-wrap items-center justify-between gap-ds-03">
          <h3 id={codeId} className="text-ds-lg font-semibold text-surface-fg">
            The code for this setup
          </h3>
          <CopyButton label="Copy code" context="try-code" text={() => source} />
        </div>
        {/* A scroll box needs to be a Tab stop, or the keyboard cannot reach what is outside it. */}
        <pre tabIndex={0} aria-labelledby={codeId} role="region" className="max-h-96 overflow-auto rounded-control border border-surface-border bg-surface-overlay p-ds-05 font-mono text-ds-sm leading-relaxed text-surface-fg focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-accent-9">
          <code>{source}</code>
        </pre>
      </section>
    </div>
  )
}
