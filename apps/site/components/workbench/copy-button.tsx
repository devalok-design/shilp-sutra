'use client'

import { useEffect, useRef, useState } from 'react'
import { IconCheck, IconCopy } from '@tabler/icons-react'
import { Button } from '@devalok/shilp-sutra/ui/button'
import { track } from '@/lib/analytics'

/** Copies `text()` and says so, also to a screen reader. */
export function CopyButton({ text, label, context }: { text: () => string; label: string; context: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle')
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text())
      setState('copied')
      track('code_copied', { context })
    } catch {
      setState('failed')
    }
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setState('idle'), 1800)
  }

  return (
    <>
      <Button variant="soft" size="sm" startIcon={state === 'copied' ? IconCheck : IconCopy} onClick={copy}>
        {state === 'copied' ? 'Copied' : label}
      </Button>
      <span role="status" className="sr-only">
        {state === 'copied' && 'Copied'}
        {state === 'failed' && 'Copying did not work'}
      </span>
    </>
  )
}
