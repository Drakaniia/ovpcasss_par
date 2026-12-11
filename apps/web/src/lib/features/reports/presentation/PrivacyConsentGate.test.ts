import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';

import PrivacyConsentGate from './PrivacyConsentGate.svelte';

describe('PrivacyConsentGate', () => {
  it('renders the notice title, paragraphs, consent checkbox, and actions', () => {
    const { body } = render(PrivacyConsentGate, {
      props: {
        notice: {
          title: 'Data Privacy Act Notice and Consent',
          body: 'First paragraph.\n\nSecond paragraph.',
          version: 2,
          updatedAt: null,
        },
        onaccept: () => undefined,
      },
    });

    expect(body).toContain('Data Privacy Act Notice and Consent');
    expect(body).toContain('Version 2');
    expect(body).toContain('First paragraph.');
    expect(body).toContain('Second paragraph.');
    expect(body).toContain('I have read the Data Privacy Act notice');
    expect(body).toContain('Proceed to form');
    expect(body).toContain('Decline and return');
  });
});
