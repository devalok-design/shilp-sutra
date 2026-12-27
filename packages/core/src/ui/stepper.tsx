'use client'

import { AnimatePresence,motion } from 'framer-motion'
import * as React from 'react'

import { MotionPreference } from '../motion/motion-preference'
import { IconProvider } from './icon-context'
import type { IconInput } from './lib/icon-input'
import { springs } from './lib/motion'
import { normalizeIcon } from './lib/normalize-icon'
import { cn } from './lib/utils'

type StepState = 'completed' | 'active' | 'pending'

type StepperContextValue = {
  activeStep: number
  orientation: 'horizontal' | 'vertical'
  stepperId: string
  onStepClick?: (stepIndex: number) => void
}

const StepperContext = React.createContext<StepperContextValue>({
  activeStep: 0,
  orientation: 'horizontal',
  stepperId: '',
})

/**
 * Props for Stepper — a multi-step progress indicator that renders a connected series of `<Step>`
 * children with connector lines, showing completed/active/pending states automatically.
 *
 * **`activeStep`:** 0-indexed. Step at `activeStep` is "active", steps before it are "completed",
 * steps after it are "pending". Update this value to advance the stepper.
 *
 * **Orientation:** `'horizontal'` (default, left-to-right) | `'vertical'` (top-to-bottom, for sidebars).
 *
 * **Children:** Must be `<Step>` components. The Stepper injects `_index` into each child automatically.
 *
 * @example
 * // Horizontal 3-step form wizard:
 * <Stepper activeStep={currentStep}>
 *   <Step label="Account" description="Create your credentials" />
 *   <Step label="Profile" description="Add your details" />
 *   <Step label="Review" description="Confirm and submit" />
 * </Stepper>
 *
 * @example
 * // Vertical onboarding checklist in a sidebar:
 * <Stepper activeStep={completedSteps} orientation="vertical">
 *   <Step label="Connect workspace" />
 *   <Step label="Invite teammates" />
 *   <Step label="Set up billing" />
 * </Stepper>
 *
 * @example
 * // Clickable completed steps — user can navigate back:
 * <Stepper activeStep={step} onStepClick={(i) => setStep(i)}>
 *   <Step label="Account" />
 *   <Step label="Profile" />
 *   <Step label="Review" />
 * </Stepper>
 * // These are just a few ways — feel free to combine props creatively!
 */
interface StepperProps extends React.HTMLAttributes<HTMLDivElement> {
  activeStep: number
  orientation?: 'horizontal' | 'vertical'
  /** Called when a completed step is clicked. Receives the 0-based step index. */
  onStepClick?: (stepIndex: number) => void
  children: React.ReactNode
}

