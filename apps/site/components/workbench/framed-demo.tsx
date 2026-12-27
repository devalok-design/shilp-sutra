'use client'

import { useCallback, useEffect, useState, type ComponentType } from 'react'
import { applyBrand, applyCustomColor, readPersistedBrand, readPersistedCustomColor } from '@/lib/brand-runtime'
import { decodeTry, defaultsOf, type TryField } from '@/lib/try-fields'
import { isFrameMessage, type FrameMessage, type Report } from './frame-messages'
import type { DemoProps } from './workbench'

/** The theme and the brand colour chosen on the site, which the header applies on other pages. */
function followSite() {
  document.documentElement.classList.toggle('dark', window.localStorage.getItem('theme') === 'dark')
  const custom = readPersistedCustomColor()
  if (custom) applyCustomColor(custom, false)
  else applyBrand(readPersistedBrand(), false)
}

/** The example alone: the phone view of a component page, or a tab of its own. */
export function FramedDemo({ fields, Demo }: { fields: TryField[]; Demo: ComponentType<DemoProps> }) {
  const [values, setValues] = useState(() => defaultsOf(fields))

  const post = useCallback((message: FrameMessage) => {
    if (window.parent !== window) window.parent.postMessage(message, window.location.origin)
  }, [])
  const report = useCallback<Report>((event) => post({ source: 'shilp-try', type: 'event', event }), [post])

  useEffect(() => {
    setValues(decodeTry(new URLSearchParams(window.location.search).get('try'), fields))
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== window.parent || !isFrameMessage(e.data)) return
      if (e.data.type === 'values') setValues(e.data.values)
    }
    window.addEventListener('message', onMessage)
    post({ source: 'shilp-try', type: 'ready' })
    return () => window.removeEventListener('message', onMessage)
  }, [fields, post])

  // `storage` fires here when the page around this frame changes the theme or the colour.
  useEffect(() => {
    followSite()
    window.addEventListener('storage', followSite)
    return () => window.removeEventListener('storage', followSite)
  }, [])

  return <Demo values={values} report={report} />
}
