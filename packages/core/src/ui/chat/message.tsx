'use client'

import { IconTrash } from '@tabler/icons-react'
import { motion } from 'framer-motion'
import * as React from 'react'

import { MotionPreference } from '../../motion/motion-preference'
import { Avatar, AvatarFallback,AvatarImage } from '../avatar'
import { Button } from '../button'
import { Icon } from '../icon'
import { IconProvider } from '../icon-context'
import type { IconInput } from '../lib/icon-input'
import { MENTION_TOKEN_CLASS } from '../lib/mention'
import { motionProps,springs } from '../lib/motion'
import { normalizeIcon } from '../lib/normalize-icon'
import { cn } from '../lib/utils'
import { Textarea } from '../textarea'
import { Tooltip, TooltipContent,TooltipTrigger } from '../tooltip'

// ── Context ──────────────────────────────────────────────────────────────

interface MessageContextValue {
  variant: 'flat' | 'bubble'
  placement: 'start' | 'end'
  grouped: boolean
  highlight?: 'mention' | 'internal'
}

const MessageContext = React.createContext<MessageContextValue>({
  variant: 'flat',
  placement: 'start',
  grouped: false,
})

function useMessageContext() {
  return React.useContext(MessageContext)
}

// A note for the team sits inside the conversation: set in from both sides and
// smaller. No fill; `Message.Author` says who reads it.
const INTERNAL_NOTE = 'mx-ds-06b sm:mx-ds-11'

// ── Root ─────────────────────────────────────────────────────────────────

export interface MessageProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
  variant?: 'flat' | 'bubble'
  placement?: 'start' | 'end'
  highlight?: 'mention' | 'internal'
  grouped?: boolean
  deleted?: boolean
  deletedText?: string
}

