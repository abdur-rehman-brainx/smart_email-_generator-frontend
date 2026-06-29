import { createContext, useContext } from 'react'
import { PROMPT_TEMPLATES } from '../../constants/prompts.constants'

export type EmailFormContextValue = {
  activeTemplateId?: string
  onTemplateSelect: (template: (typeof PROMPT_TEMPLATES)[number]) => void
  isLoading: boolean
  isStreaming: boolean
  onSubmit: () => void
  onNewChat: () => void
  hasThread: boolean
  promptInputRef: React.RefObject<HTMLTextAreaElement | null>
}

export const EmailFormContext = createContext<EmailFormContextValue | null>(null)

export function useEmailFormContext() {
  const ctx = useContext(EmailFormContext)
  if (!ctx) throw new Error('EmailForm components must be used within EmailForm')
  return ctx
}
