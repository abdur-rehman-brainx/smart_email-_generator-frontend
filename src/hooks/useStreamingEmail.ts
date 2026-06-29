import { useCallback } from 'react'
import { useAppDispatch } from '../store/hooks'
import {
  appendStreamingContent,
  setEmailError,
  setGeneratedEmail,
  setIsStreaming,
  setStreamingContent,
} from '../features/email/emailSlice'
import type { GenerateEmailRequest, GeneratedEmail } from '../types/email.types'
import { getApiBaseUrl } from '../api/client'
import { AUTH_TOKEN_KEY } from '../constants/email.constants'

export function useStreamingEmail() {
  const dispatch = useAppDispatch()

  const streamEmail = useCallback(
    async (request: GenerateEmailRequest): Promise<GeneratedEmail | null> => {
      dispatch(setIsStreaming(true))
      dispatch(setStreamingContent(''))
      dispatch(setEmailError(null))

      try {
        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
        }
        const token = localStorage.getItem(AUTH_TOKEN_KEY)
        if (token) {
          headers.Authorization = `Bearer ${token}`
        }

        const response = await fetch(`${getApiBaseUrl()}/email/stream`, {
          method: 'POST',
          headers,
          body: JSON.stringify(request),
        })

        if (!response.ok) {
          throw new Error('Stream request failed')
        }

        const reader = response.body?.getReader()
        if (!reader) throw new Error('No response body')

        const decoder = new TextDecoder()
        let buffer = ''
        let result: GeneratedEmail | null = null

        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          buffer += decoder.decode(value, { stream: true })
          const lines = buffer.split('\n')
          buffer = lines.pop() ?? ''

          let eventType = ''
          for (const line of lines) {
            if (line.startsWith('event: ')) {
              eventType = line.slice(7).trim()
            } else if (line.startsWith('data: ')) {
              const data = line.slice(6)

              if (eventType === 'chunk') {
                dispatch(appendStreamingContent(data))
              } else if (eventType === 'done') {
                result = JSON.parse(data) as GeneratedEmail
                dispatch(setGeneratedEmail(result))
              } else if (eventType === 'error') {
                const err = JSON.parse(data) as { message: string }
                dispatch(setEmailError(err.message))
              }
            }
          }
        }

        return result
      } catch (error) {
        dispatch(
          setEmailError(
            error instanceof Error ? error.message : 'Streaming failed',
          ),
        )
        return null
      } finally {
        dispatch(setIsStreaming(false))
      }
    },
    [dispatch],
  )

  return { streamEmail }
}
