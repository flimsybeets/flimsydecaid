// Generates src/features/screensaver/xmasSprites.ts: the Christmas screensaver's bulbs,
// pre-rendered once as photographic sprites (C9 faceted glass, filament,
// bloom, specular streaks, ribbed socket with the bulb's light spilling on
// it). SVG filters are fine here because they run at build time only; the
// screensaver just places the finished WebP images. Needs Playwright.
//   node scripts/xmas-art/build.cjs            (npm run art:xmas)
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

// Sprite box (sprite units = px of the raster): the wire clip is at (OX, OY).
const W = 200, H = 300, OX = 100, OY = 40;

// Classic multicolour C9 set: [name, base colour, deep edge colour].
const COLOURS = [
  ['red', [255, 46, 30], [150, 8, 6]],
  ['green', [40, 214, 92], [6, 96, 34]],
  ['blue', [56, 116, 255], [12, 36, 160]],
  ['amber', [255, 140, 26], [170, 60, 4]],
  ['yellow', [255, 212, 60], [184, 120, 10]],
];

const rgb = (c, a = 1) => `rgba(${c.map(Math.round).join(',')},${a})`;
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const WHITE = [255, 252, 236];

const GLASS = 'M -13,62 C -30,70 -36,96 -31,122 C -27,145 -13,168 -4,185 Q 0,192 4,185 C 13,168 27,145 31,122 C 36,96 30,70 13,62 Z';
const half = (f) => `M ${13 * f},62 C ${30 * f},70 ${36 * f},96 ${31 * f},122 C ${26 * f},148 ${10 * f},172 0,191`;

