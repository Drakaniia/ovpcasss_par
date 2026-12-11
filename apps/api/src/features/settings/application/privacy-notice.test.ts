import { DEFAULT_PRIVACY_NOTICE } from '@par/shared';
import { describe, expect, it } from 'vitest';

import { resolvePrivacyNotice } from './privacy-notice';

describe('resolvePrivacyNotice', () => {
  it('returns the stored notice when valid', () => {
    const stored = {
      title: 'Custom Notice',
      body: 'Updated privacy terms.',
      version: 3,
      updatedAt: '2026-12-11T12:00:00.000Z',
    };

    expect(resolvePrivacyNotice(stored)).toEqual(stored);
  });

  it('falls back to the institutional default when absent or malformed', () => {
    expect(resolvePrivacyNotice(null)).toEqual(DEFAULT_PRIVACY_NOTICE);
    expect(resolvePrivacyNotice({ title: '', body: '' })).toEqual(DEFAULT_PRIVACY_NOTICE);
  });
});
