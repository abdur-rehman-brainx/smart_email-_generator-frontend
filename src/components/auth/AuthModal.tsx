import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  loginSchema,
  registerSchema,
  type LoginFormValues,
  type RegisterFormValues,
} from '../../types/schemas/email.schema'
import { useAppDispatch } from '../../store/hooks'
import { setCredentials } from '../../features/auth/authSlice'
import { completeSignIn } from '../../features/session/sessionActions'
import { getLocalHistory } from '../../services/historyStorage'
import {
  useLoginMutation,
  useRegisterMutation,
} from '../../features/auth/authApi'
import { useCreateHistoryMutation } from '../../features/history/historyApi'
import { Button } from '../ui/Button'

interface AuthModalProps {
  isOpen: boolean
  mode: 'login' | 'register'
  onClose: () => void
  onSwitchMode: (mode: 'login' | 'register') => void
}

export function AuthModal({ isOpen, mode, onClose, onSwitchMode }: AuthModalProps) {
  const dispatch = useAppDispatch()
  const [login, { isLoading: loginLoading }] = useLoginMutation()
  const [register, { isLoading: registerLoading }] = useRegisterMutation()
  const [createHistory] = useCreateHistoryMutation()

  const loginForm = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  const registerForm = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { email: '', password: '', confirmPassword: '' },
  })

  if (!isOpen) return null

  const handleLogin = async (values: LoginFormValues) => {
    try {
      const localItems = getLocalHistory()
      const result = await login(values).unwrap()
      dispatch(setCredentials({ user: result.user, token: result.accessToken }))
      await completeSignIn(dispatch, localItems, createHistory)
      onClose()
    } catch {
      loginForm.setError('root', { message: 'Email or password is incorrect' })
    }
  }

  const handleRegister = async (values: RegisterFormValues) => {
    try {
      const localItems = getLocalHistory()
      const result = await register({
        email: values.email,
        password: values.password,
      }).unwrap()
      dispatch(setCredentials({ user: result.user, token: result.accessToken }))
      await completeSignIn(dispatch, localItems, createHistory)
      onClose()
    } catch {
      registerForm.setError('root', { message: 'Could not create account. Try a different email.' })
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="card w-full max-w-md p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-title"
      >
        <h2 id="auth-title" className="text-xl font-bold text-gray-900 dark:text-white">
          {mode === 'login' ? 'Sign in' : 'Create account'}
        </h2>
        <p className="mt-1 text-sm text-muted">
          {mode === 'login'
            ? 'Access your saved emails from any device'
            : 'Free to use — save your emails to the cloud'}
        </p>

        {mode === 'login' ? (
          <form onSubmit={loginForm.handleSubmit(handleLogin)} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium">Email</label>
              <input type="email" className="input-field" placeholder="you@email.com" {...loginForm.register('email')} />
              {loginForm.formState.errors.email && (
                <p className="mt-1 text-sm text-red-600">{loginForm.formState.errors.email.message}</p>
              )}
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">Password</label>
              <input type="password" className="input-field" {...loginForm.register('password')} />
              {loginForm.formState.errors.password && (
                <p className="mt-1 text-sm text-red-600">{loginForm.formState.errors.password.message}</p>
              )}
            </div>
            {loginForm.formState.errors.root && (
              <p className="text-sm text-red-600">{loginForm.formState.errors.root.message}</p>
            )}
            <Button type="submit" variant="gradient" loading={loginLoading} className="w-full" size="lg">
              Sign in
            </Button>
          </form>
        ) : (
          <form onSubmit={registerForm.handleSubmit(handleRegister)} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium">Email</label>
              <input type="email" className="input-field" placeholder="you@email.com" {...registerForm.register('email')} />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">Password</label>
              <input type="password" className="input-field" {...registerForm.register('password')} />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">Confirm password</label>
              <input type="password" className="input-field" {...registerForm.register('confirmPassword')} />
              {registerForm.formState.errors.confirmPassword && (
                <p className="mt-1 text-sm text-red-600">{registerForm.formState.errors.confirmPassword.message}</p>
              )}
            </div>
            {registerForm.formState.errors.root && (
              <p className="text-sm text-red-600">{registerForm.formState.errors.root.message}</p>
            )}
            <Button type="submit" variant="gradient" loading={registerLoading} className="w-full" size="lg">
              Create account
            </Button>
          </form>
        )}

        <p className="mt-6 text-center text-sm text-muted">
          {mode === 'login' ? 'New here?' : 'Already have an account?'}{' '}
          <button
            type="button"
            className="font-semibold text-primary hover:underline"
            onClick={() => onSwitchMode(mode === 'login' ? 'register' : 'login')}
          >
            {mode === 'login' ? 'Create account' : 'Sign in'}
          </button>
        </p>
      </div>
    </div>
  )
}
