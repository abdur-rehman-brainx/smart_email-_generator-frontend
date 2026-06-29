import { useCallback, useEffect, useRef, useState } from 'react'
import { useAppSelector } from '../../store/hooks'
import { useCopyToClipboard } from '../../hooks/useCopyToClipboard'
import { useRegenerateEmail } from '../../hooks/useRegenerateEmail'
import { Button } from '../ui/Button'
import { CopyIcon, RefreshIcon } from '../icons/Icons'
import { cn } from '../../utils/cn'

function getScrollParent(element: HTMLElement | null): HTMLElement | null {
  let parent = element?.parentElement ?? null
  while (parent) {
    const { overflowY } = getComputedStyle(parent)
    if (overflowY === 'auto' || overflowY === 'scroll') return parent
    parent = parent.parentElement
  }
  return null
}

const SCOPE_NOTICE_SUBJECT = 'Email assistance only'

function AssistantMessage({
  subject,
  emailBody,
  isLast,
  messageKey,
}: {
  subject?: string
  emailBody?: string
  isLast: boolean
  messageKey: string
}) {
  const { regenerate, isStreaming } = useRegenerateEmail()
  const { copy, copied } = useCopyToClipboard()
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const isScopeNotice = subject === SCOPE_NOTICE_SUBJECT

  const handleCopy = () => {
    if (!subject || !emailBody) return
    copy(`Subject: ${subject}\n\n${emailBody}`)
    setCopiedKey(messageKey)
    setTimeout(() => setCopiedKey(null), 2000)
  }

  const showCopied = copied && copiedKey === messageKey

  if (isScopeNotice) {
    return (
      <div className="max-w-[92%] overflow-hidden rounded-2xl border border-primary/20 bg-primary-muted/60 sm:max-w-[85%] dark:border-primary/30 dark:bg-primary/10">
        <div className="px-4 py-3">
          <p className="text-xs font-semibold text-primary">Smart Email</p>
          <p className="mt-2 text-sm leading-relaxed text-gray-700 dark:text-gray-300">
            {emailBody}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-[92%] overflow-hidden rounded-2xl border border-border bg-gray-50 dark:border-gray-800 dark:bg-gray-900/50 sm:max-w-[85%]">
      <div className="flex items-center justify-end gap-1 border-b border-border px-3 py-2 dark:border-gray-800">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={handleCopy}
          disabled={!subject || !emailBody}
          className="h-8 px-2.5 text-xs"
        >
          <CopyIcon className="h-3.5 w-3.5" />
          {showCopied ? 'Copied!' : 'Copy'}
        </Button>
        {isLast && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={regenerate}
            loading={isStreaming}
            disabled={isStreaming}
            className="h-8 px-2.5 text-xs"
          >
            <RefreshIcon className="h-3.5 w-3.5" />
            Try again
          </Button>
        )}
      </div>
      <div className="px-4 py-3">
        <p className="text-xs font-medium text-muted">Subject</p>
        <p className="mt-1 text-sm font-semibold text-gray-900 dark:text-white">
          {subject}
        </p>
        <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-gray-700 dark:text-gray-300">
          {emailBody}
        </p>
      </div>
    </div>
  )
}

