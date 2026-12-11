import { createDb, createSettingsQueries } from '@par/db';
import {
  DEFAULT_PRIVACY_NOTICE,
  privacyNoticeSchema,
  type PrivacyNotice,
} from '@par/shared';

import type { Env } from '../../../env';

/**
 * The Data Privacy Act notice shown before creating or editing a report. A
 * stored administrator setting wins; the institutional default is the fallback
 * until an administrator customizes the copy.
 */
export function resolvePrivacyNotice(stored: unknown): PrivacyNotice {
  const parsed = privacyNoticeSchema.safeParse(stored);
  if (parsed.success) return parsed.data;

  return { ...DEFAULT_PRIVACY_NOTICE };
}

export async function privacyNoticeFor(env: Env): Promise<PrivacyNotice> {
  const stored = await createSettingsQueries(createDb(env.DB)).get<PrivacyNotice>(
    'privacy-notice',
  );

  return resolvePrivacyNotice(stored);
}
