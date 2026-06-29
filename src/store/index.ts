import { configureStore } from '@reduxjs/toolkit'
import { emailApi } from '../features/email/emailApi'
import { historyApi } from '../features/history/historyApi'
import { authApi } from '../features/auth/authApi'
import emailReducer from '../features/email/emailSlice'
import historyReducer from '../features/history/historySlice'
import authReducer from '../features/auth/authSlice'

export const store = configureStore({
  reducer: {
    email: emailReducer,
    history: historyReducer,
    auth: authReducer,
    [emailApi.reducerPath]: emailApi.reducer,
    [historyApi.reducerPath]: historyApi.reducer,
    [authApi.reducerPath]: authApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(
      emailApi.middleware,
      historyApi.middleware,
      authApi.middleware,
    ),
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