const Stepper = React.forwardRef<HTMLDivElement, StepperProps>(
  ({ activeStep, orientation = 'horizontal', onStepClick, className, children, ...props }, ref) => {
    const steps = React.Children.toArray(children)
    const stepperId = React.useId()
    const contextValue = React.useMemo(
      () => ({ activeStep, orientation, stepperId, onStepClick }),
      [activeStep, orientation, stepperId, onStepClick],
    )
    return (
      <StepperContext.Provider value={contextValue}>
        <div
          ref={ref}
          className={cn(
            'flex gap-ds-02',
            orientation === 'vertical' ? 'flex-col' : 'flex-row items-center',
            className,
          )}
          role="list"
          {...props}
        >
          {steps.map((child, index) => (
            <React.Fragment key={index}>
              {React.isValidElement<StepInternalProps>(child)
                ? React.cloneElement(child, { _index: index })
                : child}
              {index < steps.length - 1 && (
                <div
                  className={cn(
                    'relative flex-1 overflow-hidden',
                    orientation === 'vertical'
                      ? 'ml-ds-04 w-ds-01 min-h-ds-05'
                      : 'h-ds-01 min-w-ds-05',
                    'bg-surface-border',
                  )}
                  aria-hidden="true"
                >
                  {/* Filled portion — smooth CSS transition */}
                  <div
                    className={cn(
                      'absolute inset-0 bg-accent-9 transition-transform duration-moderate-02 ease-productive-standard',
                      orientation === 'vertical' ? 'origin-top' : 'origin-left',
                    )}
                    style={{
                      transform: `${orientation === 'vertical' ? 'scaleY' : 'scaleX'}(${index < activeStep ? 1 : 0})`,
                    }}
                  />
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      </StepperContext.Provider>
    )
  },
)

/**
 * Props for Step — a single step within a `<Stepper>`. The visual state (completed/active/pending)
 * is derived from the parent Stepper's `activeStep` and this step's position — you don't set it manually.
 *
 * @example
 * // Basic step with label and description:
 * <Step label="Payment" description="Enter your card details" />
 *
 * @example
 * // Step with a custom icon (overrides the default number/checkmark):
 * <Step label="Verified" icon={<IconShieldCheck className="h-ico-sm w-ico-sm" />} />
 */
interface StepProps extends React.HTMLAttributes<HTMLDivElement> {
  label: string
  description?: string
  icon?: IconInput
}

type StepInternalProps = StepProps & { _index?: number }

const Step = React.forwardRef<HTMLDivElement, StepProps>(
  ({ label, description, icon, className, ...props }, ref) => {
    const { _index = 0, ...restProps } = props as StepInternalProps
    const { activeStep, orientation, stepperId, onStepClick } = React.useContext(StepperContext)
    const state: StepState = _index < activeStep ? 'completed' : _index === activeStep ? 'active' : 'pending'
    const isClickable = state === 'completed' && !!onStepClick

    // Choosing a completed step makes it the current step, which swaps its
    // <button> for plain content. The browser drops focus to <body> when the
    // button unmounts, so move focus to this step's (same) list item instead.
    const stepRef = React.useRef<HTMLDivElement>(null)
    const composedRef = React.useCallback(
      (node: HTMLDivElement | null) => {
        stepRef.current = node
        if (typeof ref === 'function') ref(node)
        else if (ref) (ref as React.MutableRefObject<HTMLDivElement | null>).current = node
      },
      [ref],
    )
    const restoreFocusRef = React.useRef(false)
    React.useEffect(() => {
      if (!restoreFocusRef.current) return
      restoreFocusRef.current = false
      if (state !== 'active') return
      const focused = document.activeElement
      if (!focused || focused === document.body) stepRef.current?.focus()
    }, [state])

    const stepContent = (
      <>
        <div
          className={cn(
            'relative shrink-0 flex items-center justify-center w-ds-sm h-ds-sm rounded-pill text-body-sm font-semibold',
            'transition-[background-color,border-color,color] duration-moderate-01 ease-productive-standard',
            state === 'completed' && 'bg-accent-9 text-accent-fg',
            state === 'active' && 'bg-accent-9 text-accent-fg',
            state === 'pending' && 'bg-surface-panel text-surface-fg-subtle border border-surface-border-strong',
          )}
        >
          {icon ? <IconProvider size="sm">{normalizeIcon(icon)}</IconProvider> : (state === 'completed' ? (
            <svg
              className="w-ico-sm h-ico-sm"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          ) : (
            _index + 1
          ))}
        </div>
        <div className="flex flex-col">
          <span
            className={cn(
              'text-body-md font-medium leading-ds-snug',
              state === 'pending'
                ? 'text-surface-fg-subtle'
                : 'text-surface-fg',
            )}
          >
            {label}
          </span>
          {description && (
            <span className="text-body-sm text-surface-fg-muted leading-ds-relaxed">
              {description}
            </span>
          )}
        </div>
      </>
    )

    if (isClickable) {
      return (
        <div
          ref={composedRef}
          data-step=""
          data-state={state}
          role="listitem"
          className={cn(
            orientation === 'vertical' && 'py-ds-02',
            className,
          )}
          {...restProps}
        >
          <button
            type="button"
            tabIndex={0}
            aria-label={`Go to step ${_index + 1}: ${label}`}
            onClick={() => {
              restoreFocusRef.current = true
              onStepClick(_index)
            }}
            className={cn(
              'flex items-center gap-ds-03 cursor-pointer select-none',
              'rounded-control px-ds-02 py-ds-01 -mx-ds-02 -my-ds-01',
              'bg-transparent border-0',
              'hover:bg-surface-panel-hover active:bg-surface-panel-active',
              'focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-accent-8 focus-visible:ring-offset-2',
              'transition-colors duration-fast-01 ease-productive-standard',
            )}
          >
            {stepContent}
          </button>
        </div>
      )
    }

    return (
      <div
        ref={composedRef}
        data-step=""
        data-state={state}
        role="listitem"
        aria-current={state === 'active' ? 'step' : undefined}
        aria-label={`Step ${_index + 1}: ${label}, ${state === 'completed' ? 'completed' : state === 'active' ? 'current' : 'upcoming'}`}
        // Focus target after a completed step is chosen (see restoreFocusRef);
        // -1 keeps it out of the Tab order.
        tabIndex={onStepClick && state === 'active' ? -1 : undefined}
        className={cn(
          'flex items-center gap-ds-03',
          orientation === 'vertical' && 'py-ds-02',
          onStepClick && state === 'active' &&
            'rounded-control focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-accent-8 focus-visible:ring-offset-2',
          className,
        )}
        {...restProps}
      >
        {stepContent}
      </div>
    )
  },
)

/**
 * Props for StepperContent — wraps the content panel for the active step, animating
 * slide transitions when `activeStep` changes. Detects forward vs backward navigation
 * and slides content accordingly.
 *
 * @example
 * <StepperContent activeStep={currentStep}>
 *   {currentStep === 0 && <AccountForm />}
 *   {currentStep === 1 && <ProfileForm />}
 *   {currentStep === 2 && <ReviewPanel />}
 * </StepperContent>
 */
interface StepperContentProps {
  activeStep: number
  children: React.ReactNode
  className?: string
}

const SLIDE_OFFSET = 40

const stepContentVariants = {
  enter: (direction: number) => ({
    opacity: 0,
    x: direction * SLIDE_OFFSET,
  }),
  center: {
    opacity: 1,
    x: 0,
  },
  exit: (direction: number) => ({
    opacity: 0,
    x: direction * -SLIDE_OFFSET,
  }),
}

function StepperContent({ activeStep, children, className }: StepperContentProps) {
  const prevStepRef = React.useRef(activeStep)
  const direction = activeStep >= prevStepRef.current ? 1 : -1

  React.useEffect(() => {
    prevStepRef.current = activeStep
  }, [activeStep])

  return (
    <MotionPreference>
      <div className={cn('relative overflow-hidden', className)}>
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={activeStep}
            custom={direction}
            variants={stepContentVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={springs.smooth}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </div>
    </MotionPreference>
  )
}

Stepper.displayName = 'Stepper'
Step.displayName = 'Step'
StepperContent.displayName = 'StepperContent'

export { Step, Stepper, StepperContent, type StepperContentProps,type StepperProps, type StepProps }
