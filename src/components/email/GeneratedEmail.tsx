import { useAppDispatch, useAppSelector } from '../../store/hooks'
import { useStreamingEmail } from '../../hooks/useStreamingEmail'
import {
  setEmailError,
} from '../../features/email/emailSlice'
import { saveToLocalHistory } from '../../services/historyStorage'
import { addLocalHistoryItem } from '../../features/history/historySlice'
import { useCreateHistoryMutation } from '../../features/history/historyApi'
import { useCopyToClipboard } from '../../hooks/useCopyToClipboard'
import { Button } from '../ui/Button'
import { EmailSkeleton } from '../ui/Skeleton'
import { CopyIcon, RefreshIcon } from '../icons/Icons'
import { formatEmailType, cn } from '../../utils/cn'

interface GeneratedEmailProps {
  variant?: 'inline' | 'reader'
}

export function GeneratedEmail({ variant = 'inline' }: GeneratedEmailProps) {
  const dispatch = useAppDispatch()
  const { generatedEmail, streamingContent, isStreaming, lastRequest, error } =
    useAppSelector((state) => state.email)
  const { isAuthenticated } = useAppSelector((state) => state.auth)
  const [createHistory] = useCreateHistoryMutation()
  const { streamEmail } = useStreamingEmail()
  const { copy, copied } = useCopyToClipboard()

  const isGenerating = isStreaming
  const displayContent = isStreaming ? streamingContent : null
  const isReader = variant === 'reader'

  const handleRegenerate = async () => {
    if (!lastRequest) return
    dispatch(setEmailError(null))

    try {
      const result = await streamEmail(lastRequest)
      if (!result) return

      const localItem = saveToLocalHistory({
        prompt: lastRequest.prompt,
        emailType: lastRequest.emailType,
        tone: lastRequest.tone,
        subject: result.subject,
        generatedEmail: result.emailBody,
        model: lastRequest.model,
      })
      dispatch(addLocalHistoryItem(localItem))

      if (isAuthenticated) {
        await createHistory({
          prompt: lastRequest.prompt,
          emailType: lastRequest.emailType,
          tone: lastRequest.tone,
          subject: result.subject,
          generatedEmail: result.emailBody,
          model: lastRequest.model,
        })
      }
    } catch {
      dispatch(setEmailError('Could not rewrite the email. Please try again.'))
    }
  }

  const handleCopy = () => {
    if (!generatedEmail) return
    const text = `Subject: ${generatedEmail.subject}\n\n${generatedEmail.emailBody}`
    copy(text)
  }

  if (isGenerating && !displayContent && !generatedEmail) {
    return (
      <div className={cn(isReader ? 'p-6' : 'card p-6')}>
        <p className="mb-4 text-sm font-medium text-primary">Writing your email...</p>
        <EmailSkeleton />
      </div>
    )
  }

  if (!generatedEmail && !displayContent && !error) {
    if (isReader) {
      return (
        <div className="flex min-h-[320px] items-center justify-center p-8 text-center">
          <p className="text-sm text-muted">Select an email from the list to read it here</p>
        </div>
      )
    }
    return null
  }

  if (error) {
    return (
      <div className="card border-red-200 bg-red-50 p-6 dark:border-red-900 dark:bg-red-950/40">
        <p className="font-medium text-red-700 dark:text-red-400">Something went wrong</p>
        <p className="mt-1 text-sm text-red-600 dark:text-red-300">{error}</p>
      </div>
    )
  }

  if (displayContent && isStreaming) {
    let parsed: { subject?: string; emailBody?: string } = {}
    try {
      parsed = JSON.parse(displayContent)
    } catch {
      // partial JSON during stream
    }

    return (
      <div className={cn(isReader ? 'p-6' : 'card p-6')}>
        <p className="mb-4 flex items-center gap-2 text-sm font-medium text-primary">
          <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
          Writing...
        </p>
        <pre className="whitespace-pre-wrap font-sans text-base leading-relaxed text-gray-700 dark:text-gray-300">
          {parsed.subject ? `Subject: ${parsed.subject}\n\n${parsed.emailBody ?? ''}` : displayContent}
        </pre>
      </div>
    )
  }

  if (!generatedEmail) return null

  return (
    <div className={cn(isReader ? 'p-6' : 'card p-6 sm:p-8')}>
      {!isReader && (
        <div className="mb-4 flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-green-100 text-xs text-green-700 dark:bg-green-900/40 dark:text-green-400">
            ✓
          </span>
          <p className="text-sm font-semibold text-gray-900 dark:text-white">Your email is ready</p>
        </div>
      )}

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <span className="rounded-lg bg-primary-muted px-2.5 py-1 text-xs font-medium text-primary dark:bg-primary/15">
            {formatEmailType(generatedEmail.emailType)}
          </span>
          <span className="rounded-lg bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-400">
            {generatedEmail.tone}
          </span>
        </div>
        <div className="flex gap-2">
          <Button variant="gradient" size="sm" onClick={handleCopy}>
            <CopyIcon />
            {copied ? 'Copied!' : 'Copy email'}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={handleRegenerate}
            loading={isStreaming}
            disabled={!lastRequest}
          >
            <RefreshIcon />
            Try again
          </Button>
        </div>
      </div>

      <article className="rounded-xl border border-border bg-gray-50/50 p-5 dark:border-gray-800 dark:bg-gray-900/50">
        <p className="text-xs font-medium text-muted">Subject</p>
        <h3 className="mt-1 text-lg font-semibold leading-snug text-gray-900 dark:text-white">
          {generatedEmail.subject}
        </h3>
        <div className="mt-5 border-t border-border pt-5 dark:border-gray-800">
          <p className="whitespace-pre-wrap text-base leading-[1.7] text-gray-700 dark:text-gray-300">
            {generatedEmail.emailBody}
          </p>
        </div>
      </article>
    </div>
  )
}
