import type { AppDispatch } from '../../store'
import { resetEmailSession } from '../email/emailSlice'
import { resetHistorySession } from '../history/historySlice'
import { logout } from '../auth/authSlice'
import { clearLocalHistory } from '../../services/historyStorage'
import { historyApi } from '../../features/history/historyApi'
import type { HistoryItem } from '../../types/email.types'

export function resetSessionData(dispatch: AppDispatch) {
  clearLocalHistory()
  dispatch(resetEmailSession())
  dispatch(resetHistorySession())
  dispatch(historyApi.util.resetApiState())
}

export function signOutUser(dispatch: AppDispatch) {
  resetSessionData(dispatch)
  dispatch(logout())
}

export async function syncLocalHistoryToServer(
  dispatch: AppDispatch,
  localItems: HistoryItem[],
  createHistory: (payload: {
    prompt: string
    emailType: string
    tone: string
    subject: string
    generatedEmail: string
    model: string
    threadId?: string
  }) => { unwrap: () => Promise<unknown> },
) {
  for (const item of localItems) {
    try {
      await createHistory({
        prompt: item.prompt,
        emailType: item.emailType,
        tone: item.tone,
        subject: item.subject,
        generatedEmail: item.generatedEmail,
        model: item.model,
        threadId: item.threadId,
      }).unwrap()
    } catch {
      // continue syncing remaining items
    }
  }

  dispatch(historyApi.util.invalidateTags(['History', 'Threads', 'Thread']))
}

export async function completeSignIn(
  dispatch: AppDispatch,
  localItems: HistoryItem[],
  createHistory: (payload: {
    prompt: string
    emailType: string
    tone: string
    subject: string
    generatedEmail: string
    model: string
    threadId?: string
  }) => { unwrap: () => Promise<unknown> },
) {
  resetSessionData(dispatch)

  if (localItems.length > 0) {
    await syncLocalHistoryToServer(dispatch, localItems, createHistory)
  } else {
    dispatch(historyApi.util.invalidateTags(['History', 'Threads', 'Thread']))
  }
}
