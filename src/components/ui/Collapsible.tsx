import { useState } from 'react'
import { cn } from '../../utils/cn'

interface CollapsibleProps {
  label: string
  children: React.ReactNode
  defaultOpen?: boolean
}

export function Collapsible({ label, children, defaultOpen = false }: CollapsibleProps) {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <div className="rounded-xl border border-border bg-gray-50/80 dark:border-gray-700 dark:bg-gray-800/30">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-300"
        aria-expanded={open}
      >
        {label}
        <svg
          className={cn('h-4 w-4 text-muted transition-transform', open && 'rotate-180')}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {open && <div className="space-y-4 border-t border-border px-4 py-4 dark:border-gray-700">{children}</div>}
    </div>
  )
}