const MessageRoot = React.forwardRef<HTMLDivElement, MessageProps>(
  (
    {
      children,
      variant = 'flat',
      placement = 'start',
      highlight,
      grouped = false,
      deleted = false,
      deletedText = 'This message was deleted',
      className,
      ...props
    },
    ref,
  ) => {
    const ctx = React.useMemo<MessageContextValue>(
      () => ({ variant, placement, grouped, highlight }),
      [variant, placement, grouped, highlight],
    )

    if (deleted) {
      return (
        <MotionPreference>
          <motion.div
            ref={ref}
            initial={{ y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={springs.snappy}
            className={cn(
              'flex items-center gap-ds-02 py-ds-02 text-caption text-surface-fg-subtle italic',
              className,
            )}
            {...motionProps(props)}
          >
            <Icon icon={IconTrash} size="xs" />
            {deletedText}
          </motion.div>
        </MotionPreference>
      )
    }

    // A bubble is what the client sees, so a note for the team never gets one.
    if (variant === 'bubble' && highlight !== 'internal') {
      return (
        <MotionPreference>
          <MessageContext.Provider value={ctx}>
            <motion.div
              ref={ref}
              data-highlight={highlight}
              initial={{ y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={springs.snappy}
              className={cn(
                'group/message relative flex',
                placement === 'end' ? 'justify-end' : 'justify-start',
                // mention is carried by the styled in-content @token (see MENTION_TOKEN_CLASS), not a row tint/rail
                MENTION_TOKEN_CLASS,
                className,
              )}
              {...motionProps(props)}
            >
              <div
                className={cn(
                  // The outline carries the shape where the fill cannot: a
                  // white bubble on a white page, and both in high contrast.
                  'max-w-[85%] rounded-bubble border px-ds-04 py-ds-03 text-surface-fg',
                  placement === 'end'
                    ? 'border-transparent bg-accent-3'
                    : 'border-surface-border-strong bg-surface-panel',
                )}
              >
                {children}
              </div>
            </motion.div>
          </MessageContext.Provider>
        </MotionPreference>
      )
    }

    // flat variant (default)
    return (
      <MotionPreference>
        <MessageContext.Provider value={ctx}>
          <motion.div
            ref={ref}
            data-highlight={highlight}
            initial={{ y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={springs.snappy}
            className={cn(
              'group/message relative flex gap-ds-04',
              grouped && '-mt-ds-01',
              // mention is carried by the styled in-content @token (see MENTION_TOKEN_CLASS), not a row rail/tint
              MENTION_TOKEN_CLASS,
              highlight === 'internal' && INTERNAL_NOTE,
              className,
            )}
            {...motionProps(props)}
          >
            {children}
          </motion.div>
        </MessageContext.Provider>
      </MotionPreference>
    )
  },
)
MessageRoot.displayName = 'Message'

// ── Avatar ───────────────────────────────────────────────────────────────

export interface MessageAvatarProps {
  src?: string | null
  fallback?: string
  icon?: IconInput
  size?: 'sm' | 'md'
  children?: React.ReactNode
}

function MessageAvatar({
  src,
  fallback,
  icon,
  size: sizeProp,
  children,
}: MessageAvatarProps) {
  const { grouped, highlight } = useMessageContext()
  const size = sizeProp ?? (highlight === 'internal' ? 'sm' : 'md')

  const sizeClass = size === 'sm' ? 'w-5' : 'w-6'
  const heightClass = size === 'sm' ? 'h-5' : 'h-6'

  if (grouped) {
    return <div className={cn(sizeClass, heightClass, 'shrink-0')} />
  }

  if (children) {
    return (
      <div className={cn(sizeClass, 'shrink-0 flex items-start')}>
        {children}
      </div>
    )
  }

  if (icon) {
    return (
      <div
        className={cn(
          sizeClass,
          size === 'sm' ? 'h-5' : 'h-6',
          'shrink-0 flex items-center justify-center rounded-pill bg-surface-panel-hover',
        )}
      >
        <IconProvider size={size === 'sm' ? 'xs' : 'sm'}>{normalizeIcon(icon)}</IconProvider>
      </div>
    )
  }

  return (
    <div className={cn(sizeClass, 'shrink-0')}>
      <Avatar size={size === 'sm' ? 'xs' : 'sm'}>
        {src && <AvatarImage src={src} alt={fallback ?? ''} />}
        <AvatarFallback>{fallback ?? ''}</AvatarFallback>
      </Avatar>
    </div>
  )
}
MessageAvatar.displayName = 'Message.Avatar'

// ── Content ──────────────────────────────────────────────────────────────

export interface MessageContentProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
}

function MessageContent({ children, className, ...props }: MessageContentProps) {
  return (
    <div className={cn('min-w-0 flex-1 flex flex-col gap-ds-02', className)} {...props}>
      {children}
    </div>
  )
}
MessageContent.displayName = 'Message.Content'

// ── Author ───────────────────────────────────────────────────────────────

export interface MessageAuthorProps {
  name: string
  badge?: React.ReactNode
  /**
   * Who reads the message, after the name: "Dev to the team". A message with
   * `highlight="internal"` says "to the team" by itself; pass `null` to leave it out.
   */
  audience?: string | null
  timestamp?: Date
  formattedTimestamp?: string
  timestampFormat?: (date: Date) => string
}

function defaultTimestampFormat(date: Date): string {
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
}

function MessageAuthor({
  name,
  badge,
  audience: audienceProp,
  timestamp,
  formattedTimestamp,
  timestampFormat = defaultTimestampFormat,
}: MessageAuthorProps) {
  const { grouped, highlight } = useMessageContext()
  const internal = highlight === 'internal'
  const audience = audienceProp === undefined && internal ? 'to the team' : audienceProp

  // The name is hidden in a run of messages, but a private note still says so.
  if (grouped) {
    return internal && audience ? <span className="sr-only">{`${name} ${audience}`}</span> : null
  }

  const timeStr = formattedTimestamp
    ?? (timestamp ? timestampFormat(timestamp) : undefined)

  return (
    <div className="flex items-baseline gap-ds-02">
      <span className={cn('font-semibold text-surface-fg', internal ? 'text-body-sm' : 'text-body-md')}>
        {audience ? `${name} ${audience}` : name}
      </span>
      {badge}
      {timeStr && (
        <span className="text-body-sm text-surface-fg-subtle">{timeStr}</span>
      )}
    </div>
  )
}
MessageAuthor.displayName = 'Message.Author'

// ── Body ─────────────────────────────────────────────────────────────────

export interface MessageBodyProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
}

function MessageBody({ children, className, ...props }: MessageBodyProps) {
  const { highlight } = useMessageContext()

  return (
    <div
      className={cn(
        'whitespace-pre-wrap',
        highlight === 'internal' ? 'text-body-sm text-surface-fg-muted' : 'text-body-md text-surface-fg',
        // After the size, which sets a line height of its own.
        'leading-relaxed',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
}
MessageBody.displayName = 'Message.Body'

// ── EditableBody ─────────────────────────────────────────────────────────

export interface MessageEditableBodyProps {
  content: string
  onSave: (newContent: string) => void
  onCancel?: () => void
  canEdit?: boolean
  renderContent?: (content: string) => React.ReactNode
}

function MessageEditableBody({
  content,
  onSave,
  onCancel,
  canEdit = false,
  renderContent,
}: MessageEditableBodyProps) {
  const [isEditing, setIsEditing] = React.useState(false)
  const [editDraft, setEditDraft] = React.useState(content)
  const textareaRef = React.useRef<HTMLTextAreaElement>(null)

  React.useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus()
      textareaRef.current.select()
    }
  }, [isEditing])

  const handleStartEdit = React.useCallback(() => {
    if (!canEdit) return
    setEditDraft(content)
    setIsEditing(true)
  }, [canEdit, content])

  const handleSave = React.useCallback(() => {
    const trimmed = editDraft.trim()
    if (trimmed && trimmed !== content) {
      onSave(trimmed)
    }
    setIsEditing(false)
  }, [editDraft, content, onSave])

  const handleCancel = React.useCallback(() => {
    setIsEditing(false)
    setEditDraft(content)
    onCancel?.()
  }, [content, onCancel])

  const handleKeyDown = React.useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      // Keys that drive an IME composition (Enter commits a candidate, Escape
      // dismisses the list) belong to the IME, not to save/cancel.
      if (e.nativeEvent.isComposing || e.keyCode === 229) return
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault()
        handleSave()
      } else if (e.key === 'Escape') {
        e.preventDefault()
        handleCancel()
      }
    },
    [handleSave, handleCancel],
  )

  if (isEditing) {
    return (
      <div className="text-body-md leading-relaxed">
        <Textarea
          ref={textareaRef}
          value={editDraft}
          onChange={(e) => setEditDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={handleSave}
          // compact inline-edit overrides on top of the Textarea base
          className="resize-none rounded-control-inner bg-surface-panel-hover px-ds-02 py-ds-01 text-body-md leading-relaxed"
          rows={2}
        />
        <div className="mt-ds-01 text-caption text-surface-fg-subtle">
          Enter to save · Escape to cancel
        </div>
      </div>
    )
  }

  return (
    <div
      className={cn(
        'text-body-md leading-relaxed text-surface-fg whitespace-pre-wrap',
        canEdit && 'cursor-pointer hover:bg-surface-panel-hover rounded-control-inner transition-colors',
      )}
      onClick={handleStartEdit}
      role={canEdit ? 'button' : undefined}
      tabIndex={canEdit ? 0 : undefined}
      onKeyDown={
        canEdit
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                handleStartEdit()
              }
            }
          : undefined
      }
    >
      {renderContent ? renderContent(content) : content}
    </div>
  )
}
MessageEditableBody.displayName = 'Message.EditableBody'

