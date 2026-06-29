import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useForm, FormProvider, useFormContext } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { EMAIL_TYPES, QUICK_TONES, TONES } from '../../constants/email.constants'
import {
  emailFormSchema,
  type EmailFormValues,
} from '../../types/schemas/email.schema'
import { useAppDispatch } from '../../store/hooks'
import {
  appendThreadMessage,
  setActiveThreadId,
  setEmailError,
  setLastRequest,
  setThreadMessages,
  startNewThread,
} from '../../features/email/emailSlice'
import { useStreamingEmail } from '../../hooks/useStreamingEmail'
import {
  getLocalThreadHistoryItems,
  saveToLocalHistory,
} from '../../services/historyStorage'
import { addLocalHistoryItem } from '../../features/history/historySlice'
import {
  useCreateHistoryMutation,
  useLazyGetThreadMessagesQuery,
} from '../../features/history/historyApi'
import { useAppSelector } from '../../store/hooks'
import { Button } from '../ui/Button'
import { Select } from '../ui/Select'
import { PillGroup } from '../ui/PillGroup'
import { QuickTemplates } from './QuickTemplates'
import { EmailFormContext, useEmailFormContext, type EmailFormContextValue } from './EmailFormContext'
import { EmailsIcon } from '../icons/Icons'
import { cn } from '../../utils/cn'
import { PROMPT_TEMPLATES } from '../../constants/prompts.constants'
import type { GenerateEmailRequest } from '../../types/email.types'
import {
  buildContextMessages,
  historyToThreadMessages,
} from '../../utils/threadUtils'

interface EmailFormProps {
  onGenerated?: () => void
  children?: React.ReactNode
}

interface LocationState {
  prompt?: string
  emailType?: EmailFormValues['emailType']
  tone?: EmailFormValues['tone']
  threadId?: string
}

export { useEmailFormContext } from './EmailFormContext'

