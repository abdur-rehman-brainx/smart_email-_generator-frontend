export const EMAIL_TYPES = [
  { value: 'professional', label: 'Professional' },
  { value: 'business', label: 'Business' },
  { value: 'job_application', label: 'Job Application' },
  { value: 'follow_up', label: 'Follow Up' },
  { value: 'customer_support', label: 'Customer Support' },
  { value: 'complaint', label: 'Complaint' },
  { value: 'thank_you', label: 'Thank You' },
  { value: 'meeting_request', label: 'Meeting Request' },
  { value: 'custom', label: 'Custom' },
] as const

export const TONES = [
  { value: 'formal', label: 'Formal' },
  { value: 'casual', label: 'Casual' },
  { value: 'friendly', label: 'Friendly' },
  { value: 'professional', label: 'Professional' },
  { value: 'persuasive', label: 'Persuasive' },
  { value: 'apologetic', label: 'Apologetic' },
] as const

export const QUICK_TONES = TONES.slice(0, 4)

export const MODELS = [
  { value: 'gpt-4o-mini', label: 'ChatGPT (gpt-4o-mini)' },
] as const

export const HISTORY_STORAGE_KEY = 'smart-email-history'
export const HISTORY_MAX_ITEMS = 50
export const AUTH_TOKEN_KEY = 'smart-email-token'
