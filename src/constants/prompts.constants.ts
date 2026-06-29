export const PROMPT_TEMPLATES = [
  {
    id: 'job-application',
    title: 'Job Application',
    description: 'Introduce yourself and express interest in an open role',
    icon: '💼',
    prompt:
      'Write a professional job application email for a software engineer position. Mention my 5 years of experience, enthusiasm for the company mission, and attach my resume.',
    emailType: 'job_application' as const,
    tone: 'professional' as const,
  },
  {
    id: 'follow-up',
    title: 'Follow Up',
    description: 'Politely follow up after a meeting or interview',
    icon: '🔄',
    prompt:
      'Write a friendly follow-up email after a job interview. Thank them for their time, reiterate my interest, and ask about next steps.',
    emailType: 'follow_up' as const,
    tone: 'friendly' as const,
  },
  {
    id: 'meeting-request',
    title: 'Meeting Request',
    description: 'Schedule a call or in-person meeting',
    icon: '📅',
    prompt:
      'Write a professional email requesting a 30-minute meeting to discuss a potential partnership. Suggest next Tuesday or Wednesday afternoon.',
    emailType: 'meeting_request' as const,
    tone: 'formal' as const,
  },
  {
    id: 'thank-you',
    title: 'Thank You',
    description: 'Express gratitude after receiving help or a gift',
    icon: '🙏',
    prompt:
      'Write a warm thank-you email to a colleague who helped me complete an important project ahead of deadline.',
    emailType: 'thank_you' as const,
    tone: 'friendly' as const,
  },
  {
    id: 'customer-support',
    title: 'Customer Support',
    description: 'Respond to a customer inquiry with empathy',
    icon: '💬',
    prompt:
      'Write a customer support email apologizing for a delayed shipment and offering a 15% discount on their next order.',
    emailType: 'customer_support' as const,
    tone: 'apologetic' as const,
  },
  {
    id: 'complaint',
    title: 'Complaint',
    description: 'Address an issue professionally and firmly',
    icon: '⚠️',
    prompt:
      'Write a professional complaint email about a defective product received. Request a full refund or replacement within 7 days.',
    emailType: 'complaint' as const,
    tone: 'formal' as const,
  },
] as const
