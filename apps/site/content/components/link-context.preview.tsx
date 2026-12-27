'use client'

import { type AnchorHTMLAttributes, forwardRef, useState } from 'react'
import { LinkProvider, useLink } from '@devalok/shilp-sutra/shell/link-context'
import { Text } from '@devalok/shilp-sutra/ui/text'

type RouterLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }

export function LinkContextHero() {
  const [path, setPath] = useState<string | null>(null)
  // Stands in for your router's link, such as next/link.
  const [RouterLink] = useState(() =>
    forwardRef<HTMLAnchorElement, RouterLinkProps>(function RouterLink({ href, children, onClick, ...props }, ref) {
      return (
        <a
          ref={ref}
          href={href}
          {...props}
          onClick={(event) => {
            // Components pass their own handler, for example to close a menu.
            onClick?.(event)
            event.preventDefault()
            setPath(href)
          }}
        >
          {children}
        </a>
      )
    }),
  )
  return (
    <LinkProvider component={RouterLink}>
      <div className="flex flex-col items-start gap-ds-03">
        <ProjectLink />
        <Text variant="body-sm" className="text-surface-fg-muted">
          {path ? `The router link opened ${path.slice(1)}` : 'This link is drawn by the component given to LinkProvider.'}
        </Text>
      </div>
    </LinkProvider>
  )
}

function ProjectLink() {
  const Link = useLink()
  return <Link href="#/projects" className="text-accent-11 underline">Projects</Link>
}
