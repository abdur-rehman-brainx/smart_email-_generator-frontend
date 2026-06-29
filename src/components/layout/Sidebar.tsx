import { NavLink } from 'react-router-dom'
import { SparkleIcon, WriteIcon, EmailsIcon, AccountIcon } from '../icons/Icons'
import { cn } from '../../utils/cn'

const navItems = [
  { to: '/', label: 'Write', icon: WriteIcon, end: true },
  { to: '/emails', label: 'My Emails', icon: EmailsIcon },
  { to: '/settings', label: 'Settings', icon: AccountIcon },
]

export function Sidebar() {
  return (
    <aside className="hidden w-56 shrink-0 flex-col border-r border-border bg-surface lg:flex dark:border-gray-800 dark:bg-surface-dark">
      <div className="flex items-center gap-2.5 px-5 py-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white">
          <SparkleIcon className="h-4 w-4" />
        </div>
        <span className="text-sm font-bold text-gray-900 dark:text-white">Smart Email</span>
      </div>

      <nav className="flex-1 space-y-0.5 px-3">
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary-muted text-primary dark:bg-primary/15'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800',
              )
            }
          >
            <Icon className="h-5 w-5 shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}

export function MobileNav() {
  return (
    <nav className="fixed right-0 bottom-0 left-0 z-40 border-t border-border bg-surface lg:hidden dark:border-gray-800 dark:bg-surface-dark">
      <div className="flex items-stretch justify-around">
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              cn(
                'flex flex-1 flex-col items-center gap-1 py-3 text-[11px] font-medium transition-colors',
                isActive ? 'text-primary' : 'text-muted',
              )
            }
          >
            <Icon className="h-5 w-5" />
            {label}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
