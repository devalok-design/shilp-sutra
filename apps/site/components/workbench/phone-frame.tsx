'use client'

import { useCallback, useEffect, useRef } from 'react'
import type { TryValues } from '@/lib/try-fields'
import { isFrameMessage, type FrameMessage, type Report } from './frame-messages'

/**
 * The example in a document of its own that is as narrow as a phone. The
 * components ask the screen for its width, so a narrow box would not do.
 */
export function PhoneFrame({ slug, title, link, values, report }: { slug: string; title: string; link: string; values: TryValues; report: Report }) {
  const frame = useRef<HTMLIFrameElement>(null)
  // The address is read once; later settings travel as messages, so the example keeps its state.
  const src = useRef(`/frame/${slug}${link}`)
  const latest = useRef({ values, report })
  useEffect(() => {
    latest.current = { values, report }
  })

  const send = useCallback((values: TryValues) => {
    const message: FrameMessage = { source: 'shilp-try', type: 'values', values }
    frame.current?.contentWindow?.postMessage(message, window.location.origin)
  }, [])

  useEffect(() => send(values), [send, values])

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== frame.current?.contentWindow || !isFrameMessage(e.data)) return
      if (e.data.type === 'ready') send(latest.current.values)
      if (e.data.type === 'event') latest.current.report(e.data.event)
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [send])

  return (
    <iframe
      ref={frame}
      src={src.current}
      title={`${title} on a phone`}
      className="mx-auto block h-160 w-96 max-w-full rounded-ds-2xl border border-surface-border-strong bg-surface-base"
    />
  )
}
