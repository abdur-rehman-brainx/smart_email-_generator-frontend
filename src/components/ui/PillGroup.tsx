import { cn } from '../../utils/cn'

interface PillGroupProps {
  label?: string
  options: readonly { value: string; label: string }[]
  value: string
  onChange: (value: string) => void
}

export function PillGroup({ label, options, value, onChange }: PillGroupProps) {
  return (
    <div className="flex flex-col gap-2">
      {label && (
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</span>
      )}
      <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
        {options.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={cn(
              'pill text-center sm:text-left',
              value === opt.value
                ? 'pill-active'
                : 'text-gray-600 hover:border-primary/30 dark:text-gray-400',
            )}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  )
}
