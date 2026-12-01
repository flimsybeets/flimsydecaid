<script lang="ts">
  import { layoutStrings, type XmasString } from '../../lib/xmasLayout';

  // Seasonal screensaver art: the Christmas lights (Settings → Look → Screensaver
  // art). Three strings of C9 bulbs sag across the photo. The bulbs are
  // pre-rendered photographic sprites (xmasSprites, a lazy chunk from
  // scripts/xmas-art); here they are only placed, once per screen size. The
  // life is CSS: each bulb twinkles on its own (one of three patterns, its own
  // speed and phase: the glow nearly goes out and the glass dims) and a
  // lens-star glint flares on its glass now and then, opacity/transform only,
  // so the compositor runs it. Static under reduced motion.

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
          <div class="tw tw{b.twinkle}" style="--dur: {b.twDur.toFixed(2)}s; --delay: {b.twDelay.toFixed(2)}s">
            <i class="glow" style="--c: {c.join(',')}; left: {S.GLOW_AT.x - GLOW / 2}px; top: {S.GLOW_AT.y - GLOW / 2}px; width: {GLOW}px; height: {GLOW}px"></i>
            <img class="sprite" src={S.BULBS[b.colour]} alt="" style="left: {-S.BULB_OX}px; top: {-S.BULB_OY}px; width: {S.BULB_W}px; height: {S.BULB_H}px" />
          </div>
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
  }
  /* Twinkle: the glow (big, soft) swings almost all the way out and the glass
     dims, each bulb on its own pattern, speed and phase. Both children run the
     same timing (--dur/--delay) with different depths. */
  .tw { position: absolute; left: 0; top: 0; }
  .tw .glow, .tw .sprite { animation-duration: var(--dur); animation-delay: var(--delay); animation-iteration-count: infinite; }
  .tw0 .glow { animation-name: g-swell; animation-timing-function: ease-in-out; }
  .tw0 .sprite { animation-name: s-swell; animation-timing-function: ease-in-out; }
  .tw1 .glow { animation-name: g-dip; }
  .tw1 .sprite { animation-name: s-dip; }
  .tw2 .glow { animation-name: g-blink; }
  .tw2 .sprite { animation-name: s-blink; }
  @keyframes g-swell { 0%, 100% { opacity: 1; } 50% { opacity: 0.12; } }
  @keyframes s-swell { 0%, 100% { opacity: 1; } 50% { opacity: 0.55; } }
  @keyframes g-dip { 0%, 62%, 100% { opacity: 1; } 72% { opacity: 0.05; } 80% { opacity: 0.05; } 90% { opacity: 1; } }
  @keyframes s-dip { 0%, 62%, 100% { opacity: 1; } 72% { opacity: 0.5; } 80% { opacity: 0.5; } 90% { opacity: 1; } }
  @keyframes g-blink { 0%, 55%, 70%, 85%, 100% { opacity: 1; } 60%, 63% { opacity: 0.08; } 75%, 78% { opacity: 0.08; } }
  @keyframes s-blink { 0%, 55%, 70%, 85%, 100% { opacity: 1; } 60%, 63% { opacity: 0.55; } 75%, 78% { opacity: 0.55; } }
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
    .lights, .tw .glow, .tw .sprite { animation: none; }
    .glint { display: none; }
  }
</style>