export function ChatThread() {
  const { threadMessages, isStreaming, streamingContent, error } =
    useAppSelector((state) => state.email)
  const bottomRef = useRef<HTMLDivElement>(null)
  const isNearBottomRef = useRef(true)
  const prevMessageCountRef = useRef(0)
  const prevIsStreamingRef = useRef(false)

  const scrollToBottom = useCallback((behavior: ScrollBehavior = 'smooth') => {
    bottomRef.current?.scrollIntoView({ behavior, block: 'end' })
  }, [])

  useEffect(() => {
    const scrollParent = getScrollParent(bottomRef.current)
    if (!scrollParent) return

    const handleScroll = () => {
      const distanceFromBottom =
        scrollParent.scrollHeight - scrollParent.scrollTop - scrollParent.clientHeight
      isNearBottomRef.current = distanceFromBottom < 120
    }

    handleScroll()
    scrollParent.addEventListener('scroll', handleScroll, { passive: true })
    return () => scrollParent.removeEventListener('scroll', handleScroll)
  }, [threadMessages.length, isStreaming])

  useEffect(() => {
    if (threadMessages.length === 0 && !isStreaming && !error) {
      prevMessageCountRef.current = 0
      prevIsStreamingRef.current = false
      return
    }

    const messageCount = threadMessages.length
    const newMessage = messageCount > prevMessageCountRef.current
    const streamingStarted = isStreaming && !prevIsStreamingRef.current
    const streamingUpdated = isStreaming && Boolean(streamingContent)
    const lastMessage = threadMessages[threadMessages.length - 1]

    prevMessageCountRef.current = messageCount
    prevIsStreamingRef.current = isStreaming

    const shouldScroll =
      streamingStarted ||
      (newMessage && lastMessage?.role === 'user') ||
      (newMessage && isNearBottomRef.current) ||
      (streamingUpdated && isNearBottomRef.current) ||
      Boolean(error)

    if (!shouldScroll) return

    scrollToBottom(isStreaming ? 'auto' : 'smooth')
  }, [threadMessages, isStreaming, streamingContent, error, scrollToBottom])

  let streamingPreview: { subject?: string; emailBody?: string } = {}
  if (isStreaming && streamingContent) {
    try {
      streamingPreview = JSON.parse(streamingContent)
    } catch {
      // partial JSON while streaming
    }
  }

  const lastAssistantIndex = threadMessages.findLastIndex((m) => m.role === 'assistant')

  if (threadMessages.length === 0 && !isStreaming && !error) {
    return null
  }

  return (
    <div className="space-y-4">
      {threadMessages.map((message, index) => (
        <div
          key={`${message.createdAt}-${index}`}
          className={cn(
            'flex',
            message.role === 'user' ? 'justify-end' : 'justify-start',
          )}
        >
          {message.role === 'user' ? (
            <div className="max-w-[92%] rounded-2xl bg-primary px-4 py-3 text-white sm:max-w-[85%]">
              <p className="whitespace-pre-wrap text-sm leading-relaxed">
                {message.prompt}
              </p>
            </div>
          ) : (
            <AssistantMessage
              subject={message.subject}
              emailBody={message.emailBody}
              isLast={index === lastAssistantIndex}
              messageKey={`${message.createdAt}-${index}`}
            />
          )}
        </div>
      ))}

      {isStreaming && (
        <div className="flex justify-start">
          <div className="max-w-[92%] overflow-hidden rounded-2xl border border-border bg-gray-50 dark:border-gray-800 dark:bg-gray-900/50 sm:max-w-[85%]">
            <div className="border-b border-border px-4 py-2 dark:border-gray-800">
              <p className="flex items-center gap-2 text-xs font-medium text-primary">
                <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
                Writing...
              </p>
            </div>
            <div className="px-4 py-3">
              {streamingPreview.subject ? (
                <>
                  <p className="text-xs font-medium text-muted">Subject</p>
                  <p className="mt-1 text-sm font-semibold text-gray-900 dark:text-white">
                    {streamingPreview.subject}
                  </p>
                  <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-gray-700 dark:text-gray-300">
                    {streamingPreview.emailBody ?? ''}
                  </p>
                </>
              ) : (
                <p className="text-sm text-muted">Generating your email...</p>
              )}
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950/40">
          <p className="text-sm font-medium text-red-700 dark:text-red-400">
            Something went wrong
          </p>
          <p className="mt-1 text-sm text-red-600 dark:text-red-300">{error}</p>
        </div>
      )}

      <div ref={bottomRef} className="h-px shrink-0" aria-hidden />
    </div>
  )
}
