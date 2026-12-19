<script lang="ts">
  import { app } from '../state/app.svelte';
  import { heaterOn, steamReadiness } from '../lib/steam';
  import { waterFill, waterText } from '../lib/water';

  let { onSteam, onHotWater, onFlush }: { onSteam: () => void; onHotWater: () => void; onFlush: () => void } = $props();
  const hot = $derived(app.workflow.hotWaterData);
  const rinse = $derived(app.workflow.rinseData);

  const scaleName = $derived(app.scaleDevice?.name ?? 'Scale');
  const steamIsOn = $derived(heaterOn(app.steam));
  const steamTemp = $derived(app.machine.steamTemperature);
  const steamReady = $derived(steamReadiness(app.steam, steamTemp) === 'ready');

  function onScaleTap() {
    if (app.scaleConnected) void app.tare();
    else app.scanForScale();
  }
</script>

<footer class="glass">
  <button class="scale well" class:off={!app.scaleConnected} onclick={onScaleTap}>
    <span class="label">
      <span class="dot" aria-hidden="true"></span>
      {app.scaleConnected ? scaleName : app.scanning ? 'Looking for scale…' : 'No scale'}
      {#if app.scaleConnected && app.scaleBattery !== null}
        <span class="battery">{app.scaleBattery}%</span>
      {/if}
    </span>
    {#if app.scaleConnected}
      <span class="weight">{app.weight === null ? '–' : app.weight.toFixed(1)}<small>g</small></span>
      <span class="action">Tap to tare</span>
    {:else}
      <span class="action">Tap to connect</span>
    {/if}
  </button>

  <div class="temps" aria-label="Group temperatures">
    <span class="t water"><i aria-hidden="true"></i>Water {app.machine.mixTemperature?.toFixed(1) ?? '–'}°</span>
    <span class="t puck"><i aria-hidden="true"></i>Puck {app.machine.groupTemperature?.toFixed(1) ?? '–'}°</span>
  </div>

    <div class="tank {app.waterStatus}" role="status" aria-label={app.waterStatus === 'empty' ? 'Water tank empty' : app.waterStatus === 'low' ? 'Water is low, refill soon' : 'Water level'}>
      <span class="glass-tank" aria-hidden="true">
        <i style="transform: scaleY({app.waterStatus === 'empty' ? 0 : waterFill(app.water?.currentLevel)})"></i>
      </span>
      <span class="amount">
        {#if app.waterStatus === 'empty'}Refill{:else}{Number.isFinite(app.water?.currentLevel) ? waterText(app.water!.currentLevel, app.waterUnit).value : '–'}<small>{app.waterUnit}</small>{/if}
        <small class="word">{app.waterStatus === 'empty' ? 'water' : app.waterStatus === 'low' ? 'low' : 'water'}</small>
      </span>
    </div>

  <button class="hotwater flush glass" onclick={onFlush} aria-haspopup="dialog">
    <span class="label">Flush</span>
    <span class="value">{rinse ? `${rinse.duration}` : '–'}<small>{rinse ? 's' : ''}</small></span>
  </button>

  <button class="hotwater glass" onclick={onHotWater} aria-haspopup="dialog">
    <span class="label">Hot water</span>
    <span class="value">{hot ? `${hot.targetTemperature}°` : '–'}<small>{hot ? `${hot.volume} ml` : ''}</small></span>
  </button>

  <button class="steam glass" class:solid={steamIsOn} class:on={steamIsOn} onclick={onSteam} aria-haspopup="dialog">
    <span class="label">Steam</span>
    <span class="value">
      {#if steamIsOn}
        {steamTemp !== undefined ? `${Math.round(steamTemp)}°` : 'On'}
        <small>{steamReady ? 'ready' : `heating to ${app.steam?.targetTemperature}°`}</small>
      {:else}
        Off
      {/if}
    </span>
  </button>
</footer>

<style>
  /* Floating glass dock, inset from the screen edges. */
  /* Out of the way while typing, so forms get the room. */
  :global(html.kb-open) footer { display: none; }

  footer {
    display: grid;
    grid-template-columns: minmax(170px, 1fr) auto auto auto auto minmax(150px, auto);
    align-items: stretch;
    gap: 9px;
    margin: 8px var(--gutter) 10px;
    padding: 8px;
    border-radius: 26px;
    z-index: 5;
  }

  .scale, .steam, .hotwater {
    display: flex;
    align-items: center;
    gap: 14px;
    min-height: 56px;
    padding: 0 16px;
    border-radius: 18px;
    text-align: left;
  }
  .scale:active { background: rgb(4 14 17 / 0.5); }

  .label {
    display: flex;
    align-items: center;
    gap: 8px;
    color: var(--paper-dim);
    font-size: var(--t-sm);
  }
  .dot { width: 8px; height: 8px; border-radius: 50%; background: var(--go); box-shadow: 0 0 8px var(--go); }
  .scale.off .dot { background: var(--paper-faint); box-shadow: none; }
  .battery { color: var(--paper-faint); }

  .weight {
    font-size: var(--t-xl);
    font-weight: 650;
    letter-spacing: -0.01em;
    min-width: 4.2ch;
  }
  .weight small, .value small { font-size: var(--t-sm); font-weight: 500; color: var(--paper-dim); margin-left: 3px; }
  .action { margin-left: auto; color: var(--paper-faint); font-size: var(--t-xs); }

  .temps {
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 4px;
    padding: 0 9px;
    font-size: var(--t-sm);
    color: var(--paper-dim);
  }
  .t { display: flex; align-items: center; gap: 8px; }
  .t i { display: block; width: 16px; border-radius: 2px; }
  .water i { height: 3px; background: var(--g-water); }
  .puck i { height: 4px; background: var(--g-puck); }

  /* Tank: a small glass with a fill that rises and falls. Amber at or below the
     refill level, coral when the machine reports it needs water. Transform only. */
  .tank { --c: var(--paper-dim); display: flex; align-items: center; gap: 9px; padding: 0 10px; color: var(--c); }
  .tank.low { --c: var(--warn); }
  .tank.empty { --c: var(--stop); }
  .glass-tank {
    position: relative; flex: none; display: block; overflow: hidden;
    width: 20px; height: 30px;
    border: 2px solid var(--c); border-top-width: 2px; border-radius: 3px 3px 7px 7px;
  }
  .glass-tank i {
    position: absolute; inset: 0; display: block;
    background: var(--c); opacity: 0.55;
    transform-origin: bottom; transition: transform 600ms linear;
  }
  .amount { display: grid; font-size: var(--t-md); font-weight: 650; line-height: 1.05; font-variant-numeric: tabular-nums; }
  .amount small { font-size: var(--t-xs); font-weight: 500; margin-left: 2px; color: var(--paper-faint); }
  .amount .word { margin: 0; }
  .tank.low .word, .tank.empty .word { color: var(--c); }

  .steam { justify-content: space-between; }
  .hotwater { flex-direction: column; justify-content: center; align-items: flex-start; gap: 0; padding: 0 14px; }
  .hotwater .value { font-size: var(--t-lg); font-weight: 650; color: var(--paper); }
  .steam .value { font-size: var(--t-lg); font-weight: 650; color: var(--paper-faint); }
  .steam.on .label, .steam.on .value small { color: #3c5559; }
  .steam.on .value { color: var(--ink); }

  @media (max-width: 900px) {
    footer { grid-template-columns: 1fr auto auto auto auto; }
    .temps { display: none; }
  }
</style>
