'use client'

import * as React from 'react'

import { Alert } from '../../ui/alert'
import type { BlockComponentProps, ErrorBlockData } from '../types'
import { BlockMarkdown } from './block-markdown'
import { BlockShell } from './block-shell'

const ErrorBlock = React.memo(function ErrorBlock({
  data,
  confidence,
}: BlockComponentProps<ErrorBlockData>) {
  return (
    <BlockShell confidence={confidence}>
      <Alert color="error" variant="subtle" title={data.title}>
        <BlockMarkdown content={data.message} />
      </Alert>
      {data.suggestion && (
        <p className="mt-2 text-body-sm text-surface-fg-muted">
          {data.suggestion}
        </p>
      )}
    </BlockShell>
  )
})

ErrorBlock.displayName = 'ErrorBlock'

export { ErrorBlock }
