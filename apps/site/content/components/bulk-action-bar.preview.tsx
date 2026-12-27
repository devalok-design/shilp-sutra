'use client'

import { useState } from 'react'
import { IconArchive, IconTrash } from '@tabler/icons-react'
import { BulkActionBar } from '@devalok/shilp-sutra/ui/bulk-action-bar'
import { Checkbox } from '@devalok/shilp-sutra/ui/checkbox'

const FILES = ['Cover.pdf', 'Contents.pdf', 'Chapter 1.pdf']

export function BulkActionBarHero() {
  const [files, setFiles] = useState(FILES)
  const [selected, setSelected] = useState<string[]>(['Cover.pdf'])
  const removeSelected = () => {
    const left = files.filter((f) => !selected.includes(f))
    setFiles(left.length ? left : FILES)
    setSelected([])
  }
  return (
    <div className="flex w-full max-w-lg flex-col gap-ds-04">
      {files.map((file) => (
        <label key={file} className="flex items-center gap-ds-03 text-ds-md text-surface-fg">
          <Checkbox
            checked={selected.includes(file)}
            onCheckedChange={(on) =>
              setSelected((now) => (on ? [...now, file] : now.filter((f) => f !== file)))
            }
          />
          {file}
        </label>
      ))}
      <BulkActionBar
        placement="inline"
        show={selected.length > 0}
        count={selected.length}
        onClearSelection={() => setSelected([])}
        actions={[
          { label: 'Archive', icon: IconArchive, onClick: removeSelected },
          {
            label: 'Delete',
            icon: IconTrash,
            color: 'error',
            onClick: removeSelected,
            requiresConfirmation: true,
            confirmMessage: 'Delete these files?',
          },
        ]}
      />
    </div>
  )
}
