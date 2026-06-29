import { HISTORY_MAX_ITEMS, HISTORY_STORAGE_KEY } from '../constants/email.constants'
import type { HistoryItem } from '../types/email.types'

export function getLocalHistory(): HistoryItem[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY)
    return raw ? (JSON.parse(raw) as HistoryItem[]) : []
  } catch {
    return []
  }
}

export function saveToLocalHistory(
  item: Omit<HistoryItem, 'id' | 'createdAt'>,
) {
  const history = getLocalHistory()
  const newItem: HistoryItem = {
    ...item,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    threadId: item.threadId ?? crypto.randomUUID(),
  }
  const updated = [newItem, ...history].slice(0, HISTORY_MAX_ITEMS)
  localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated))
  return newItem
}

export function removeLocalThreadHistory(threadId: string) {
  const updated = getLocalHistory().filter(
    (item) => (item.threadId ?? item.id) !== threadId,
  )
  localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated))
}

export function getLocalThreadHistoryItems(threadId: string): HistoryItem[] {
  return getLocalHistory()
    .filter((item) => item.threadId === threadId)
    .sort(
      (a, b) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
    )
}

export function removeFromLocalHistory(id: string) {
  const updated = getLocalHistory().filter((item) => item.id !== id)
  localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated))
}

export function clearLocalHistory() {
  localStorage.removeItem(HISTORY_STORAGE_KEY)
}
