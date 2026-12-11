import { z } from 'zod';

import { emailSchema } from './auth';

/**
 * The office's receipt signatory (report 9). The name and position print in the
 * closing block of every new OVPCASSS-F-013. Once a receipt PDF has been
 * rendered it is never rewritten, so a change here reaches only receipts issued
 * after it.
 */
export const DEFAULT_RECEIPT_SIGNATORY = {
  name: 'DR. LINCOLN V. TAN',
  title: 'VPCASSS',
} as const;

export const receiptSignatorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Enter the name that signs the receipt.')
    .max(80, 'Keep the name under 80 characters.'),
  title: z
    .string()
    .trim()
    .min(1, 'Enter the position under the name.')
    .max(80, 'Keep the position under 80 characters.'),
});
export type ReceiptSignatory = z.infer<typeof receiptSignatorySchema>;

export const receiptSignatoryResponseSchema = z.object({ signatory: receiptSignatorySchema });
export type ReceiptSignatoryResponse = z.infer<typeof receiptSignatoryResponseSchema>;

/**
 * The sender outbound mail is built from. The administrator's saved row wins
 * over the Worker variables `EMAIL_FROM` and `EMAIL_API_KEY`; a blank key on
 * the form keeps the key that is already saved.
 */
export const emailSenderSchema = z.object({
  from: z
    .string()
    .trim()
    .min(3, 'Enter the sending address.')
    .max(200, 'Keep the sending address under 200 characters.'),
  /** Absent only on a half-saved row, which the resolver ignores. */
  apiKey: z.string().trim().min(1).max(400).optional(),
});
export type EmailSender = z.infer<typeof emailSenderSchema>;

export const emailSenderInputSchema = z.object({
  from: z
    .string()
    .trim()
    .min(3, 'Enter the sending address.')
    .max(200, 'Keep the sending address under 200 characters.')
    .refine((value) => value.includes('@'), 'Enter a sending address with an @.'),
  /** Blank leaves the saved key in place. */
  apiKey: z.string().trim().max(400, 'Keep the API key under 400 characters.').optional(),
});
export type EmailSenderInput = z.infer<typeof emailSenderInputSchema>;

/** The adapters the Worker can select; `console` prints instead of delivering. */
export const EMAIL_PROVIDER_KINDS = ['brevo', 'resend', 'cloudflare', 'console'] as const;

export const emailSenderResponseSchema = z.object({
  from: z.string(),
  apiKeySet: z.boolean(),
  /** Last four characters of the key in use, or empty when none is set. */
  apiKeyHint: z.string(),
  /** Which store the values in effect are read from. */
  source: z.enum(['database', 'environment']),
  /**
   * The adapter the deployment selects (a Worker variable, not a setting here).
   * Only a real provider reads the saved key: `console` prints every message, so
   * the page names it instead of letting a test message look broken.
   */
  provider: z.enum(EMAIL_PROVIDER_KINDS),
});
export type EmailSenderResponse = z.infer<typeof emailSenderResponseSchema>;

/**
 * The variables page's test message (email spec §9.6). One address, sent through
 * the saved sending address and key, so a replacement key is proven before the
 * next workflow transition depends on it.
 */
export const emailTestInputSchema = z.object({
  to: z.preprocess((value) => (typeof value === 'string' ? value.trim() : value), emailSchema),
});
export type EmailTestInput = z.infer<typeof emailTestInputSchema>;

/** `provider` names the adapter that carried the test, so the page can say which. */
export const emailTestResponseSchema = z.object({
  to: z.string(),
  provider: z.enum(EMAIL_PROVIDER_KINDS),
});
export type EmailTestResponse = z.infer<typeof emailTestResponseSchema>;

/**
 * Data Privacy Act (RA 10173) notice shown before a user creates or edits a
 * Post-Activity Report. Administrators may update the copy in Profile; bumping
 * `version` (via `requireReconsent`) prompts every account to consent again.
 */
export const DEFAULT_PRIVACY_NOTICE = {
  title: 'Data Privacy Act Notice and Consent',
  body: [
    'In accordance with Republic Act No. 10173 (Data Privacy Act of 2012), Benguet State University — Office of the Vice President for Campus Auxiliary Services and Student Services (OVPCASSS) informs you that the personal information you provide in this system—including your name, office or unit, contact details, and electronic signature—is collected and processed solely for recording, reviewing, approving, and archiving Post-Activity Reports.',
    'Your personal data and signature are affixed to official reports and acknowledgment receipts, accessed only by authorized office personnel, and retained in accordance with university records policies.',
    'By proceeding, you confirm that you have read this notice and freely consent to the collection, processing, and use of your personal information and signature for the purposes stated above.',
  ].join('\n\n'),
  version: 1,
  updatedAt: null,
} as const;

export const privacyNoticeSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Enter a notice title.')
    .max(150, 'Keep the title under 150 characters.'),
  body: z
    .string()
    .trim()
    .min(1, 'Enter the privacy notice text.')
    .max(8000, 'Keep the notice under 8,000 characters.'),
  version: z.number().int().positive(),
  updatedAt: z.string().nullable(),
});
export type PrivacyNotice = z.infer<typeof privacyNoticeSchema>;

export const privacyNoticeInputSchema = z.object({
  title: privacyNoticeSchema.shape.title,
  body: privacyNoticeSchema.shape.body,
  requireReconsent: z.boolean().optional(),
});
export type PrivacyNoticeInput = z.infer<typeof privacyNoticeInputSchema>;

export const privacyNoticeResponseSchema = z.object({
  notice: privacyNoticeSchema,
});
export type PrivacyNoticeResponse = z.infer<typeof privacyNoticeResponseSchema>;
