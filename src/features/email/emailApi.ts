import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import type {
  GeneratedEmail,
  GenerateEmailRequest,
} from '../../types/email.types'

export const emailApi = createApi({
  reducerPath: 'emailApi',
  baseQuery: fetchBaseQuery({
    baseUrl: import.meta.env.VITE_API_BASE_URL ?? '/api/v1',
  }),
  endpoints: (builder) => ({
    generateEmail: builder.mutation<GeneratedEmail, GenerateEmailRequest>({
      query: (body) => ({
        url: '/email/generate',
        method: 'POST',
        body,
      }),
    }),
  }),
})

export const { useGenerateEmailMutation } = emailApi
