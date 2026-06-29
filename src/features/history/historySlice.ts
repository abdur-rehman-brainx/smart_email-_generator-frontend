import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import { getLocalHistory } from '../../services/historyStorage'
import type { HistoryItem } from '../../types/email.types'

interface HistoryState {
  localItems: HistoryItem[]
  selectedThreadId: string | null
}

const initialState: HistoryState = {
  localItems: getLocalHistory(),
  selectedThreadId: null,
}

const historySlice = createSlice({
  name: 'history',
  initialState,
  reducers: {
    setLocalHistory(state, action: PayloadAction<HistoryItem[]>) {
      state.localItems = action.payload
    },
    addLocalHistoryItem(state, action: PayloadAction<HistoryItem>) {
      state.localItems = [action.payload, ...state.localItems].slice(0, 50)
    },
    removeLocalHistoryItem(state, action: PayloadAction<string>) {
      state.localItems = state.localItems.filter((item) => item.id !== action.payload)
    },
    removeLocalHistoryItemsByThread(state, action: PayloadAction<string>) {
      state.localItems = state.localItems.filter(
        (item) => (item.threadId ?? item.id) !== action.payload,
      )
    },
    setSelectedThreadId(state, action: PayloadAction<string | null>) {
      state.selectedThreadId = action.payload
    },
    resetHistorySession(state) {
      state.localItems = []
      state.selectedThreadId = null
    },
  },
})

export const {
  setLocalHistory,
  addLocalHistoryItem,
  removeLocalHistoryItem,
  removeLocalHistoryItemsByThread,
  setSelectedThreadId,
  resetHistorySession,
} = historySlice.actions

export default historySlice.reducer
