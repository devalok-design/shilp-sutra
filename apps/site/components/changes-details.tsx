'use client'

import { type ReactNode, useEffect, useRef } from 'react'

/** The id a hash points to. A bare percent sign ("#100%") cannot be decoded, so it stays as written. */
function idFromHash(hash: string) {
  const id = hash.slice(1)
  try {
    return decodeURIComponent(id)
  } catch {
    return id
  }
}

/** "Changes by version", closed until someone opens it or follows a link to it or into it. */
export function ChangesDetails({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null)

  useEffect(() => {
    const reveal = (hash: string) => {
      const details = ref.current
      const target = hash && document.getElementById(idFromHash(hash))
      if (!details || details.open || !target || !details.contains(target)) return
      details.open = true
      target.scrollIntoView()
    }
    const onHash = () => reveal(window.location.hash)
    // A second click on the same link changes no hash.
    const onClick = (e: MouseEvent) => {
      // These open the link somewhere else, so this page stays as it is.
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const link = (e.target as Element).closest('a')
      if (link?.hash && link.pathname === window.location.pathname) reveal(link.hash)
    }
    onHash()
    window.addEventListener('hashchange', onHash)
    document.addEventListener('click', onClick)
    return () => {
      window.removeEventListener('hashchange', onHash)
      document.removeEventListener('click', onClick)
    }
  }, [])

  return (
    <details
      ref={ref}
      id="changes"
      className="scroll-mt-24 mt-ds-09 rounded-control border border-surface-border-subtle px-ds-05 py-ds-04"
    >
      <summary className="cursor-pointer text-ds-md font-semibold text-surface-fg">Changes by version</summary>
      {children}
    </details>
  )
}
