import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import { signOutUser } from '../../features/session/sessionActions'
import { ThemeToggle } from './ThemeToggle'
import { Button } from '../ui/Button'
import { AuthModal } from '../auth/AuthModal'
import { SparkleIcon } from '../icons/Icons'

export function TopBar() {
  const dispatch = useAppDispatch()
  const { isAuthenticated, user } = useAppSelector((state) => state.auth)
  const [authOpen, setAuthOpen] = useState(false)
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login')

  const openAuth = (mode: 'login' | 'register') => {
    setAuthMode(mode)
    setAuthOpen(true)
  }

  return (
    <>
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-surface px-4 lg:hidden dark:border-gray-800 dark:bg-surface-dark">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white">
            <SparkleIcon className="h-4 w-4" />
          </div>
          <span className="text-sm font-bold">Smart Email</span>
        </Link>
        <div className="flex items-center gap-1">
          <ThemeToggle />
          {!isAuthenticated && (
            <Button variant="primary" size="sm" onClick={() => openAuth('login')}>
              Sign in
            </Button>
          )}
        </div>
      </header>

      <header className="sticky top-0 z-30 hidden h-14 shrink-0 items-center justify-end gap-2 border-b border-border bg-surface px-8 lg:flex dark:border-gray-800 dark:bg-surface-dark">
        <ThemeToggle />
        {isAuthenticated ? (
          <>
            <span className="max-w-[180px] truncate text-sm text-muted">{user?.email}</span>
            <Button variant="ghost" size="sm" onClick={() => signOutUser(dispatch)}>
              Sign out
            </Button>
          </>
        ) : (
          <Button variant="ghost" size="sm" onClick={() => openAuth('login')}>
            Sign in
          </Button>
        )}
      </header>

      <AuthModal
        isOpen={authOpen}
        mode={authMode}
        onClose={() => setAuthOpen(false)}
        onSwitchMode={setAuthMode}
      />
    </>
  )
}
