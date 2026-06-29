import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ErrorBoundary } from '../components/ui/ErrorBoundary'
import { SearchInput } from '../components/ui/SearchInput'
import { HistoryList } from '../components/history/HistoryList'
import { ThreadReader } from '../components/history/ThreadReader'
import { Button } from '../components/ui/Button'
import { useHistoryThreads } from '../hooks/useHistoryThreads'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { startNewThread } from '../features/email/emailSlice'
import { setSelectedThreadId } from '../features/history/historySlice'

export function EmailsPage() {
  const [search, setSearch] = useState('')
  const { threads } = useHistoryThreads()
  const selectedThreadId = useAppSelector((state) => state.history.selectedThreadId)
  const dispatch = useAppDispatch()

  useEffect(() => {
    if (threads.length > 0 && !selectedThreadId) {
      dispatch(setSelectedThreadId(threads[0].threadId))
    }
  }, [threads, selectedThreadId, dispatch])

  if (threads.length === 0) {
    return (
      <ErrorBoundary>
        <div className="page-enter mx-auto max-w-lg py-16 text-center">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-muted text-3xl dark:bg-primary/15">
            ✉️
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            No conversations yet
          </h1>
          <p className="mt-2 text-base text-muted">
            Your email chats are saved here as threads so you can continue or review them anytime.
          </p>
          <Link to="/" className="mt-8 inline-block">
            <Button variant="gradient" size="lg">
              Start a conversation
            </Button>
          </Link>
        </div>
      </ErrorBoundary>
    )
  }

  return (
    <ErrorBoundary>
      <div className="page-enter flex min-h-0 flex-1 flex-col lg:h-[calc(100dvh-3.5rem-3rem)] lg:overflow-hidden">
        <header className="mb-6 flex shrink-0 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              My Emails
            </h1>
            <p className="mt-1 text-sm text-muted">
              {threads.length} conversation{threads.length !== 1 ? 's' : ''}
            </p>
          </div>
          <Link to="/" onClick={() => dispatch(startNewThread())}>
            <Button variant="gradient">+ New Email</Button>
          </Link>
        </header>

        <div className="card flex min-h-0 flex-1 flex-col overflow-hidden">
          <div className="grid h-full min-h-0 flex-1 grid-cols-1 lg:grid-cols-5">
            <div className="flex max-h-[45vh] min-h-0 flex-col overflow-hidden border-b border-border lg:col-span-2 lg:max-h-none lg:border-r lg:border-b-0 dark:border-gray-800">
              <div className="shrink-0 p-4">
                <SearchInput
                  value={search}
                  onChange={setSearch}
                  placeholder="Search conversations..."
                />
              </div>
              <div className="custom-scroll min-h-0 flex-1 overflow-y-auto px-2 pb-2">
                <HistoryList variant="split" search={search} showHeader={false} />
              </div>
            </div>
            <div className="flex max-h-[55vh] min-h-0 flex-col overflow-hidden lg:col-span-3 lg:max-h-none lg:h-full">
              <ThreadReader threadId={selectedThreadId} />
            </div>
          </div>
        </div>
      </div>
    </ErrorBoundary>
  )
}
