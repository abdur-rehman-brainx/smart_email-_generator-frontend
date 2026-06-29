import { useVoiceInput } from '../../hooks/useVoiceInput'
import { Button } from '../ui/Button'

interface VoiceInputProps {
  onTranscript: (text: string) => void
}

export function VoiceInput({ onTranscript }: VoiceInputProps) {
  const { isListening, liveTranscript, isSupported, startListening, stopListening } =
    useVoiceInput(onTranscript)

  if (!isSupported) return null

  return (
    <div className="space-y-2 rounded-xl border border-border bg-white p-3 dark:border-gray-700 dark:bg-gray-900">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-gray-900 dark:text-white">Voice input</p>
          <p className="text-xs text-muted">Speak instead of typing</p>
        </div>
        {!isListening ? (
          <Button type="button" variant="secondary" size="sm" onClick={startListening}>
            Start
          </Button>
        ) : (
          <Button type="button" variant="danger" size="sm" onClick={stopListening}>
            Stop
          </Button>
        )}
      </div>
      {isListening && (
        <p className="text-sm text-muted">{liveTranscript || 'Listening...'}</p>
      )}
    </div>
  )
}
