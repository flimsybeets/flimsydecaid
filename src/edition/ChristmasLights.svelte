<script lang="ts">
  import { layoutStrings, type XmasString } from './xmasLayout';

  // Personal edition: the Christmas screensaver (Settings → Look → Screensaver
  // art). Three strings of C9 bulbs sag across the photo. The bulbs are
  // pre-rendered photographic sprites (xmasSprites, a lazy chunk from
  // scripts/xmas-art); here they are only placed, once per screen size. The
  // life is CSS: each bulb's glow breathes a little and a lens-star glint
  // flares on its glass now and then, both opacity/transform only, so the
  // compositor runs it. Static under reduced motion.

  type Sprites = typeof import('./xmasSprites');
  let sprites = $state<Sprites | null>(null);
  let w = $state(typeof innerWidth === 'number' ? innerWidth : 1000);
  let h = $state(typeof innerHeight === 'number' ? innerHeight : 600);

  $effect(() => {
    let live = true;
    void import('./xmasSprites').then((m) => { if (live) sprites = m; });
    let t: ReturnType<typeof setTimeout> | undefined;
    const onResize = () => { clearTimeout(t); t = setTimeout(() => { w = innerWidth; h = innerHeight; }, 200); };
    addEventListener('resize', onResize);
    return () => { live = false; clearTimeout(t); removeEventListener('resize', onResize); };
  });

  const strings = $derived<XmasString[]>(sprites ? layoutStrings(w, h, Object.keys(sprites.BULB_COLOURS)) : []);
  const GLOW = 440; // glow size, sprite units
  const GLINT = 96; // glint size, sprite units
</script>

{#if sprites}
  {@const S = sprites}
  <div class="lights" aria-hidden="true">
    {#each strings as str, r (r)}
      <svg class="wire" width={w} height={h} viewBox="0 0 {w} {h}">
        <!-- Twisted pair: a dark core, the second strand's sheen every half twist, a thin top light. -->
        <path d={str.wire} stroke="#071a0d" stroke-width={str.width} />
        <path d={str.wire} stroke="#133a22" stroke-width={str.width * 0.62} stroke-dasharray="{str.width * 1.25} {str.width * 0.95}" />
        <path d={str.wire} stroke="rgba(190,245,205,0.13)" stroke-width={str.width * 0.2} stroke-dasharray="{str.width * 0.9} {str.width * 1.3}" transform="translate(0,{-str.width * 0.2})" />
      </svg>
      {#each str.bulbs as b, i (i)}
        {@const c = S.BULB_COLOURS[b.colour] ?? [255, 255, 255]}
        <div class="bulb" style="transform: translate({b.x.toFixed(1)}px,{b.y.toFixed(1)}px) rotate({b.rot.toFixed(1)}deg) scale({b.scale.toFixed(4)})">
          <i class="glow" style="--c: {c.join(',')}; left: {S.GLOW_AT.x - GLOW / 2}px; top: {S.GLOW_AT.y - GLOW / 2}px; width: {GLOW}px; height: {GLOW}px; animation-duration: {b.glowDur.toFixed(2)}s; animation-delay: {b.glowDelay.toFixed(2)}s"></i>
          <img class="sprite" src={S.BULBS[b.colour]} alt="" style="left: {-S.BULB_OX}px; top: {-S.BULB_OY}px; width: {S.BULB_W}px; height: {S.BULB_H}px" />
          <span class="glint-at" style="left: {S.GLINT_AT.x}px; top: {S.GLINT_AT.y}px; transform: rotate({(-b.rot).toFixed(1)}deg)">
            <img class="glint" src={S.GLINT} alt="" style="width: {GLINT}px; height: {GLINT}px; animation-duration: {b.glintDur.toFixed(2)}s; animation-delay: {b.glintDelay.toFixed(2)}s" />
          </span>
        </div>
      {/each}
    {/each}
  </div>
{/if}

<style>
  .lights { position: absolute; inset: 0; pointer-events: none; overflow: hidden; animation: in 1.2s ease both; }
  @keyframes in { from { opacity: 0; } }
  .wire { position: absolute; inset: 0; fill: none; stroke-linecap: round; stroke-linejoin: round; }
  .bulb { position: absolute; left: 0; top: 0; width: 0; height: 0; transform-origin: 0 0; }
  .sprite { position: absolute; max-width: none; }
  .glow {
    position: absolute;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(var(--c), 0.7) 0%, rgba(var(--c), 0.42) 14%, rgba(var(--c), 0.19) 33%, rgba(var(--c), 0.07) 52%, rgba(var(--c), 0) 70%);
    animation: breathe ease-in-out infinite alternate;
  }
  @keyframes breathe { from { opacity: 1; } to { opacity: 0.78; } }
  .glint-at { position: absolute; width: 0; height: 0; }
  .glint {
    position: absolute;
    max-width: none;
    left: 0; top: 0;
    opacity: 0;
    animation: glint linear infinite;
  }
  /* A brief flare in a long cycle: grows, turns a little, fades. */
  @keyframes glint {
    0%, 82%, 100% { opacity: 0; transform: translate(-50%, -50%) scale(0.15) rotate(0deg); }
    87% { opacity: 1; transform: translate(-50%, -50%) scale(1) rotate(22deg); }
    93% { opacity: 0; transform: translate(-50%, -50%) scale(0.45) rotate(38deg); }
  }
  @media (prefers-reduced-motion: reduce) {
    .lights, .glow { animation: none; }
    .glint { display: none; }
  }
</style>