export function EmailForm({ onGenerated, children }: EmailFormProps) {
  const location = useLocation()
  const navigate = useNavigate()
  const templateState = (location.state as LocationState | null) ?? {}
  const dispatch = useAppDispatch()
  const { isAuthenticated } = useAppSelector((state) => state.auth)
  const { isStreaming, activeThreadId, threadMessages } = useAppSelector(
    (state) => state.email,
  )
  const [createHistory] = useCreateHistoryMutation()
  const [fetchThreadMessages] = useLazyGetThreadMessagesQuery()
  const { streamEmail } = useStreamingEmail()
  const [activeTemplateId, setActiveTemplateId] = useState<string | undefined>()
  const promptInputRef = useRef<HTMLTextAreaElement | null>(null)

  const methods = useForm<EmailFormValues>({
    resolver: zodResolver(emailFormSchema),
    defaultValues: {
      prompt: templateState.prompt ?? '',
      emailType: templateState.emailType ?? 'professional',
      tone: templateState.tone ?? 'professional',
      model: 'gpt-4o-mini',
    },
  })

  const { setValue, handleSubmit, reset } = methods

  useEffect(() => {
    const loadThread = async (threadId: string) => {
      dispatch(setActiveThreadId(threadId))

      if (isAuthenticated) {
        try {
          const items = await fetchThreadMessages(threadId).unwrap()
          dispatch(setThreadMessages(historyToThreadMessages(items)))
        } catch {
          dispatch(setEmailError('Could not load conversation history'))
        }
        return
      }

      const localItems = getLocalThreadHistoryItems(threadId)
      dispatch(setThreadMessages(historyToThreadMessages(localItems)))
    }

    if (templateState.threadId) {
      loadThread(templateState.threadId)
      navigate(location.pathname, { replace: true, state: null })
    }
  }, [
    templateState.threadId,
    isAuthenticated,
    dispatch,
    fetchThreadMessages,
    navigate,
    location.pathname,
  ])

  const handleTemplateSelect = (template: (typeof PROMPT_TEMPLATES)[number]) => {
    setActiveTemplateId(template.id)
    setValue('prompt', template.prompt)
    setValue('emailType', template.emailType)
    setValue('tone', template.tone)

    setTimeout(() => {
      promptInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
      promptInputRef.current?.focus()
    }, 50)
  }

  const handleNewChat = () => {
    dispatch(startNewThread())
    setActiveTemplateId(undefined)
    reset({
      prompt: '',
      emailType: 'professional',
      tone: 'professional',
      model: 'gpt-4o-mini',
    })
  }

  const saveHistory = async (
    request: GenerateEmailRequest,
    result: {
      subject: string
      emailBody: string
      usage?: { promptTokens?: number; completionTokens?: number }
    },
    threadId?: string,
  ) => {
    const resolvedThreadId = threadId ?? activeThreadId ?? crypto.randomUUID()

    const localItem = saveToLocalHistory({
      prompt: request.prompt,
      emailType: request.emailType,
      tone: request.tone,
      subject: result.subject,
      generatedEmail: result.emailBody,
      model: request.model,
      threadId: resolvedThreadId,
    })
    dispatch(addLocalHistoryItem(localItem))

    if (!activeThreadId) {
      dispatch(setActiveThreadId(resolvedThreadId))
    }

    if (isAuthenticated) {
      try {
        const saved = await createHistory({
          prompt: request.prompt,
          emailType: request.emailType,
          tone: request.tone,
          subject: result.subject,
          generatedEmail: result.emailBody,
          model: request.model,
          threadId: activeThreadId ?? undefined,
          promptTokens: result.usage?.promptTokens,
          completionTokens: result.usage?.completionTokens,
        }).unwrap()

        if (saved.threadId && saved.threadId !== activeThreadId) {
          dispatch(setActiveThreadId(saved.threadId))
        }
      } catch {
        // local history already saved
      }
    }

    return resolvedThreadId
  }

  const onSubmit = async (values: EmailFormValues) => {
    dispatch(setEmailError(null))

    const request: GenerateEmailRequest = {
      prompt: values.prompt,
      emailType: values.emailType,
      tone: values.tone,
      model: values.model,
    }

    if (activeThreadId) {
      request.threadId = activeThreadId
    }

    if (threadMessages.length > 0) {
      request.contextMessages = buildContextMessages(threadMessages)
    }

    dispatch(setLastRequest(request))

    dispatch(
      appendThreadMessage({
        role: 'user',
        prompt: values.prompt,
        createdAt: new Date().toISOString(),
      }),
    )

    try {
      const result = await streamEmail(request)
      if (!result) return

      dispatch(
        appendThreadMessage({
          role: 'assistant',
          subject: result.subject,
          emailBody: result.emailBody,
          createdAt: new Date().toISOString(),
        }),
      )

      if (result.subject !== 'Email assistance only') {
        await saveHistory(request, result, request.threadId)
      }
      reset({
        ...values,
        prompt: '',
      })
      onGenerated?.()
    } catch (error) {
      const message =
        error && typeof error === 'object' && 'data' in error
          ? String((error as { data: { message?: string } }).data?.message ?? 'Generation failed')
          : 'Failed to generate email'
      dispatch(setEmailError(message))
    }
  }

  const contextValue: EmailFormContextValue = {
    activeTemplateId,
    onTemplateSelect: handleTemplateSelect,
    isLoading: isStreaming,
    isStreaming,
    onSubmit: handleSubmit(onSubmit),
    onNewChat: handleNewChat,
    hasThread: Boolean(activeThreadId || threadMessages.length > 0),
    promptInputRef,
  }

  return (
    <FormProvider {...methods}>
      <EmailFormContext.Provider value={contextValue}>
        {children ?? <EmailFormDefault />}
      </EmailFormContext.Provider>
    </FormProvider>
  )
}

