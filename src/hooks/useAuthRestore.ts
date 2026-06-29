import { useEffect } from 'react'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { setUser } from '../features/auth/authSlice'
import { signOutUser } from '../features/session/sessionActions'
import { useLazyGetMeQuery } from '../features/auth/authApi'

export function useAuthRestore() {
  const dispatch = useAppDispatch()
  const { user, token } = useAppSelector((state) => state.auth)
  const [getMe] = useLazyGetMeQuery()

  useEffect(() => {
    if (!token || user) return

    getMe()
      .unwrap()
      .then((restoredUser) => {
        dispatch(setUser(restoredUser))
      })
      .catch(() => {
        signOutUser(dispatch)
      })
  }, [token, user, getMe, dispatch])
}
