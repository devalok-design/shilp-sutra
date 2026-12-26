'use client'

import * as React from 'react'

import type { BlockComponentProps } from '../types'
import { BlockMarkdown } from './block-markdown'
import { BlockShell } from './block-shell'

const TextBlock = React.memo(function TextBlock({
  data,
  confidence,
}: BlockComponentProps<{ content: string }>) {
  return (
    <BlockShell confidence={confidence} className="text-surface-fg">
      <BlockMarkdown content={data.content} />
    </BlockShell>
  )
})

TextBlock.displayName = 'TextBlock'

export { TextBlock }