// ── Undo ─────────────────────────────────────────────────────────────────

export interface MessageUndoProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Who the message goes to: "Asha". */
  to: string
  /** When the message really goes. The server holds it until then; this only shows the wait. */
  sendsAt: Date
  onUndo: () => void
  /** @default 'Undo' */
  undoLabel?: string
  /** @default (to, seconds) => `Goes to ${to} in ${seconds} seconds` */
  formatWait?: (to: string, seconds: number) => string
}

function defaultFormatWait(to: string, seconds: number): string {
  return `Goes to ${to} in ${seconds} ${seconds === 1 ? 'second' : 'seconds'}`
}

function secondsUntil(date: Date): number {
  return Math.max(0, Math.ceil((date.getTime() - Date.now()) / 1000))
}

function MessageUndo({
  to,
  sendsAt,
  onUndo,
  undoLabel = 'Undo',
  formatWait = defaultFormatWait,
  className,
  ...props
}: MessageUndoProps) {
  const rootRef = React.useRef<HTMLDivElement>(null)
  const buttonRef = React.useRef<HTMLButtonElement>(null)
  const sendsAtMs = sendsAt.getTime()
  const [seconds, setSeconds] = React.useState(() => secondsUntil(sendsAt))
  // eslint-disable-next-line react-hooks/exhaustive-deps -- read once for each time of sending
  const firstSeconds = React.useMemo(() => secondsUntil(sendsAt), [sendsAtMs])

  React.useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    const tick = () => {
      const msLeft = sendsAtMs - Date.now()
      // Someone who stood on Undo when the time ran out stays at this message.
      if (msLeft <= 0 && buttonRef.current && buttonRef.current === document.activeElement) {
        rootRef.current?.focus()
      }
      setSeconds(Math.max(0, Math.ceil(msLeft / 1000)))
      if (msLeft > 0) timer = setTimeout(tick, msLeft % 1000 || 1000)
    }
    tick()
    return () => clearTimeout(timer)
  }, [sendsAtMs])

  const handleUndo = () => {
    // A timer can be late, in a tab that was asleep. The message is gone by then.
    if (sendsAtMs > Date.now()) return onUndo()
    rootRef.current?.focus()
    setSeconds(0)
  }

  return (
    <div
      ref={rootRef}
      tabIndex={-1}
      className={cn(
        'outline-hidden',
        seconds > 0 && 'flex items-center justify-end gap-ds-03 text-body-sm text-surface-fg',
        className,
      )}
      {...props}
    >
      {seconds > 0 && (
        <>
          {/* Said once. The number that counts down stays out of the live region. */}
          <span className="sr-only">{formatWait(to, firstSeconds)}</span>
          <span aria-hidden="true" className="tabular-nums">{formatWait(to, seconds)}</span>
          <Button ref={buttonRef} size="sm" variant="soft" color="neutral" onClick={handleUndo}>
            {undoLabel}
          </Button>
        </>
      )}
    </div>
  )
}
MessageUndo.displayName = 'Message.Undo'

