import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { AUTH_TOKEN_KEY } from '../../constants/email.constants'
import type { HistoryItem, ThreadSummary } from '../../types/email.types'

interface ThreadsResponse {
  items: ThreadSummary[]
  total: number
  page: number
  limit: number
  totalPages: number
}

interface CreateHistoryPayload {
  prompt: string
  emailType: string
  tone: string
  subject: string
  generatedEmail: string
  model: string
  threadId?: string
  promptTokens?: number
  completionTokens?: number
}

interface ThreadHistoryItem {
  id: string
  prompt: string
  subject: string
  generatedEmail: string
  emailType: string
  tone: string
  model: string
  threadId?: string
  createdAt: string
}

export const historyApi = createApi({
  reducerPath: 'historyApi',
  baseQuery: fetchBaseQuery({
    baseUrl: import.meta.env.VITE_API_BASE_URL ?? '/api/v1',
    prepareHeaders: (headers) => {
      const token = localStorage.getItem(AUTH_TOKEN_KEY)
      if (token) headers.set('Authorization', `Bearer ${token}`)
      return headers
    },
  }),
  tagTypes: ['History', 'Thread', 'Threads'],
  endpoints: (builder) => ({
    getThreads: builder.query<ThreadsResponse, { page?: number; limit?: number }>({
      query: ({ page = 1, limit = 20 } = {}) =>
        `/history/threads?page=${page}&limit=${limit}`,
      providesTags: ['Threads'],
    }),
    getThreadMessages: builder.query<ThreadHistoryItem[], string>({
      query: (threadId) => `/history/threads/${threadId}/messages`,
      providesTags: (_result, _error, threadId) => [
        { type: 'Thread', id: threadId },
      ],
    }),
    createHistory: builder.mutation<HistoryItem, CreateHistoryPayload>({
      query: (body) => ({
        url: '/history',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['History', 'Threads'],
    }),
    deleteThread: builder.mutation<{ deleted: boolean }, string>({
      query: (threadId) => ({
        url: `/history/threads/${threadId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Threads', 'Thread'],
    }),
    deleteHistory: builder.mutation<{ deleted: boolean }, string>({
      query: (id) => ({
        url: `/history/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['History', 'Threads'],
    }),
  }),
})

export const {
  useGetThreadsQuery,
  useGetThreadMessagesQuery,
  useLazyGetThreadMessagesQuery,
  useCreateHistoryMutation,
  useDeleteThreadMutation,
  useDeleteHistoryMutation,
} = historyApi
