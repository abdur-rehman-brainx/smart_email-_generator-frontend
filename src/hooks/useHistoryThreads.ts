import { useMemo } from 'react'
import { useAppSelector } from '../store/hooks'
import { useGetThreadsQuery } from '../features/history/historyApi'
import { groupItemsIntoThreads } from '../utils/threadUtils'
import type { ThreadSummary } from '../types/email.types'

export function useHistoryThreads() {
  const { localItems } = useAppSelector((state) => state.history)
  const { isAuthenticated } = useAppSelector((state) => state.auth)
  const { data: serverThreads, isLoading } = useGetThreadsQuery(
    { page: 1, limit: 50 },
    { skip: !isAuthenticated },
  )

  const localThreads = useMemo(
    () => groupItemsIntoThreads(localItems),
    [localItems],
  )

  const threads: ThreadSummary[] = isAuthenticated
    ? (serverThreads?.items ?? [])
    : localThreads

  return { threads, isAuthenticated, isLoading }
}
