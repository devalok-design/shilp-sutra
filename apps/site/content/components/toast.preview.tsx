'use client'

import { Button } from '@devalok/shilp-sutra/ui/button'
import { toast } from '@devalok/shilp-sutra/ui/toast'
import { Toaster } from '@devalok/shilp-sutra/ui/toaster'

export function ToastHero() {
  return (
    <>
      <Toaster />
      <Button onClick={() => toast.success('Changes saved')}>Save changes</Button>
    </>
  )
}

export function ToastVariants() {
  return (
    <div className="grid grid-cols-1 gap-ds-06 sm:grid-cols-2">
      <Block title="status">
        <Button variant="soft" onClick={() => toast('Link copied')}>Plain</Button>
        <Button variant="soft" onClick={() => toast.info('A new version is ready')}>Info</Button>
        <Button variant="soft" onClick={() => toast.warning('Storage is almost full')}>Warning</Button>
        <Button
          variant="soft"
          onClick={() => toast.error('Upload failed', { description: 'The file is larger than 25 MB.' })}
        >
          Error
        </Button>
      </Block>
      <Block title="toast.undo">
        <Button
          variant="soft"
          onClick={() => toast.undo('Task deleted', { onUndo: () => toast.success('Task restored') })}
        >
          Delete task
        </Button>
      </Block>
      <Block title="toast.promise">
        <Button
          variant="soft"
          onClick={() =>
            toast.promise(new Promise((resolve) => setTimeout(resolve, 1500)), {
              loading: 'Sending invite',
              success: 'Invite sent',
              error: 'Invite not sent',
            })
          }
        >
          Send invite
        </Button>
      </Block>
      <Block title="action">
        <Button
          variant="soft"
          onClick={() =>
            toast('Report exported', {
              action: { label: 'Open', onClick: () => toast('Report opened') },
            })
          }
        >
          Export report
        </Button>
      </Block>
    </div>
  )
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-ds-03 p-ds-05 rounded-ds-md border border-surface-border-subtle bg-surface-panel">
      <span className="text-ds-xs font-mono text-surface-fg-subtle">{title}</span>
      <div className="flex flex-wrap items-center gap-ds-03">{children}</div>
    </div>
  )
}
