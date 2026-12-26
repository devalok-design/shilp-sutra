'use client'

import { Container } from '@devalok/shilp-sutra/ui/container'
import { Text } from '@devalok/shilp-sutra/ui/text'

export function ContainerHero() {
  return (
    <div className="w-full bg-surface-raised py-ds-05">
      <Container maxWidth="body">
        <div className="rounded-ds-md border border-surface-border-subtle bg-surface-panel p-ds-05">
          <Text variant="body-sm">
            This column stays centred and stops growing at the body width, however wide the page gets.
          </Text>
        </div>
      </Container>
    </div>
  )
}