function bulbSvg([name, c, deep]) {
  const core = mix(c, WHITE, 0.82), light = mix(c, WHITE, 0.42);
  const facets = [-0.72, -0.4, -0.1, 0.22, 0.55, 0.84]
    .map((f, i) => `<path d="${half(f)}" stroke="${i % 2 ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.16)'}" stroke-width="${i % 2 ? 2.2 : 3}" fill="none" filter="url(#soft)"/>`).join('');
  const ribs = [-9, -4.5, 0, 4.5, 9].map((x) => `<line x1="${x}" y1="13" x2="${x * 1.2}" y2="52" stroke="rgba(0,0,0,0.38)" stroke-width="1.3"/><line x1="${x + 1.3}" y1="13" x2="${x * 1.2 + 1.3}" y2="52" stroke="rgba(150,235,170,0.13)" stroke-width="0.9"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>
  <filter id="b28" color-interpolation-filters="sRGB" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="26"/></filter>
  <filter id="b12" color-interpolation-filters="sRGB" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="11"/></filter>
  <filter id="b4" color-interpolation-filters="sRGB" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="4"/></filter>
  <filter id="soft" color-interpolation-filters="sRGB" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.1"/></filter>
  <filter id="grain" color-interpolation-filters="sRGB" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="${name.length * 7}"/>
    <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.09 0"/>
  </filter>
  <radialGradient id="glass" gradientUnits="userSpaceOnUse" cx="0" cy="108" r="66" fx="-3" fy="96">
    <stop offset="0" stop-color="${rgb(WHITE)}"/>
    <stop offset="0.14" stop-color="${rgb(core)}"/>
    <stop offset="0.38" stop-color="${rgb(light)}"/>
    <stop offset="0.72" stop-color="${rgb(c)}"/>
    <stop offset="1" stop-color="${rgb(deep)}"/>
  </radialGradient>
  <linearGradient id="tip" x1="0" y1="120" x2="0" y2="191" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="${rgb(deep, 0)}"/><stop offset="1" stop-color="${rgb(deep, 0.55)}"/>
  </linearGradient>
  <linearGradient id="sock" x1="-20" y1="0" x2="20" y2="0" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="#020a05"/><stop offset="0.28" stop-color="#0b2b16"/><stop offset="0.4" stop-color="#2a6b3f"/>
    <stop offset="0.47" stop-color="#103a1e"/><stop offset="0.8" stop-color="#07200f"/><stop offset="1" stop-color="#020b05"/>
  </linearGradient>
  <linearGradient id="spill" x1="0" y1="20" x2="0" y2="64" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="${rgb(c, 0)}"/><stop offset="0.7" stop-color="${rgb(c, 0.06)}"/><stop offset="1" stop-color="${rgb(light, 0.42)}"/>
  </linearGradient>
  <clipPath id="clipG"><path d="${GLASS}"/></clipPath>
</defs>
<g transform="translate(${OX},${OY})">
  <!-- bloom: the bulb's own light in the air around it -->
  <path d="${GLASS}" fill="${rgb(c)}" opacity="0.5" filter="url(#b28)"/>
  <path d="${GLASS}" fill="${rgb(light)}" opacity="0.75" filter="url(#b12)"/>
  <!-- the glass -->
  <path d="${GLASS}" fill="url(#glass)"/>
  <g clip-path="url(#clipG)">
    ${facets}
    <path d="${GLASS}" fill="url(#tip)"/>
    <rect x="-40" y="60" width="80" height="135" filter="url(#grain)"/>
    <!-- filament: a white-hot coil and its support wires -->
    <ellipse cx="0" cy="93" rx="9" ry="15" fill="${rgb(WHITE, 0.9)}" filter="url(#b4)"/>
    <path d="M -3,64 L -4.5,85 M 3,64 L 4.5,101" stroke="rgba(255,240,205,0.65)" stroke-width="0.8"/>
    <path d="M -4.5,85 l 3.5,2.6 l -3.5,2.6 l 3.5,2.6 l -3.5,2.6 l 3.5,2.6 l -3.5,2.6 l 4.5,1.8" stroke="#fffbe0" stroke-width="1.3" fill="none"/>
    <!-- glass thickness at the edge -->
    <path d="${GLASS}" fill="none" stroke="${rgb(deep, 0.85)}" stroke-width="5" filter="url(#soft)"/>
    <path d="${GLASS}" fill="none" stroke="${rgb(light, 0.5)}" stroke-width="1.6" transform="translate(0,1) scale(0.94,0.985)"/>
  </g>
  <path d="${GLASS}" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="0.8"/>
  <!-- reflections of the room on the glass -->
  <path d="M -23,79 C -28,97 -27,119 -21,138" stroke="#fff" stroke-width="3.6" stroke-linecap="round" fill="none" opacity="0.6" filter="url(#soft)"/>
  <ellipse cx="-21.5" cy="88" rx="2.1" ry="6.5" fill="#fff" opacity="0.95" transform="rotate(8 -21.5 88)"/>
  <path d="M 24,99 C 26,112 23,127 17,140" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none" opacity="0.2" filter="url(#soft)"/>
  <ellipse cx="-6" cy="164" rx="1.4" ry="3" fill="#fff" opacity="0.35" transform="rotate(-20 -6 164)"/>
  <!-- socket: ribbed green plastic, lit from below by the bulb -->
  <path d="M -13,8 L 13,8 L 16,52 Q 20,55 20,59 L 20,65 Q 0,69 -20,65 L -20,59 Q -20,55 -16,52 Z" fill="url(#sock)"/>
  ${ribs}
  <path d="M -13,8 L 13,8 L 16,52 Q 20,55 20,59 L 20,65 Q 0,69 -20,65 L -20,59 Q -20,55 -16,52 Z" fill="url(#spill)"/>
  <path d="M -20,59.5 Q 0,63 20,59.5" stroke="rgba(160,240,180,0.25)" stroke-width="1" fill="none"/>
  <ellipse cx="0" cy="8.5" rx="13" ry="3.2" fill="#123d22"/>
  <rect x="-5.5" y="7" width="3.2" height="40" rx="1.6" fill="rgba(200,255,220,0.2)"/>
  <!-- the clip round the wire -->
  <path d="M -6,9 C -9,-1 9,-1 6,9" stroke="#0a2a15" stroke-width="3.4" fill="none"/>
  <path d="M -5.2,6 C -7,0.5 7,0.5 5.2,6" stroke="rgba(150,230,170,0.25)" stroke-width="0.9" fill="none"/>
</g></svg>`;
}

// A four-point star glint, as a camera lens draws a point of light.
const GLINT_SIZE = 128;
const glintSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${GLINT_SIZE}" height="${GLINT_SIZE}" viewBox="-64 -64 128 128">
<defs>
  <filter id="g1" color-interpolation-filters="sRGB" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.2"/></filter>
  <filter id="g6" color-interpolation-filters="sRGB" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7"/></filter>
  <radialGradient id="ray"><stop offset="0" stop-color="#fff"/><stop offset="0.4" stop-color="#fffbe8" stop-opacity="0.8"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
</defs>
<circle r="16" fill="#fff6dc" opacity="0.55" filter="url(#g6)"/>
<ellipse rx="62" ry="2.2" fill="url(#ray)" filter="url(#g1)"/>
<ellipse rx="2.2" ry="62" fill="url(#ray)" filter="url(#g1)"/>
<ellipse rx="30" ry="1.4" fill="url(#ray)" transform="rotate(45)" opacity="0.7" filter="url(#g1)"/>
<ellipse rx="30" ry="1.4" fill="url(#ray)" transform="rotate(-45)" opacity="0.7" filter="url(#g1)"/>
<circle r="4" fill="#fff"/>
</svg>`;

async function main() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const raster = (svg, w, h) => page.evaluate(async ({ svg, w, h }) => {
    const img = new Image();
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    await img.decode();
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    c.getContext('2d').drawImage(img, 0, 0, w, h);
    return c.toDataURL('image/webp', 0.92);
  }, { svg, w, h });
  const bulbs = {};
  for (const col of COLOURS) bulbs[col[0]] = await raster(bulbSvg(col), W, H);
  const glint = await raster(glintSvg, GLINT_SIZE, GLINT_SIZE);
  if (process.env.XMAS_PREVIEW) {
    fs.writeFileSync(process.env.XMAS_PREVIEW, `<body style="background:#111;display:flex;gap:20px;flex-wrap:wrap">${Object.values(bulbs).map((u) => `<img src="${u}" style="width:400px">`).join('')}<img src="${glint}" style="width:256px"></body>`);
  }
  await browser.close();
  const out = `// Generated by scripts/xmas-art/build.cjs (npm run art:xmas). Do not edit.
// The Christmas screensaver's bulb sprites (WebP), ${W}×${H}; the wire clip sits at (${OX}, ${OY}).
export const BULB_W = ${W};
export const BULB_H = ${H};
export const BULB_OX = ${OX};
export const BULB_OY = ${OY};
/** Where the glass's bright reflection is, in sprite units from the clip (for the glint). */
export const GLINT_AT = { x: -21.5, y: 88 };
/** Glass middle, in sprite units from the clip (for the glow). */
export const GLOW_AT = { x: 0, y: 118 };
export const BULB_COLOURS = ${JSON.stringify(Object.fromEntries(COLOURS.map(([n, c]) => [n, c])))} as Record<string, [number, number, number]>;
export const BULBS: Record<string, string> = ${JSON.stringify(bulbs, null, 1)};
export const GLINT = ${JSON.stringify(glint)};
`;
  const file = path.join(__dirname, '../../src/features/screensaver/xmasSprites.ts');
  fs.writeFileSync(file, out);
  console.log(`wrote ${path.relative(process.cwd(), file)} (${(out.length / 1024).toFixed(0)} kB)`);
}
main().catch((e) => { console.error(e); process.exit(1); });
