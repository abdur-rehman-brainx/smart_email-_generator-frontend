import { useState } from 'react'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { signOutUser } from '../features/session/sessionActions'
import { useTheme } from '../hooks/useTheme'
import { useHistoryItems } from '../hooks/useHistoryItems'
import { ErrorBoundary } from '../components/ui/ErrorBoundary'
import { Button } from '../components/ui/Button'
import { AuthModal } from '../components/auth/AuthModal'
import { Toggle } from '../components/ui/Toggle'

export function SettingsPage() {
  const dispatch = useAppDispatch()
  const { isAuthenticated, user } = useAppSelector((state) => state.auth)
  const { resolvedTheme, setTheme } = useTheme()
  const { threads } = useHistoryItems()
  const [authOpen, setAuthOpen] = useState(false)
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login')

  return (
    <ErrorBoundary>
      <div className="page-enter mx-auto max-w-xl">
        <header className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Settings</h1>
          <p className="mt-1 text-sm text-muted">Account and app preferences</p>
        </header>

        <div className="space-y-4">
          <section className="card p-6">
            <h2 className="text-sm font-semibold text-gray-900 dark:text-white">Your account</h2>
            {isAuthenticated ? (
              <div className="mt-4 flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-lg font-bold text-white">
                  {user?.email?.[0]?.toUpperCase() ?? 'U'}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-gray-900 dark:text-white">{user?.email}</p>
                  <p className="text-sm text-muted">{threads.length} conversations saved to cloud</p>
                </div>
                <Button variant="ghost" size="sm" onClick={() => signOutUser(dispatch)}>
                  Sign out
                </Button>
              </div>
            ) : (
              <div className="mt-4">
                <p className="text-sm leading-relaxed text-muted">
                  Sign in to save emails across devices. Without an account, emails are stored only in this browser.
                </p>
                <div className="mt-4 flex gap-3">
                  <Button
                    variant="secondary"
                    onClick={() => { setAuthMode('login'); setAuthOpen(true) }}
                  >
                    Sign in
                  </Button>
                  <Button
                    variant="gradient"
                    onClick={() => { setAuthMode('register'); setAuthOpen(true) }}
                  >
                    Create account
                  </Button>
                </div>
              </div>
            )}
          </section>

          <section className="card p-6">
            <h2 className="text-sm font-semibold text-gray-900 dark:text-white">Appearance</h2>
            <div className="mt-4">
              <Toggle
                label="Dark mode"
                checked={resolvedTheme === 'dark'}
                onChange={(checked) => setTheme(checked ? 'dark' : 'light')}
              />
            </div>
          </section>

          <section className="card p-6">
            <h2 className="text-sm font-semibold text-gray-900 dark:text-white">Storage</h2>
            <p className="mt-2 text-sm text-muted">
              {isAuthenticated
                ? 'Your conversations are synced to your account and available on any device.'
                : 'Conversations are saved locally in this browser. Sign in to enable cloud sync.'}
            </p>
          </section>
        </div>
      </div>

      <AuthModal
        isOpen={authOpen}
        mode={authMode}
        onClose={() => setAuthOpen(false)}
        onSwitchMode={setAuthMode}
      />
    </ErrorBoundary>
  )
}
