'use client'

import { useEffect, useRef, useState } from 'react'
import { IconCheck, IconCopy, IconMarkdown } from '@tabler/icons-react'
import { Button } from '@devalok/shilp-sutra/ui/button'
import { track } from '@/lib/analytics'

/** Copies the page's markdown, for pasting into an AI tool, or opens it. `href` ends in .md. */
export function PageMarkdownActions({ href }: { href: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle')
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const copy = async () => {
    const text = fetch(href).then((r) => {
      if (!r.ok) throw new Error(`${href} answered ${r.status}`)
      return r.text()
    })
    try {
      // Safari lets a page write to the clipboard only inside the click, so it gets the promise.
      if (typeof ClipboardItem === 'undefined') await navigator.clipboard.writeText(await text)
      else {
        const blob = text.then((t) => new Blob([t], { type: 'text/plain' }))
        // If the clipboard refuses first, nothing waits for the page any more, and a failed fetch would go uncaught.
        blob.catch(() => {})
        await navigator.clipboard.write([new ClipboardItem({ 'text/plain': blob })])
      }
      setState('copied')
      track('page_markdown', { action: 'copy', path: href })
    } catch (error) {
      console.error(error)
      setState('failed')
    }
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setState('idle'), 2600)
  }

  return (
    <div className="flex flex-wrap items-center gap-ds-02">
      <Button
        variant="soft"
        color="neutral"
        size="sm"
        onClick={copy}
        startIcon={state === 'copied' ? <IconCheck size={16} /> : <IconCopy size={16} />}
      >
        {state === 'copied' ? 'Copied' : state === 'failed' ? "Couldn't copy" : 'Copy page'}
      </Button>
      <Button asChild variant="ghost" color="neutral" size="sm">
        <a href={href}>
          <IconMarkdown size={16} aria-hidden />
          View as Markdown
        </a>
      </Button>
      <span role="status" className="sr-only">
        {state === 'copied' ? 'Page copied as Markdown' : state === 'failed' ? "The page couldn't be copied" : ''}
      </span>
    </div>
  )
}
