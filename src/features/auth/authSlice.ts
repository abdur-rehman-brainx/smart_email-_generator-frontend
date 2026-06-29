import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import { AUTH_TOKEN_KEY } from '../../constants/email.constants'
import type { User } from '../../types/email.types'

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
}

const initialState: AuthState = {
  user: null,
  token: localStorage.getItem(AUTH_TOKEN_KEY),
  isAuthenticated: !!localStorage.getItem(AUTH_TOKEN_KEY),
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials(
      state,
      action: PayloadAction<{ user: User; token: string }>,
    ) {
      state.user = action.payload.user
      state.token = action.payload.token
      state.isAuthenticated = true
      localStorage.setItem(AUTH_TOKEN_KEY, action.payload.token)
    },
    logout(state) {
      state.user = null
      state.token = null
      state.isAuthenticated = false
      localStorage.removeItem(AUTH_TOKEN_KEY)
    },
    setUser(state, action: PayloadAction<User>) {
      state.user = action.payload
    },
  },
})

export const { setCredentials, logout, setUser } = authSlice.actions
export default authSlice.reducer
