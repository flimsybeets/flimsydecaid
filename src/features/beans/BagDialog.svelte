<script lang="ts">
  import { app } from '../../state/app.svelte';
  import type { BeanBatch } from '../../api/types';
  import Modal from '../../components/Modal.svelte';
  import DateField from '../../components/DateField.svelte';
  import { dateInputValue, fromDateInput } from '../../lib/dates';
  import Stepper from '../../components/Stepper.svelte';
  import ConfirmDialog from '../../components/ConfirmDialog.svelte';

  // Edit a bag: roast date, weight and what's left, frozen. (Photos belong to
  // the coffee.) Finished bags can be reopened. Delete is permanent; shots keep the
  // coffee's name but lose the link to the bag.

  let { bag, onClose }: { bag: BeanBatch; onClose: () => void } = $props();

  // svelte-ignore state_referenced_locally
  let roastDate = $state(dateInputValue(bag.roastDate));
  // svelte-ignore state_referenced_locally
  let weight = $state<number | undefined>(bag.weight ?? undefined);
  // svelte-ignore state_referenced_locally
  let remaining = $state<number | undefined>(bag.weightRemaining ?? undefined);
  // svelte-ignore state_referenced_locally
  let frozen = $state(bag.frozen);
  let saving = $state(false);
  let error = $state<string | null>(null);
  let confirming = $state(false);

  const bean = $derived(app.beans.find((b) => b.id === bag.beanId));



  // Finishing a bag set what's left to 0; reopening shouldn't leave it looking empty.
  function reopen() {
    if (!remaining && weight) remaining = weight;
    return save({ archived: false });
  }

  async function save(patch: Partial<BeanBatch> = {}) {
    saving = true;
    error = null;
    try {
      const roast = fromDateInput(roastDate)?.toISOString() ?? null;
      const changedRoast = dateInputValue(bag.roastDate) !== roastDate;
      await app.updateBag(bag.id, {
        ...(changedRoast ? { roastDate: roast } : {}),
        weight: weight ?? null,
        // What's left can't be more than the bag held.
        weightRemaining: remaining == null ? null : weight == null ? remaining : Math.min(remaining, weight),
        frozen,
        ...(frozen !== bag.frozen ? (frozen ? { freezeDate: new Date().toISOString() } : { unfreezeDate: new Date().toISOString() }) : {}),
        ...patch,
      });
      onClose();
    } catch (e) {
      error = `Couldn't save: ${(e as Error).message}`;
    } finally {
      saving = false;
    }
  }
</script>

<Modal title="Edit bag{bean ? ` · ${bean.name}` : ''}" {onClose}>
  <div class="two">
    <DateField label="Roast date" bind:value={roastDate} />
    <label class="check"><input type="checkbox" bind:checked={frozen} /> Frozen</label>
  </div>
  <div class="two">
    <Stepper typeable label="Bag weight" bind:value={weight} min={0} max={5000} step={50} unit="g" placeholder="Not set" />
    <Stepper typeable label="Left" bind:value={remaining} min={0} max={weight ?? 5000} step={10} unit="g" placeholder="Not set" />
  </div>

  <div class="row">
    {#if bag.archived}
      <button class="small glass" disabled={saving} onclick={reopen}>Reopen this bag</button>
    {/if}
    <button class="small glass danger" disabled={saving} onclick={() => (confirming = true)}>Delete bag</button>
  </div>
  {#if error}<p class="error" role="alert">{error}</p>{/if}

  {#snippet actions()}
    <button class="secondary glass" onclick={onClose}>Cancel</button>
    <button class="primary glass solid" disabled={saving} onclick={() => save()}>{saving ? 'Saving…' : 'Save'}</button>
  {/snippet}
</Modal>


{#if confirming}
  <ConfirmDialog
    title="Delete this bag?"
    message="It's removed from Decaid for good, with the grind, dose and temperature you saved for it. Shots made with it keep the coffee's name. To just put it away, use Finished instead."
    action="Delete bag"
    onConfirm={async () => { await app.deleteBag(bag.id); onClose(); }}
    onClose={() => (confirming = false)}
  />
{/if}

<style>
  label { display: grid; gap: 4px; color: var(--paper-dim); font-size: var(--t-sm); }
  .two { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; align-items: end; }
  .check { display: flex; align-items: center; gap: 8px; min-height: var(--touch); }
  .check input { width: 20px; height: 20px; accent-color: var(--paper); }
  .row { display: flex; flex-wrap: wrap; gap: 6px; }
  .small { min-height: 40px; padding: 0 14px; border-radius: var(--radius-pill); color: var(--paper); font-size: var(--t-xs); font-weight: 650; }
  .small.danger { color: #ffb3ab; }
  .error { color: var(--stop); }
  .primary, .secondary { min-height: var(--touch); padding: 0 20px; border-radius: var(--radius-control); font-weight: 650; }
  .secondary { color: var(--paper-dim); }
</style>