// ── Reactions ────────────────────────────────────────────────────────────

export interface MessageReactionsProps {
  reactions: { emoji: string; count: number; reacted: boolean }[]
  onReact: (emoji: string) => void
}

function MessageReactions({ reactions, onReact }: MessageReactionsProps) {
  if (reactions.length === 0) return null

  return (
    <div className="flex flex-wrap gap-ds-02 mt-ds-03">
      {reactions.map((r) => (
        <button
          key={r.emoji}
          type="button"
          onClick={() => onReact(r.emoji)}
          aria-label={`${r.emoji} ${r.count} reaction${r.count !== 1 ? 's' : ''}${r.reacted ? ', you reacted' : ''}`}
          className={cn(
            'inline-flex items-center gap-ds-01 rounded-pill px-ds-02 py-ds-01 text-body-xs transition-colors',
            r.reacted
              // accent-4, not 3: an unreacted chip is surface-panel-hover and
              // hovers to panel-active, so at step 3 the chip you HAD reacted to
              // was the dimmest thing in the row.
              ? 'bg-accent-4 ring-1 ring-accent-6'
              : 'bg-surface-panel-hover hover:bg-surface-panel-active',
          )}
        >
          <span>{r.emoji}</span>
          <span>{r.count}</span>
        </button>
      ))}
    </div>
  )
}
MessageReactions.displayName = 'Message.Reactions'

// ── Actions (floating toolbar) ───────────────────────────────────────────

export interface MessageActionsProps {
  children: React.ReactNode
  delay?: number
}

function MessageActions({ children, delay = 100 }: MessageActionsProps) {
  return (
    <div
      className={cn(
        'absolute -top-2 right-0 z-10',
        'flex items-center gap-ds-01 rounded-control bg-surface-panel px-ds-01 py-ds-01 shadow-raised',
        'opacity-0 group-hover/message:opacity-100 group-focus-within/message:opacity-100 transition-opacity duration-150',
      )}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  )
}
MessageActions.displayName = 'Message.Actions'

// ── Action (single icon button) ──────────────────────────────────────────

export interface MessageActionProps {
  icon: IconInput
  label: string
  onClick: () => void
  variant?: 'default' | 'danger'
}

function MessageAction({
  icon,
  label,
  onClick,
  variant = 'default',
}: MessageActionProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          onClick={onClick}
          aria-label={label}
          className={cn(
            'p-ds-02 rounded-control-inner transition-colors',
            variant === 'default' &&
              'text-surface-fg-subtle hover:text-surface-fg hover:bg-surface-panel-hover',
            variant === 'danger' &&
              'text-surface-fg-subtle hover:text-error-11 hover:bg-surface-panel-hover',
          )}
        >
          <IconProvider size="xs">{normalizeIcon(icon)}</IconProvider>
        </button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}
MessageAction.displayName = 'Message.Action'

// ── Compound Export ──────────────────────────────────────────────────────

export const Message = Object.assign(MessageRoot, {
  Avatar: MessageAvatar,
  Content: MessageContent,
  Author: MessageAuthor,
  Body: MessageBody,
  EditableBody: MessageEditableBody,
  Reactions: MessageReactions,
  Undo: MessageUndo,
  Actions: MessageActions,
  Action: MessageAction,
})

export {
  type MessageContextValue,
  useMessageContext,
}
