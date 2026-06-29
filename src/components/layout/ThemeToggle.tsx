import { useTheme } from '../../hooks/useTheme'
import { Button } from '../ui/Button'

export function ThemeToggle() {
  const { toggleTheme } = useTheme()

  return (
    <Button variant="ghost" size="sm" onClick={toggleTheme} aria-label="Toggle theme">
      <span className="dark:hidden">🌙</span>
      <span className="hidden dark:inline">☀️</span>
    </Button>
  )
}
