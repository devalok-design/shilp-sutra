'use client'

import * as React from 'react'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

import { cn } from '../../ui/lib/utils'

// Styled with the package's own tokens (the same classes MarkdownViewer uses), so
// lists, headings, code and links do not depend on @tailwindcss/typography.
// MarkdownViewer itself is not reused: it adds heading anchors and pulls in the
// syntax highlighter, neither of which belongs in a chat block.
const MARKDOWN_STYLES = cn(
  // max-w-prose: a chat reply on a wide screen keeps a readable line length.
  'max-w-prose text-body-md break-words [&>*]:mb-ds-03 [&>*:last-child]:mb-0',
  '[&_p]:leading-ds-relaxed [&_strong]:font-semibold',
  '[&_h1]:text-heading-xs [&_h1]:font-semibold [&_h1]:mt-ds-05',
  '[&_h2]:font-semibold [&_h2]:mt-ds-04 [&_h3]:font-semibold [&_h3]:mt-ds-03',
  '[&_:is(h4,h5,h6)]:font-semibold [&_:is(h4,h5,h6)]:mt-ds-03',
  '[&>*:first-child]:mt-0',
  '[&_ul]:list-disc [&_ol]:list-decimal [&_ul]:pl-ds-06 [&_ol]:pl-ds-06 [&_li]:mt-ds-01',
  '[&_li.task-list-item]:list-none',
  '[&_a]:text-accent-11 [&_a]:underline',
  '[&_code]:rounded-control-inner [&_code]:bg-surface-sunken [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-body-sm',
  '[&_pre]:overflow-x-auto [&_pre]:rounded-control [&_pre]:bg-surface-sunken [&_pre]:p-ds-04 [&_pre_code]:p-0',
  '[&_blockquote]:border-l-2 [&_blockquote]:border-surface-border-subtle [&_blockquote]:pl-ds-04 [&_blockquote]:text-surface-fg-muted [&_blockquote]:italic',
  '[&_table]:block [&_table]:overflow-x-auto [&_table]:border-collapse',
  '[&_th]:border [&_th]:border-surface-border-subtle [&_th]:bg-surface-sunken [&_th]:px-ds-03 [&_th]:py-ds-02 [&_th]:text-left [&_th]:text-body-sm [&_th]:font-semibold',
  '[&_td]:border [&_td]:border-surface-border-subtle [&_td]:px-ds-03 [&_td]:py-ds-02 [&_td]:text-body-sm',
  '[&_hr]:border-surface-border-subtle [&_img]:max-w-full [&_img]:rounded-control',
)

/** Markdown inside an AI block. Internal to the block renderers. */
function BlockMarkdown({ content }: { content: string }) {
  return (
    <div className={MARKDOWN_STYLES}>
      <Markdown remarkPlugins={[remarkGfm]}>{content}</Markdown>
    </div>
  )
}

export { BlockMarkdown }
