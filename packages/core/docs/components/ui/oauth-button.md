# OAuthButton

- Import: @devalok/shilp-sutra/ui/oauth-button
- Server-safe: No
- Category: ui

Sign-in buttons for Google, Apple, GitHub, Microsoft and other providers, plus SSO, email and passkeys.

## Exports
- `OAuthButton` — primary brand-aware sign-in button
- `OAuthGroup` — stacked layout wrapper with consistent spacing
- `OAuthDivider` — `or`-style horizontal rule between OAuth row and email form
- `OAuthConnectionRow` — settings-page row for a linked provider (Disconnect / Connect action)

## OAuthButton props
    provider: "google" | "apple" | "github" | "microsoft" | "x" | "linkedin" | "facebook" | "discord" | "slack" | "gitlab" | "sso" | "email" | "passkey" (required)
    intent: "continue" | "signin" | "signup" (default "continue") — drives the verb in the label
    variant: "solid" | "soft" | "outline" | "ghost" (default "solid") — same looks as Button
    appearance: "brand" | "outline" | "dark" — DEPRECATED, use variant. "outline" maps to outline; "brand" and "dark" map to solid
    icon: ReactNode — override the default Tabler glyph with a brand-multicolour SVG
    iconOnly: boolean — compact icon-only button; provider name preserved in aria-label
    compact: boolean — short label ("Google" not "Continue with Google"); aria-label keeps long form
    lastUsed: boolean — small "Last used" pill on the top-right corner (a stronger pattern is reorder, below)
    lastUsedLabel: string — replace the pill text
    lastUsedSlot: ReactNode | (defaults) => ReactNode — replace the whole pill
    helperText: ReactNode — reassurance copy rendered below the button
    children: ReactNode — override the default label entirely (i18n / custom copy)
    size: inherited from Button ("xs" | "sm" | "md" | "lg" | compact + icon variants)
    fullWidth, loading, onClick, onClickAsync, asyncFeedbackDuration, disabled — inherited from Button

## Data attributes
- `data-provider="<provider>"` — useful for analytics filtering
- `data-oauth-variant="<variant>"`

## OAuthGroup props
    orientation: "vertical" | "horizontal" (default "vertical")
    gap: "ds-02" | "ds-03" | "ds-04" (default "ds-03")
    fullWidth: boolean (default true) — stretches children to fill width when vertical
    reorderLastUsedFirst: boolean (default false) — pull the child with lastUsed to position 0
        (Stripe-style — a stronger conversion lever than a visual badge alone)

## OAuthDivider props
    label: ReactNode (default "or")

## OAuthConnectionRow props
    provider: OAuthProvider (required)
    connected: boolean (required)
    accountLabel: ReactNode — account identifier shown next to the provider name (e.g. email)
    onAction: (e) => void — synchronous click handler
    onActionAsync: (e) => Promise<void> — uses Button's async state machine
    actionLabel: ReactNode — override the "Disconnect" / "Connect <name>" copy
    icon: ReactNode — override the default glyph
    disabled: boolean

## Defaults
    intent="continue", variant="solid", iconOnly=false, lastUsed=false

## Example
```jsx
// Typical signup flow
<OAuthGroup>
  <OAuthButton provider="google" lastUsed />
  <OAuthButton provider="apple" />
  <OAuthButton provider="github" />
</OAuthGroup>
<OAuthDivider />
<OAuthGroup>
  <OAuthButton provider="passkey" variant="outline" />
  <OAuthButton provider="email" variant="outline" />
</OAuthGroup>

// Async loading + success/error feedback
<OAuthButton provider="google" fullWidth onClickAsync={signInWithGoogle} />

// True brand-multicolour glyph from the provider's brand page
<OAuthButton provider="google" icon={<GoogleGSvg />} />

// Settings page — linked state
<OAuthConnectionRow
  provider="google"
  connected
  accountLabel="namaskar@devalok.in"
  onAction={disconnectGoogle}
/>
```

## Accessibility
- It is a button, named by its label. With `iconOnly` or `compact` it is still announced in full, such as "Continue with Google".
- `lastUsed` adds "(last used)" to the announced name.
- If you pass your own `children` with `iconOnly`, `compact` or `lastUsed`, the announced name stays in English. Pass a matching `aria-label` as well.
- `helperText` is not linked to the button. Put anything people must know before pressing it above the buttons.
- In `OAuthConnectionRow` a connected account's button is announced as "Disconnect" only. Pass `actionLabel="Disconnect GitHub"` when there are several rows.

## Do and don't
- **Do** use the same `intent` for every button in a group.
- **Do** set `reorderLastUsedFirst` on OAuthGroup so the provider someone used last comes first.
- **Don't** use `iconOnly` when there is room for the name.
- **Don't** use it for anything other than signing in or linking an account. Use Button.

## Composability
- **Built on Button.** Async state machine, loading/processing, sizes, and `fullWidth` are inherited. `variant` works as it does on Button. `color` is not accepted.
- **Tabler peer dep.** Default glyphs come from `@tabler/icons-react`. To match a provider's official multicolour mark, pass `icon={<YourSvg />}`.
- **No provider colours.** Every provider uses the same Button surface, so a row of them looks consistent. The provider shows in the glyph and the label.
- **Last-used hint.** Storage is the consumer's responsibility — pass `lastUsed={user.lastProvider === 'google'}`.
