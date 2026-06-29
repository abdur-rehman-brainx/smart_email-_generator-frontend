import { useMemo } from 'react'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import {
  removeLocalHistoryItemsByThread,
  setSelectedThreadId,
} from '../../features/history/historySlice'
import { useDeleteThreadMutation } from '../../features/history/historyApi'
import { removeLocalThreadHistory } from '../../services/historyStorage'
import { useHistoryThreads } from '../../hooks/useHistoryThreads'
import { formatDate, formatEmailType, cn } from '../../utils/cn'
import type { ThreadSummary } from '../../types/email.types'

export function ThreadCard({
  thread,
  onSelect,
  onDelete,
  selected,
}: {
  thread: ThreadSummary
  onSelect: (thread: ThreadSummary) => void
  onDelete: (threadId: string) => void
  selected?: boolean
}) {
  return (
    <div
      className={cn(
        'group relative cursor-pointer rounded-xl px-3 py-3 transition-colors',
        selected
          ? 'bg-primary-muted dark:bg-primary/10'
          : 'hover:bg-gray-50 dark:hover:bg-gray-800/60',
      )}
      onClick={() => onSelect(thread)}
      onKeyDown={(e) => e.key === 'Enter' && onSelect(thread)}
      role="button"
      tabIndex={0}
    >
      {selected && (
        <span className="absolute top-3 bottom-3 left-0 w-1 rounded-full bg-primary" />
      )}
      <div className="pl-2">
        <div className="flex items-start justify-between gap-2">
          <p className="line-clamp-1 text-sm font-semibold text-gray-900 dark:text-gray-100">
            {thread.title}
          </p>
          <span className="shrink-0 text-[11px] text-muted">
            {formatDate(thread.updatedAt)}
          </span>
        </div>
        <p className="mt-1 line-clamp-1 text-xs font-medium text-gray-700 dark:text-gray-300">
          {thread.latestSubject}
        </p>
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">
          {thread.latestPreview}
        </p>
        <p className="mt-1.5 text-[11px] text-muted">
          {formatEmailType(thread.emailType)} · {thread.tone} ·{' '}
          {thread.messageCount} message{thread.messageCount !== 1 ? 's' : ''}
        </p>
      </div>
      <button
        type="button"
        className="absolute top-2 right-2 rounded-lg px-2 py-1 text-xs text-muted opacity-0 transition-opacity hover:bg-white hover:text-red-600 group-hover:opacity-100 dark:hover:bg-gray-700"
        onClick={(e) => {
          e.stopPropagation()
          onDelete(thread.threadId)
        }}
        aria-label="Delete conversation"
      >
        Delete
      </button>
    </div>
  )
}

interface HistoryListProps {
  variant?: 'card' | 'split'
  search?: string
  showHeader?: boolean
}

export function HistoryList({
  variant = 'card',
  search = '',
  showHeader = true,
}: HistoryListProps) {
  const dispatch = useAppDispatch()
  const { threads, isAuthenticated } = useHistoryThreads()
  const selectedThreadId = useAppSelector((state) => state.history.selectedThreadId)
  const [deleteThread] = useDeleteThreadMutation()

  const filteredThreads = useMemo(() => {
    if (!search.trim()) return threads
    const q = search.toLowerCase()
    return threads.filter(
      (thread) =>
        thread.title.toLowerCase().includes(q) ||
        thread.latestSubject.toLowerCase().includes(q) ||
        thread.latestPreview.toLowerCase().includes(q),
    )
  }, [threads, search])

  const handleSelect = (thread: ThreadSummary) => {
    dispatch(setSelectedThreadId(thread.threadId))
  }

  const handleDelete = async (threadId: string) => {
    if (isAuthenticated) {
      try {
        await deleteThread(threadId).unwrap()
      } catch {
        // fallback to local
      }
    }
    removeLocalThreadHistory(threadId)
    dispatch(removeLocalHistoryItemsByThread(threadId))
    if (selectedThreadId === threadId) {
      dispatch(setSelectedThreadId(null))
    }
  }

  const listContent = (
    <>
      {filteredThreads.length === 0 ? (
        <p className="px-3 py-8 text-center text-sm text-muted">
          {search ? 'No matching conversations' : 'No conversations yet'}
        </p>
      ) : (
        <div
          className={cn(
            'space-y-1',
            variant === 'card' && 'custom-scroll max-h-[480px] overflow-y-auto',
          )}
        >
          {filteredThreads.map((thread) => (
            <ThreadCard
              key={thread.threadId}
              thread={thread}
              onSelect={handleSelect}
              onDelete={handleDelete}
              selected={selectedThreadId === thread.threadId}
            />
          ))}
        </div>
      )}
    </>
  )

  if (variant === 'split') return listContent

  return (
    <div className="card p-4">
      {showHeader && (
        <div className="mb-3 flex items-center justify-between px-1">
          <h2 className="text-sm font-semibold text-gray-900 dark:text-white">
            Recent
          </h2>
          <span className="text-xs text-muted">
            {isAuthenticated ? 'Synced' : 'This device'}
          </span>
        </div>
      )}
      {listContent}
    </div>
  )
}
