<script lang="ts">
  import { privacyNoticeInputSchema, type PrivacyNotice } from '@par/shared';
  import { AlertCircle, LoaderCircle } from '@lucide/svelte';
  import { onMount, tick } from 'svelte';

  import { api } from '$lib/api/client';
  import { ApiError } from '$lib/api/http';
  import { toast } from '$lib/toast/toast.svelte';
  import {
    firstIssueOf,
    focusFirstError,
    parseForm,
    type FieldErrors,
  } from '$lib/validation/field-errors';

  let title = $state('');
  let body = $state('');
  let requireReconsent = $state(false);
  let saved = $state<PrivacyNotice | null>(null);
  let loading = $state(true);
  let failed = $state(false);
  let saving = $state(false);
  let errors = $state<FieldErrors>({});
  let alert = $state<string | null>(null);
  let alertEl = $state<HTMLElement | null>(null);

  const dirty = $derived(
    saved === null ||
      title.trim() !== saved.title ||
      body.trim() !== saved.body ||
      requireReconsent,
  );

  function setError(field: string, message?: string) {
    const next = { ...errors };
    if (message) next[field] = message;
    else delete next[field];
    errors = next;
  }

  function checkTitle() {
    setError('title', firstIssueOf(privacyNoticeInputSchema.shape.title, title.trim()));
  }

  function checkBody() {
    setError('body', firstIssueOf(privacyNoticeInputSchema.shape.body, body.trim()));
  }

  async function load(): Promise<void> {
    loading = true;
    failed = false;
    alert = null;

    try {
      const response = await api.settings.privacyNotice();
      saved = response.notice;
      title = response.notice.title;
      body = response.notice.body;
      requireReconsent = false;
      errors = {};
    } catch (error) {
      alert =
        error instanceof ApiError
          ? error.message
          : 'The privacy notice did not load. Check your connection and try again.';
      failed = true;
    } finally {
      loading = false;
    }
  }

  async function save(): Promise<void> {
    if (saving) return;

    const parsed = parseForm(privacyNoticeInputSchema, {
      title: title.trim(),
      body: body.trim(),
      requireReconsent,
    });
    if (!parsed.ok) {
      errors = parsed.errors;
      await tick();
      focusFirstError(errors, ['title', 'body']);
      return;
    }

    saving = true;
    alert = null;

    try {
      const response = await api.settings.savePrivacyNotice(parsed.data);
      saved = response.notice;
      title = response.notice.title;
      body = response.notice.body;
      requireReconsent = false;
      errors = {};
      toast.success(
        parsed.data.requireReconsent
          ? `Privacy notice saved (version ${response.notice.version}). Users will re-consent.`
          : 'Privacy notice saved.',
      );
    } catch (error) {
      alert =
        error instanceof ApiError
          ? error.message
          : 'The privacy notice was not saved. Check your connection and try again.';
      await tick();
      alertEl?.focus();
    } finally {
      saving = false;
    }
  }

  onMount(() => {
    void load();
  });
</script>

<section class="card card-body" aria-labelledby="privacy-notice-heading">
  <div class="card-head">
    <h2 id="privacy-notice-heading">Data Privacy Act notice</h2>
    <p class="card-copy">
      Shown before a user fills out or edits a report.
      {#if saved}
        Current version: {saved.version}.
      {/if}
    </p>
  </div>

  {#if loading}
    <div class="form-stack" aria-hidden="true">
      <div class="skeleton" style="height: 36px; width: 100%"></div>
      <div class="skeleton" style="height: 120px; width: 100%"></div>
    </div>
    <p class="visually-hidden" role="status">Loading the privacy notice…</p>
  {:else}
    {#if alert}
      <div class="form-alert" role="alert" tabindex="-1" bind:this={alertEl}>
        <AlertCircle size={16} aria-hidden="true" />
        <div class="form-alert-body">
          {alert}
          {#if failed}
            <button class="btn btn-outline btn-sm retry" type="button" onclick={() => void load()}>
              Retry
            </button>
          {/if}
        </div>
      </div>
    {/if}

    <form
      class="form-stack"
      novalidate
      onsubmit={(event) => {
        event.preventDefault();
        void save();
      }}
    >
      <div class="field">
        <label class="field-label" for="privacy-notice-title">Title</label>
        <input
          class="input"
          id="privacy-notice-title"
          name="privacy-notice-title"
          type="text"
          autocomplete="off"
          value={title}
          disabled={failed}
          oninput={(event) => (title = event.currentTarget.value)}
          onblur={checkTitle}
          aria-invalid={errors.title ? 'true' : undefined}
          aria-describedby={errors.title ? 'privacy-notice-title-error' : undefined}
        />
        {#if errors.title}
          <p class="field-error" id="privacy-notice-title-error">
            <AlertCircle size={16} aria-hidden="true" />
            {errors.title}
          </p>
        {/if}
      </div>

      <div class="field">
        <label class="field-label" for="privacy-notice-body">Notice text</label>
        <textarea
          class="textarea"
          id="privacy-notice-body"
          name="privacy-notice-body"
          rows="7"
          value={body}
          disabled={failed}
          oninput={(event) => (body = event.currentTarget.value)}
          onblur={checkBody}
          aria-invalid={errors.body ? 'true' : undefined}
          aria-describedby={errors.body ? 'privacy-notice-body-error' : 'privacy-notice-hint'}
        ></textarea>
        {#if errors.body}
          <p class="field-error" id="privacy-notice-body-error">
            <AlertCircle size={16} aria-hidden="true" />
            {errors.body}
          </p>
        {/if}
        <p class="field-hint" id="privacy-notice-hint">
          Separate paragraphs with a blank line.
        </p>
      </div>

      <label class="reconsent-check">
        <input type="checkbox" bind:checked={requireReconsent} disabled={failed} />
        <span>
          Require users to re-consent (increments the notice version on save so all accounts are
          prompted again).
        </span>
      </label>

      <div class="form-actions">
        <span class="save-reason">
          {#if !dirty && !saving}
            No changes to save.
          {/if}
        </span>
        <button class="btn btn-outline" type="submit" disabled={saving || !dirty || failed}>
          {#if saving}
            <LoaderCircle class="spin" size={16} aria-hidden="true" />
            Saving…
          {:else}
            Save notice
          {/if}
        </button>
      </div>
    </form>
  {/if}
</section>

<style>
  .card-body {
    padding: 24px;
  }

  .card-head {
    margin-bottom: 20px;
  }

  .card-head h2 {
    margin: 0;
  }

  .card-copy {
    color: var(--text-secondary);
    font-size: 13px;
    margin: 4px 0 0;
  }

  .reconsent-check {
    align-items: flex-start;
    color: var(--text-secondary);
    cursor: pointer;
    display: flex;
    font-size: 13px;
    gap: 8px;
    line-height: 1.45;
  }

  .reconsent-check input {
    accent-color: var(--navy);
    flex-shrink: 0;
    height: 16px;
    margin: 2px 0 0;
    width: 16px;
  }

  .form-actions .btn {
    align-items: center;
    display: inline-flex;
    gap: 6px;
  }

  .save-reason {
    color: var(--text-secondary);
    font-size: 12px;
    margin-right: auto;
  }

  .retry {
    margin-left: 8px;
  }

  .visually-hidden {
    clip: rect(0 0 0 0);
    clip-path: inset(50%);
    height: 1px;
    overflow: hidden;
    position: absolute;
    white-space: nowrap;
    width: 1px;
  }
</style>
