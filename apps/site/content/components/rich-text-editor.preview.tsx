'use client'

import { useState } from 'react'
import { RichTextEditor, RichTextViewer } from '@devalok/shilp-sutra/composed/rich-text-editor'

const START =
  '<h2>Meeting notes</h2><p>We agreed on <strong>three pages</strong> for the first release.</p><ul><li><p>Home</p></li><li><p>Work</p></li><li><p>Contact</p></li></ul>'

export function RichTextEditorHero() {
  const [html, setHtml] = useState(START)
  return <RichTextEditor role="group" aria-label="Project notes" className="w-full" content={html} onChange={setHtml} />
}

export function RichTextEditorVariants() {
  return (
    <div className="flex flex-col gap-ds-06">
      <Block title="toolbar: a short list">
        <RichTextEditor
          role="group"
          aria-label="Comment"
          content=""
          placeholder="Add a comment"
          toolbar={['bold', 'italic', 'link', 'bulletList']}
          onChange={() => {}}
        />
      </Block>
      <Block title="RichTextViewer"><RichTextViewer content={START} /></Block>
    </div>
  )
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-ds-03 p-ds-05 rounded-ds-md border border-surface-border-subtle bg-surface-panel">
      <span className="text-ds-xs font-mono text-surface-fg-subtle">{title}</span>
      {children}
    </div>
  )
}
