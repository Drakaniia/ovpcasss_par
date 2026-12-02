export { createBrevoProvider } from './adapters/brevo';
export { createCloudflareEmailProvider } from './adapters/cloudflare-email';
export { createConsoleProvider } from './adapters/console';
export { createResendProvider } from './adapters/resend';
export {
  manilaDate,
  manilaDateTime,
  manilaLongDate,
  pluralDays,
  semesterLabel,
  sheetLabel,
} from './format';
export {
  DEFAULT_OFFICE_EMAIL,
  EMAIL_LOGO_HEIGHT,
  EMAIL_LOGO_PATH,
  EMAIL_LOGO_WIDTH,
  EMAIL_SUBJECT_TAG,
  EMAIL_SYSTEM_LABEL,
  OFFICE_ADDRESS_LINES,
  OFFICE_NAME,
  OFFICE_SHORT_NAME,
  PUBLIC_EMAIL_LOGO_URL,
  REPLY_NOTICE,
  SHELL_COLORS,
  SHELL_WIDTH,
  SIGNATURE_LINES,
  SIGNATURE_RULE,
  UNIVERSITY_NAME,
  logoUrl,
} from './identity';
export type {
  EmailAttachment,
  EmailAttachmentRef,
  EmailContent,
  EmailKind,
  EmailMessage,
  EmailProvider,
  EmailProviderKind,
} from './provider';
export type { EmailTemplateCopy } from '@par/shared';
export { EMAIL_TEMPLATE_DEFAULTS, defaultCopyFor } from './copy';
export { resolveEmailTemplate, type EmailTemplateContext } from './resolve';
export {
  SAMPLE_ORIGIN,
  emailSamples,
  previewEmail,
  sampleContextFor,
  sampleFor,
  tokenOptionsFor,
  type EmailSample,
} from './samples';
export {
  escapeHtml,
  renderShell,
  wrapText,
  type ShellAction,
  type ShellFact,
  type ShellInput,
  type ShellQuote,
} from './shell';
export * from './templates/account-events';
export * from './templates/operations';
export * from './templates/narrative-events';
