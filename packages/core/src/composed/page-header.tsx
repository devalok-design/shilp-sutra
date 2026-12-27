// @server-safe
import * as React from 'react'

import {
  Breadcrumb as BreadcrumbNav,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '../ui/breadcrumb'
import { cn } from '../ui/lib/utils'
import { PageHeaderLink } from './lib/page-header-link'

export interface Breadcrumb {
  label: string
  href?: string
}

export interface PageHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string
  subtitle?: string
  /**
   * What is always true about this page, in a sentence or two under the title. It is never cut.
   * Put the part that matters in `<strong>`. No icon and no colour: it is not a warning.
   */
  note?: React.ReactNode
  actions?: React.ReactNode
  breadcrumbs?: Breadcrumb[]
  titleClassName?: string
}

const PageHeader = React.forwardRef<HTMLDivElement, PageHeaderProps>(
  (
    { title, subtitle, note, actions, breadcrumbs, titleClassName, className, ...props },
    ref,
  ) => {
    const resolvedTitle =
      title ?? breadcrumbs?.[breadcrumbs.length - 1]?.label ?? ''

    return (
      <div
        ref={ref}
        className={cn(
          'flex flex-col gap-ds-05 border-b border-surface-border-strong pb-ds-06',
          className,
        )}
        {...props}
      >
        {breadcrumbs && breadcrumbs.length > 0 && (
          <BreadcrumbNav className="text-body-sm">
            <BreadcrumbList>
              {breadcrumbs.map((crumb, index) => {
                const isLast = index === breadcrumbs.length - 1
                return (
                  <React.Fragment key={index}>
                    {index > 0 && <BreadcrumbSeparator />}
                    <BreadcrumbItem>
                      {crumb.href && !isLast ? (
                        <PageHeaderLink href={crumb.href}>{crumb.label}</PageHeaderLink>
                      ) : (
                        <BreadcrumbPage>{crumb.label}</BreadcrumbPage>
                      )}
                    </BreadcrumbItem>
                  </React.Fragment>
                )
              })}
            </BreadcrumbList>
          </BreadcrumbNav>
        )}

        {(resolvedTitle || subtitle || note || actions) && (
          <div className="flex flex-col gap-ds-02b">
            <div className="flex flex-wrap items-start justify-between gap-ds-05">
              <div className="flex min-w-0 flex-col gap-ds-02b">
                {resolvedTitle && (
                  <h1
                    className={cn(
                      'text-heading-md font-semibold break-words text-surface-fg',
                      titleClassName,
                    )}
                  >
                    {resolvedTitle}
                  </h1>
                )}
                {subtitle && (
                  <p className="text-body-md text-surface-fg-subtle line-clamp-2 break-words">
                    {subtitle}
                  </p>
                )}
              </div>

              {actions && (
                <div className="flex flex-wrap items-center gap-ds-03">{actions}</div>
              )}
            </div>
            {note && (
              <p className="max-w-prose text-body-md text-surface-fg-muted wrap-anywhere [&_strong]:font-semibold [&_strong]:text-surface-fg">
                {note}
              </p>
            )}
          </div>
        )}
      </div>
    )
  },
)
PageHeader.displayName = 'PageHeader'

export { PageHeader }
