<script lang="ts">
  import type { PrivacyNotice } from '@par/shared';
  import { AlertCircle, LoaderCircle, ShieldCheck } from '@lucide/svelte';

  let {
    notice,
    busy = false,
    error = null,
    onaccept,
    declineHref = '/',
  }: {
    notice: PrivacyNotice;
    busy?: boolean;
    error?: string | null;
    onaccept: () => void | Promise<void>;
    declineHref?: string;
  } = $props();

  let consented = $state(false);

  const paragraphs = $derived(
    notice.body
      .split(/\n{2,}/)
      .map((part) => part.trim())
      .filter(Boolean),
  );
</script>

<section class="privacy-gate card" aria-labelledby="privacy-gate-title">
  <header class="gate-head">
    <span class="gate-icon" aria-hidden="true">
      <ShieldCheck size={22} />
    </span>
    <div>
      <h1 id="privacy-gate-title">{notice.title}</h1>
      <p class="gate-meta">Version {notice.version} · Republic Act No. 10173</p>
    </div>
  </header>

  <div class="gate-body">
    {#each paragraphs as paragraph, index (index)}
      <p>{paragraph}</p>
    {/each}
  </div>

  {#if error}
    <div class="form-alert" role="alert">
      <AlertCircle size={16} aria-hidden="true" />
      <span>{error}</span>
    </div>
  {/if}

  <form
    class="gate-form"
    onsubmit={(event) => {
      event.preventDefault();
      if (!consented || busy) return;
      void onaccept();
    }}
  >
    <label class="consent-check">
      <input type="checkbox" bind:checked={consented} disabled={busy} />
      <span>
        I have read the Data Privacy Act notice and consent to the collection and use of my
        personal information and electronic signature.
      </span>
    </label>

    <div class="gate-actions">
      <a class="btn btn-outline" href={declineHref}>Decline and return</a>
      <button class="btn btn-primary" type="submit" disabled={!consented || busy}>
        {#if busy}
          <LoaderCircle class="spin" size={16} aria-hidden="true" />
          Saving consent…
        {:else}
          Proceed to form
        {/if}
      </button>
    </div>
  </form>
</section>

<style>
  .privacy-gate {
    margin: 0 auto;
    max-width: 680px;
    padding: 28px;
  }

  .gate-head {
    align-items: flex-start;
    border-bottom: 1px solid var(--border-subtle);
    display: flex;
    gap: 14px;
    margin-bottom: 20px;
    padding-bottom: 16px;
  }

  .gate-icon {
    align-items: center;
    background: var(--surface-muted);
    border-radius: 10px;
    color: var(--navy);
    display: inline-flex;
    flex-shrink: 0;
    height: 42px;
    justify-content: center;
    width: 42px;
  }

  .gate-head h1 {
    font-size: 20px;
    margin: 0;
  }

  .gate-meta {
    color: var(--text-secondary);
    font-size: 12px;
    margin: 4px 0 0;
  }

  .gate-body {
    color: var(--text-primary);
    display: flex;
    flex-direction: column;
    font-size: 14px;
    gap: 12px;
    line-height: 1.6;
    margin-bottom: 20px;
  }

  .gate-body p {
    margin: 0;
  }

  .gate-form {
    border-top: 1px solid var(--border-subtle);
    display: flex;
    flex-direction: column;
    gap: 18px;
    padding-top: 18px;
  }

  .consent-check {
    align-items: flex-start;
    cursor: pointer;
    display: flex;
    font-size: 14px;
    gap: 10px;
    line-height: 1.5;
  }

  .consent-check input {
    accent-color: var(--navy);
    flex-shrink: 0;
    height: 18px;
    margin: 2px 0 0;
    width: 18px;
  }

  .gate-actions {
    align-items: center;
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    justify-content: flex-end;
  }

  .gate-actions .btn {
    align-items: center;
    display: inline-flex;
    gap: 6px;
  }

  @media (max-width: 640px) {
    .privacy-gate {
      padding: 20px;
    }

    .gate-actions {
      flex-direction: column-reverse;
      align-items: stretch;
    }

    .gate-actions .btn {
      justify-content: center;
    }
  }
</style>
