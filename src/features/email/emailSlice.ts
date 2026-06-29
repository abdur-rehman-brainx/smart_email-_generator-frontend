import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type {
  GeneratedEmail,
  GenerateEmailRequest,
  ThreadMessage,
} from '../../types/email.types'

interface EmailState {
  generatedEmail: GeneratedEmail | null
  streamingContent: string
  isStreaming: boolean
  lastRequest: GenerateEmailRequest | null
  error: string | null
  activeThreadId: string | null
  threadMessages: ThreadMessage[]
}

const initialState: EmailState = {
  generatedEmail: null,
  streamingContent: '',
  isStreaming: false,
  lastRequest: null,
  error: null,
  activeThreadId: null,
  threadMessages: [],
}

const emailSlice = createSlice({
  name: 'email',
  initialState,
  reducers: {
    setGeneratedEmail(state, action: PayloadAction<GeneratedEmail | null>) {
      state.generatedEmail = action.payload
      state.error = null
    },
    setStreamingContent(state, action: PayloadAction<string>) {
      state.streamingContent = action.payload
    },
    appendStreamingContent(state, action: PayloadAction<string>) {
      state.streamingContent += action.payload
    },
    setIsStreaming(state, action: PayloadAction<boolean>) {
      state.isStreaming = action.payload
      if (action.payload) {
        state.streamingContent = ''
      }
    },
    setLastRequest(state, action: PayloadAction<GenerateEmailRequest | null>) {
      state.lastRequest = action.payload
    },
    setEmailError(state, action: PayloadAction<string | null>) {
      state.error = action.payload
    },
    resetStreaming(state) {
      state.streamingContent = ''
      state.isStreaming = false
    },
    setActiveThreadId(state, action: PayloadAction<string | null>) {
      state.activeThreadId = action.payload
    },
    setThreadMessages(state, action: PayloadAction<ThreadMessage[]>) {
      state.threadMessages = action.payload
    },
    appendThreadMessage(state, action: PayloadAction<ThreadMessage>) {
      state.threadMessages.push(action.payload)
    },
    removeLastAssistantMessage(state) {
      for (let i = state.threadMessages.length - 1; i >= 0; i--) {
        if (state.threadMessages[i].role === 'assistant') {
          state.threadMessages.splice(i, 1)
          break
        }
      }
    },
    startNewThread(state) {
      state.activeThreadId = null
      state.threadMessages = []
      state.generatedEmail = null
      state.lastRequest = null
      state.error = null
      state.streamingContent = ''
    },
    resetEmailSession: () => initialState,
  },
})

export const {
  setGeneratedEmail,
  setStreamingContent,
  appendStreamingContent,
  setIsStreaming,
  setLastRequest,
  setEmailError,
  resetStreaming,
  setActiveThreadId,
  setThreadMessages,
  appendThreadMessage,
  removeLastAssistantMessage,
  startNewThread,
  resetEmailSession,
} = emailSlice.actions

export default emailSlice.reducer
