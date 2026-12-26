'use client'

import { IconBell, IconFolder, IconSettings } from '@tabler/icons-react'
import { Icon } from '@devalok/shilp-sutra/ui/icon'
import { IconProvider } from '@devalok/shilp-sutra/ui/icon-context'

export function IconContextHero() {
  return (
    <div className="flex flex-col gap-ds-05">
      <IconProvider size="sm" stroke="light"><Icons /></IconProvider>
      <IconProvider size="md"><Icons /></IconProvider>
      <IconProvider size="xl" stroke="bold"><Icons /></IconProvider>
    </div>
  )
}

function Icons() {
  return (
    <div className="flex items-center gap-ds-04">
      <Icon icon={IconBell} />
      <Icon icon={IconFolder} />
      <Icon icon={IconSettings} />
    </div>
  )
}
