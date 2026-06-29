import { Link } from 'react-router-dom'
import { useAppSelector } from '../../store/hooks'
import { useGetThreadMessagesQuery } from '../../features/history/historyApi'
import { getLocalThreadHistoryItems } from '../../services/historyStorage'
import { historyToThreadMessages } from '../../utils/threadUtils'
import { Button } from '../ui/Button'
import { formatEmailType, cn } from '../../utils/cn'

interface ThreadReaderProps {
  threadId: string | null
}

export function ThreadReader({ threadId }: ThreadReaderProps) {
  const { isAuthenticated } = useAppSelector((state) => state.auth)
  const { data: serverMessages, isLoading } = useGetThreadMessagesQuery(
    threadId ?? '',
    { skip: !threadId || !isAuthenticated },
  )

  if (!threadId) {
    return (
      <div className="flex h-full min-h-0 flex-1 items-center justify-center p-8 text-center">
        <p className="text-sm text-muted">Select a conversation to read it here</p>
      </div>
    )
  }

  const items = isAuthenticated
    ? serverMessages ?? []
    : getLocalThreadHistoryItems(threadId)

  const messages = historyToThreadMessages(items)

  if (isLoading && isAuthenticated) {
    return (
      <div className="flex h-full min-h-0 flex-1 items-center justify-center p-8">
        <p className="text-sm text-muted">Loading conversation...</p>
      </div>
    )
  }

  if (messages.length === 0) {
    return (
      <div className="flex h-full min-h-0 flex-1 items-center justify-center p-8 text-center">
        <p className="text-sm text-muted">No messages in this conversation</p>
      </div>
    )
  }

  const latest = items[items.length - 1]

  return (
    <div className="flex h-full min-h-0 flex-col p-6">
      <div className="mb-4 flex shrink-0 flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <span className="rounded-lg bg-primary-muted px-2.5 py-1 text-xs font-medium text-primary dark:bg-primary/15">
            {formatEmailType(latest.emailType)}
          </span>
          <span className="rounded-lg bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-400">
            {latest.tone}
          </span>
          <span className="rounded-lg bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-400">
            {items.length} message{items.length !== 1 ? 's' : ''}
          </span>
        </div>
        <Link to="/" state={{ threadId }}>
          <Button variant="gradient" size="sm">
            Continue chat
          </Button>
        </Link>
      </div>

      <div className="custom-scroll min-h-0 flex-1 space-y-4 overflow-y-auto">
        {messages.map((message, index) => (
          <div
            key={`${message.createdAt}-${index}`}
            className={cn(
              'flex',
              message.role === 'user' ? 'justify-end' : 'justify-start',
            )}
          >
            <div
              className={cn(
                'max-w-[92%] rounded-2xl px-4 py-3 sm:max-w-[85%]',
                message.role === 'user'
                  ? 'bg-primary text-white'
                  : 'border border-border bg-gray-50 dark:border-gray-800 dark:bg-gray-900/50',
              )}
            >
              {message.role === 'user' ? (
                <p className="whitespace-pre-wrap text-sm leading-relaxed">
                  {message.prompt}
                </p>
              ) : (
                <div>
                  <p className="text-xs font-medium text-muted">Subject</p>
                  <p className="mt-1 text-sm font-semibold text-gray-900 dark:text-white">
                    {message.subject}
                  </p>
                  <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-gray-700 dark:text-gray-300">
                    {message.emailBody}
                  </p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
