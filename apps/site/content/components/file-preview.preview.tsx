'use client'

import { FilePreview } from '@devalok/shilp-sutra/composed/file-preview'

export function FilePreviewHero() {
  return (
    <div className="w-full max-w-xs">
      <FilePreview url="/brand/shilp-sutra/vishwakarma.svg" type="image" alt="Line drawing of Vishwakarma" fileName="vishwakarma.svg" fileSize="392 KB" />
    </div>
  )
}
