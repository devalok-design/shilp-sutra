# Stepper / Step

- Import: @devalok/shilp-sutra/ui/stepper
- Server-safe: No
- Category: ui

Shows progress through a sequence of steps, marking each as completed, active or pending.

## Props
### Stepper
    activeStep: number (REQUIRED, 0-indexed)
    orientation: "horizontal" | "vertical"
    children: <Step> elements

### Step
    label: string (REQUIRED)
    description: string
    icon: ReactNode (overrides default number/checkmark)

## Defaults
    orientation: "horizontal"

### StepperContent
    activeStep: number (REQUIRED, 0-indexed — matches Stepper's activeStep)
    children: ReactNode (one child per step, only the active one is visible)
    className: string

## Compound Components
    Stepper (root)
      Step (label, description, icon)
    StepperContent (content panel, animates active step)

## Example
```jsx
<Stepper activeStep={1}>
  <Step label="Account" description="Create credentials" />
  <Step label="Profile" description="Add details" />
  <Step label="Review" />
</Stepper>
```

## Accessibility
- The steps are a list. Each is announced with its number, label and state, such as "Step 2: Profile, current". The current one has `aria-current="step"`.
- With `onStepClick`, completed steps become buttons announced as "Go to step 1: Account".
- Choosing a completed step removes its button, so keyboard focus is lost. Move focus to the heading of the step you show.
- The list has no name. Pass `aria-label`, such as "Checkout steps".

## Do and don't
- **Do** use it for three to six steps in a fixed order.
- **Do** keep what people typed when they go back.
- **Do** use `orientation="vertical"` on a phone when there are more than three steps. A horizontal row does not wrap.
- **Don't** use it for sections people can open in any order. Use Tabs.
- **Don't** use it to show how much of a task is done. Use Progress.

## Composability
- `Stepper` passes `activeStep` + `orientation` + each step's index down to every `Step` child via `StepperContext`. Each Step derives its own status (completed / active / pending) from its position vs `activeStep`.
- Step index is assigned by position in children — order matters. Don't conditionally render Steps via `&&` or `.filter()`; it shifts the indices and breaks the active highlight.
- `StepperContent` is separate from `Stepper` — it's the animated panel surface that shows one child per step index. Pass the same `activeStep` value to both.
- `orientation="vertical"` swaps the Step layout (stacked with connecting line on the left) AND changes how StepperContent animates (vertical crossfade instead of horizontal slide).
- Custom icons via `Step.icon` override the default number/checkmark — the icon slot still receives the status-based styling (muted for pending, accent for active/completed).

## Gotchas
- Steps before activeStep are "completed", at activeStep is "active", after is "pending"
- Don't conditionally render Step children — position is the index contract

## Changes
### v0.18.0
- **Fixed** `bg-interactive` changed to `bg-accent-9` (OKLCH migration)
- **Fixed** Wrapped Stepper context provider value in `useMemo` for performance

### v0.1.0
- **Added** Initial release
