import { useCallback } from 'react'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import {
  appendThreadMessage,
  removeLastAssistantMessage,
  setActiveThreadId,
  setEmailError,
} from '../features/email/emailSlice'
import { addLocalHistoryItem } from '../features/history/historySlice'
import { useCreateHistoryMutation } from '../features/history/historyApi'
import { saveToLocalHistory } from '../services/historyStorage'
import { buildContextMessages } from '../utils/threadUtils'
import { useStreamingEmail } from './useStreamingEmail'

export function useRegenerateEmail(onRegenerated?: () => void) {
  const dispatch = useAppDispatch()
  const { lastRequest, isStreaming, activeThreadId, threadMessages } =
    useAppSelector((state) => state.email)
  const { isAuthenticated } = useAppSelector((state) => state.auth)
  const { streamEmail } = useStreamingEmail()
  const [createHistory] = useCreateHistoryMutation()

  const regenerate = useCallback(async () => {
    if (!lastRequest || isStreaming) return
    dispatch(setEmailError(null))
    dispatch(removeLastAssistantMessage())

    try {
      const contextMessages =
        threadMessages.length > 0
          ? buildContextMessages(threadMessages)
          : lastRequest.contextMessages

      const result = await streamEmail({
        ...lastRequest,
        contextMessages,
      })
      if (!result) return

      dispatch(
        appendThreadMessage({
          role: 'assistant',
          subject: result.subject,
          emailBody: result.emailBody,
          createdAt: new Date().toISOString(),
        }),
      )

      const resolvedThreadId = lastRequest.threadId ?? activeThreadId ?? crypto.randomUUID()

      const localItem = saveToLocalHistory({
        prompt: lastRequest.prompt,
        emailType: lastRequest.emailType,
        tone: lastRequest.tone,
        subject: result.subject,
        generatedEmail: result.emailBody,
        model: lastRequest.model,
        threadId: resolvedThreadId,
      })
      dispatch(addLocalHistoryItem(localItem))

      if (!activeThreadId) {
        dispatch(setActiveThreadId(resolvedThreadId))
      }

      if (isAuthenticated) {
        try {
          const saved = await createHistory({
            prompt: lastRequest.prompt,
            emailType: lastRequest.emailType,
            tone: lastRequest.tone,
            subject: result.subject,
            generatedEmail: result.emailBody,
            model: lastRequest.model,
            threadId: activeThreadId ?? undefined,
            promptTokens: result.usage?.promptTokens,
            completionTokens: result.usage?.completionTokens,
          }).unwrap()

          if (saved.threadId && saved.threadId !== activeThreadId) {
            dispatch(setActiveThreadId(saved.threadId))
          }
        } catch {
          // local history already saved
        }
      }

      onRegenerated?.()
    } catch {
      dispatch(setEmailError('Could not rewrite the email. Please try again.'))
    }
  }, [
    activeThreadId,
    createHistory,
    dispatch,
    isAuthenticated,
    isStreaming,
    lastRequest,
    onRegenerated,
    streamEmail,
    threadMessages,
  ])

  return { regenerate, isStreaming }
}
