'use client'

import {
  OAuthButton,
  OAuthConnectionRow,
  OAuthDivider,
  OAuthGroup,
} from '@devalok/shilp-sutra/ui/oauth-button'

export function OAuthButtonHero() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-ds-04">
      <OAuthGroup>
        <OAuthButton provider="google" lastUsed />
        <OAuthButton provider="apple" />
        <OAuthButton provider="github" />
      </OAuthGroup>
      <OAuthDivider />
      <OAuthButton provider="passkey" variant="outline" fullWidth />
    </div>
  )
}

export function OAuthButtonVariants() {
  return (
    <div className="grid grid-cols-1 gap-ds-06 sm:grid-cols-2">
      <Block title="variant">
        <OAuthButton provider="google" variant="solid" />
        <OAuthButton provider="google" variant="soft" />
        <OAuthButton provider="google" variant="outline" />
        <OAuthButton provider="google" variant="ghost" />
      </Block>
      <Block title="intent">
        <OAuthButton provider="microsoft" intent="continue" />
        <OAuthButton provider="microsoft" intent="signin" />
        <OAuthButton provider="microsoft" intent="signup" />
      </Block>
      <Block title="iconOnly, compact">
        <OAuthGroup orientation="horizontal">
          <OAuthButton provider="google" iconOnly />
          <OAuthButton provider="github" iconOnly />
          <OAuthButton provider="slack" compact />
        </OAuthGroup>
      </Block>
      <Block title="OAuthConnectionRow">
        <OAuthConnectionRow
          provider="github"
          connected
          accountLabel="asha@example.com"
          actionLabel="Disconnect GitHub"
        />
        <OAuthConnectionRow provider="slack" connected={false} />
      </Block>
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
