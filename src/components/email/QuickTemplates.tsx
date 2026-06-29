import { PROMPT_TEMPLATES } from '../../constants/prompts.constants'
import { cn } from '../../utils/cn'

interface QuickTemplatesProps {
  onSelect: (template: (typeof PROMPT_TEMPLATES)[number]) => void
  activeId?: string
}

export function QuickTemplates({ onSelect, activeId }: QuickTemplatesProps) {
  return (
    <div>
      <p className="mb-2.5 text-sm font-medium text-gray-700 dark:text-gray-300">
        Quick start
      </p>
      <div className="flex flex-wrap gap-2">
        {PROMPT_TEMPLATES.map((template) => (
          <button
            key={template.id}
            type="button"
            onClick={() => onSelect(template)}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm transition-colors',
              activeId === template.id
                ? 'border-primary bg-primary-muted font-medium text-primary dark:bg-primary/20'
                : 'border-border bg-white text-gray-600 hover:border-primary/40 hover:text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:text-gray-200',
            )}
          >
            <span aria-hidden>{template.icon}</span>
            {template.title}
          </button>
        ))}
      </div>
    </div>
  )
}
