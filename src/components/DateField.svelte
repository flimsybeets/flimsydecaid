<script lang="ts">
  import { app } from '../state/app.svelte';
  import { formatDate, fromDateInput } from '../lib/dates';

  // A date box that shows the order picked in Settings. The browser's own date
  // input always follows the tablet's language, so it sits on top, invisible:
  // a tap still opens the usual calendar and a keyboard still types into it.
  let { label, value = $bindable() }: {
    label: string;
    /** YYYY-MM-DD, or '' for none. */
    value: string;
  } = $props();

  const shown = $derived(formatDate(fromDateInput(value), app.dateFormat));

  function open(e: MouseEvent) {
    // Throws where the picker isn't allowed or known; the input then does its own thing.
    try { (e.currentTarget as HTMLInputElement).showPicker(); } catch { /* nothing to do */ }
  }
</script>

<label class="date">
  <span>{label}</span>
  <span class="box well">
    <span class="shown" class:none={!shown} aria-hidden="true">{shown ?? 'Not set'}</span>
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4" /></svg>
    <input type="date" aria-label={label} bind:value onclick={open} />
  </span>
</label>

<style>
  .date { display: grid; gap: 4px; color: var(--paper-dim); font-size: var(--t-sm); }
  .box {
    position: relative;
    display: flex; align-items: center; justify-content: space-between; gap: 8px;
    min-height: var(--touch); padding: 0 12px;
    border: 1px solid rgb(255 255 255 / 0.08); border-radius: var(--radius-control);
    color: var(--paper); font-size: var(--t-md);
  }
  .box:focus-within { border-color: var(--paper); }
  .none { color: var(--paper-dim); }
  svg { flex: none; width: 20px; height: 20px; fill: none; stroke: var(--paper-dim); stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
  input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; }
</style>
