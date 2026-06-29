import { z } from 'zod'

export const emailFormSchema = z.object({
  prompt: z.string().min(10, 'Prompt must be at least 10 characters'),
  emailType: z.enum([
    'professional',
    'business',
    'job_application',
    'follow_up',
    'customer_support',
    'complaint',
    'thank_you',
    'meeting_request',
    'custom',
  ]),
  tone: z.enum([
    'formal',
    'casual',
    'friendly',
    'professional',
    'persuasive',
    'apologetic',
  ]),
  model: z.enum(['gpt-4o-mini']),
})

export type EmailFormValues = z.infer<typeof emailFormSchema>

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

export type LoginFormValues = z.infer<typeof loginSchema>

export const registerSchema = loginSchema
  .extend({
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

export type RegisterFormValues = z.infer<typeof registerSchema>
