import type { ContextMessage, HistoryItem, ThreadMessage, ThreadSummary } from '../types/email.types'

/** Max prior chat messages (user + assistant pairs) sent as thread context */
export const THREAD_CONTEXT_MESSAGE_LIMIT = 6

export function historyToThreadMessages(
  items: Array<{
    prompt: string
    subject: string
    generatedEmail: string
    createdAt: string
  }>,
): ThreadMessage[] {
  const messages: ThreadMessage[] = []

  for (const item of items) {
    messages.push({
      role: 'user',
      prompt: item.prompt,
      createdAt: item.createdAt,
    })
    messages.push({
      role: 'assistant',
      subject: item.subject,
      emailBody: item.generatedEmail,
      createdAt: item.createdAt,
    })
  }

  return messages
}

export function buildContextMessages(
  messages: ThreadMessage[],
): ContextMessage[] {
  const chatMessages: ContextMessage[] = messages.map((message) => {
    if (message.role === 'user') {
      return { role: 'user', content: message.prompt ?? '' }
    }

    return {
      role: 'assistant',
      content: JSON.stringify({
        subject: message.subject,
        emailBody: message.emailBody,
      }),
    }
  })

  return chatMessages.slice(-THREAD_CONTEXT_MESSAGE_LIMIT)
}

export function groupItemsIntoThreads(items: HistoryItem[]): ThreadSummary[] {
  const byThread = new Map<string, HistoryItem[]>()

  for (const item of items) {
    const threadId = item.threadId ?? item.id
    const group = byThread.get(threadId) ?? []
    group.push(item)
    byThread.set(threadId, group)
  }

  return Array.from(byThread.entries())
    .map(([threadId, entries]) => {
      const sorted = [...entries].sort(
        (a, b) =>
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
      )
      const first = sorted[0]
      const latest = sorted[sorted.length - 1]

      return {
        threadId,
        title: first.prompt.slice(0, 80),
        emailType: latest.emailType,
        tone: latest.tone,
        messageCount: sorted.length,
        latestSubject: latest.subject,
        latestPreview: latest.generatedEmail,
        updatedAt: latest.createdAt,
        createdAt: first.createdAt,
      }
    })
    .sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    )
}
