export type EmailType =
  | 'professional'
  | 'business'
  | 'job_application'
  | 'follow_up'
  | 'customer_support'
  | 'complaint'
  | 'thank_you'
  | 'meeting_request'
  | 'custom'

export type Tone =
  | 'formal'
  | 'casual'
  | 'friendly'
  | 'professional'
  | 'persuasive'
  | 'apologetic'

export type AiModel = 'gpt-4o-mini'

export interface ContextMessage {
  role: 'user' | 'assistant'
  content: string
}

export interface GenerateEmailRequest {
  prompt: string
  emailType: EmailType
  tone: Tone
  model: AiModel
  useFewShot?: boolean
  threadId?: string
  contextMessages?: ContextMessage[]
}

export interface GeneratedEmail {
  subject: string
  emailBody: string
  tone: Tone
  emailType: EmailType
  usage?: {
    promptTokens: number
    completionTokens: number
    totalTokens: number
  }
}

export interface ThreadMessage {
  role: 'user' | 'assistant'
  prompt?: string
  subject?: string
  emailBody?: string
  createdAt: string
}

export interface HistoryItem {
  id: string
  prompt: string
  emailType: EmailType
  tone: Tone
  subject: string
  generatedEmail: string
  model: AiModel
  threadId?: string
  createdAt: string
}

export interface ThreadSummary {
  threadId: string
  title: string
  emailType: EmailType
  tone: Tone
  messageCount: number
  latestSubject: string
  latestPreview: string
  updatedAt: string
  createdAt: string
}

export interface User {
  id: string
  email: string
}

export interface AuthResponse {
  accessToken: string
  user: User
}
