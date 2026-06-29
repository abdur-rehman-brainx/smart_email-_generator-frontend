import { ErrorBoundary } from '../components/ui/ErrorBoundary'
import { EmailForm, EmailFormSettings, EmailFormInput } from '../components/email/EmailForm'
import { ChatThread } from '../components/email/ChatThread'
import { useAppSelector } from '../store/hooks'

export function WritePage() {
  const { threadMessages, isStreaming, activeThreadId } = useAppSelector(
    (state) => state.email,
  )
  const hasConversation =
    threadMessages.length > 0 || isStreaming || Boolean(activeThreadId)

  return (
    <ErrorBoundary>
      <EmailForm>
        <div className="page-enter -mx-4 flex h-[calc(100dvh-3.5rem-4.5rem)] flex-col sm:-mx-8 lg:mx-auto lg:h-[calc(100dvh-3.5rem-3rem)] lg:max-w-3xl">
          <div className="shrink-0 px-4 pt-0 sm:px-8 lg:px-0">
            {!hasConversation && (
              <header className="mb-6 text-center">
                <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl dark:text-white">
                  Write an email in seconds
                </h1>
                <p className="mx-auto mt-2 max-w-md text-base text-muted">
                  Chat to draft and refine emails. Follow-up messages use your recent conversation for context.
                </p>
              </header>
            )}

            <div className={hasConversation ? 'mb-4' : 'card p-6 sm:p-8'}>
              <EmailFormSettings />
            </div>
          </div>

          <div className="custom-scroll min-h-0 flex-1 overflow-y-auto px-4 pb-4 sm:px-8 lg:px-0">
            <ChatThread />
          </div>

          <div className="shrink-0 px-4 pt-4 pb-4 sm:px-8 lg:px-0">
            <EmailFormInput />
          </div>
        </div>
      </EmailForm>
    </ErrorBoundary>
  )
}