export function EmailFormSettings() {
  const { activeTemplateId, onTemplateSelect, onNewChat, hasThread } =
    useEmailFormContext()
  const { register, watch, setValue } = useFormContext<EmailFormValues>()
  const tone = watch('tone')
  const emailType = watch('emailType')
  const showExtendedTones = !QUICK_TONES.some((t) => t.value === tone)
  const [expanded, setExpanded] = useState(!hasThread)

  useEffect(() => {
    setExpanded(!hasThread)
  }, [hasThread])

  const purposeLabel =
    EMAIL_TYPES.find((t) => t.value === emailType)?.label ?? emailType
  const toneLabel = TONES.find((t) => t.value === tone)?.label ?? tone

  if (hasThread && !expanded) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="rounded-lg bg-primary-muted px-2.5 py-1 text-xs font-medium text-primary dark:bg-primary/15">
            {purposeLabel}
          </span>
          <span className="rounded-lg bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-400">
            {toneLabel}
          </span>
        </div>
        <div className="flex shrink-0 gap-2">
          <Button type="button" variant="ghost" size="sm" onClick={() => setExpanded(true)}>
            Edit settings
          </Button>
          <Button type="button" variant="secondary" size="sm" onClick={onNewChat}>
            New Email
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-gray-900 dark:text-white">
          Email settings
        </p>
        <div className="flex shrink-0 gap-2">
          {hasThread && (
            <>
              <Button type="button" variant="ghost" size="sm" onClick={() => setExpanded(false)}>
                Collapse
              </Button>
              <Button type="button" variant="secondary" size="sm" onClick={onNewChat}>
                New Email
              </Button>
            </>
          )}
        </div>
      </div>

      <QuickTemplates onSelect={onTemplateSelect} activeId={activeTemplateId} />

      <section>
        <p className="mb-3 text-sm font-semibold text-gray-900 dark:text-white">
          Choose a tone
        </p>
        <PillGroup
          options={QUICK_TONES}
          value={tone}
          onChange={(value) => setValue('tone', value as EmailFormValues['tone'])}
        />
        {showExtendedTones && (
          <p className="mt-2 text-xs text-muted">
            Selected: {toneLabel}
          </p>
        )}
      </section>

      <Select label="Email purpose" options={[...EMAIL_TYPES]} {...register('emailType')} />
    </div>
  )
}

export function EmailFormInput() {
  const { isLoading, isStreaming, onSubmit, hasThread, promptInputRef } =
    useEmailFormContext()
  const { register, watch, formState: { errors } } = useFormContext<EmailFormValues>()
  const prompt = watch('prompt')
  const { ref: registerRef, ...promptField } = register('prompt')

  const canSend = Boolean(prompt?.trim()) && !isLoading && !isStreaming

  const resizeTextarea = (el: HTMLTextAreaElement | null) => {
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`
  }

  useEffect(() => {
    resizeTextarea(promptInputRef.current)
  }, [prompt, promptInputRef])

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit()
      }}
      className="mx-auto w-full"
    >
      <div
        className={cn(
          'relative flex items-end rounded-[26px] border bg-white shadow-[0_2px_16px_rgba(0,0,0,0.06)] transition-shadow focus-within:shadow-[0_2px_20px_rgba(123,97,255,0.12)]',
          'border-border dark:border-gray-700 dark:bg-gray-800/90 dark:shadow-none dark:focus-within:border-primary/40',
        )}
      >
        <textarea
          id="prompt"
          rows={1}
          aria-label="Message"
          placeholder={
            hasThread
              ? 'Follow up to refine your email...'
              : 'Describe the email you want to write (email topics only)...'
          }
          className="max-h-[200px] min-h-[52px] flex-1 resize-none bg-transparent px-4 py-3.5 pr-14 text-base leading-relaxed text-gray-900 placeholder:text-muted focus:outline-none dark:text-gray-100"
          ref={(el) => {
            registerRef(el)
            promptInputRef.current = el
            resizeTextarea(el)
          }}
          {...promptField}
          onInput={(e) => resizeTextarea(e.currentTarget)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              if (canSend) onSubmit()
            }
          }}
        />

        <button
          type="submit"
          disabled={!canSend}
          aria-label={hasThread ? 'Send message' : 'Generate email'}
          className={cn(
            'absolute right-2.5 bottom-2.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-all',
            canSend
              ? 'bg-primary text-white hover:bg-primary-dark active:scale-95'
              : 'cursor-not-allowed bg-gray-200 text-gray-400 dark:bg-gray-700 dark:text-gray-500',
          )}
        >
          {isLoading || isStreaming ? (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
          ) : (
            <EmailsIcon className="h-4 w-4" />
          )}
        </button>
      </div>

      {errors.prompt && (
        <p className="mt-2 px-1 text-sm text-red-600">{errors.prompt.message}</p>
      )}
      <p className="mt-2 text-center text-xs text-muted">
        Enter to send · Shift + Enter for new line
      </p>
    </form>
  )
}

function EmailFormDefault() {
  return (
    <div className="space-y-6">
      <EmailFormSettings />
      <EmailFormInput />
    </div>
  )
}
