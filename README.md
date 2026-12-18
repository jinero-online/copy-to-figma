# copy-to-figma

[![npm](https://img.shields.io/npm/v/copy-to-figma)](https://www.npmjs.com/package/copy-to-figma)
[![license](https://img.shields.io/npm/l/copy-to-figma)](LICENSE)

Copy SVG artwork, static animation frames, palettes, gradients, type scales, icon grids and full styleguides into Figma. Click once in your browser and paste with **⌘V** or **Ctrl+V**. Shapes and text can stay editable. No plugin or account required.

**▶ [Live demo](https://jinero-online.github.io/copy-to-figma/)** — click "Copy full styleguide", switch to Figma, paste.

![Copy a selection of icons from a web app and paste it into Figma as editable vectors](demo.gif)

Built and battle-tested on [jinero.online](https://jinero.online) (the "Copy to Figma" buttons on the [Design System Generator](https://jinero.online/dev/design-system), [Website Style Extractor](https://jinero.online/dev/style-extractor) and [Icon Library](https://jinero.online/icons/library)).

## How it works

The library puts plain SVG text on the clipboard. Figma imports supported shapes as vectors and lays out SVG text with locally available fonts. Raster frames remain images.

## Install 0.2.0 from GitHub

```bash
npm install github:jinero-online/copy-to-figma#v0.2.0
```

```js
import { copyStyleguideToClipboard } from 'copy-to-figma';
```

Or drop it in with a script tag (IIFE, exposes `window.CopyToFigma`):

```html
<script src="https://cdn.jsdelivr.net/gh/jinero-online/copy-to-figma@v0.2.0/dist/copy-to-figma.iife.js"></script>
```

## Quick start

```js
const n = await CopyToFigma.copyStyleguideToClipboard({
    colors: [{
        label: 'Brand',
        items: [
            { hex: '#6366F1', label: 'primary' },
            { hex: '#111827', label: 'ink' },
            { hex: '#F9FAFB', label: 'paper' },
        ],
    }],
    typography: [
        { tag: 'H1', family: 'Inter', size: '48px', weight: '700', lineHeight: '1.1', sample: 'Grow the good' },
        { tag: 'Body', family: 'Inter', size: '16px', weight: '400', lineHeight: '1.5', sample: 'The quick brown fox jumps over the lazy dog' },
    ],
    spacing: [{ label: 'sm', px: 8 }, { label: 'md', px: 16 }, { label: 'lg', px: 32 }],
    radius: [4, 8, 16, 9999],
    shadows: ['0 1px 2px rgba(0,0,0,.08), 0 8px 24px rgba(0,0,0,.12)'],
    buttons: [{ text: 'Get started', bgColor: '#6366F1', textColor: '#fff', borderRadius: '9999px', fontSize: '15px', fontWeight: '600', padding: '10px 22px' }],
});
console.log(`${n} items on the clipboard — paste into Figma`);
```

Then switch to Figma and press `⌘V` / `Ctrl+V`. That's it.

## Copy a rendered frame

Pass the live element inside a click handler. For a Lottie player, select its rendered SVG or canvas. The player keeps its position and playback state.

```js
import { copySnapshotToClipboard } from 'copy-to-figma';

document.querySelector('#copy').onclick = async () => {
    const frame = document.querySelector('#animation svg, #animation canvas, video');
    if (frame) await copySnapshotToClipboard(frame);
};
```

`snapshotToSvg(element)` returns a board synchronously for preview, storage or composition. Inline SVG keeps supported vector geometry, computed paints and common 2D transforms. A readable canvas or decoded video becomes a PNG embedded in an SVG. Cross-origin restrictions and unavailable frames can cause capture to throw. WebGL needs a readable drawing buffer. The result is static. HTML containers, external SVG sprites, arbitrary CSS effects and full-page layout require a separate renderer.

## Copy your own SVG

Call `copySvgToClipboard` with an SVG string starting with `<svg`, a board or a promise of either. Pass the promise immediately during the click. Browsers supporting promised clipboard items can start the write before rendering finishes.

```js
import { copySvgToClipboard } from 'copy-to-figma';

document.querySelector('#copy').onclick = async () => {
    const count = await copySvgToClipboard(renderSvgAsync());
    console.log(count);
};
```

The result is the board count, or 1 for raw SVG. Empty strings and zero-count boards return 0 and preserve the clipboard. Catch permission and rendering errors in your UI. On browsers with only `writeText`, offer a second click with a ready SVG if the original gesture expired. For a classic script that needs only this method, load `dist/clipboard.iife.js` and call `CopyToFigmaClipboard.copySvgToClipboard(input)`.

## Gradients

```js
const gradients = [
    { label: 'Sunset', angle: 135, stops: ['#F97316', { hex: '#FB7185', offset: 0.35 }, '#7C3AED'] },
    { label: 'Glow', type: 'radial', stops: ['#06B6D4', '#06B6D400'] },
];
await CopyToFigma.copyGradientsToClipboard(gradients);
```

Use at least two stops. Hex values accept 3, 4, 6 or 8 digits. Offsets run from 0 to 1 in nondecreasing order. The builder interpolates unspecified offsets. Linear angles follow CSS degrees and default to 90. Include the same array under `gradients` in a styleguide.


## API

Every `build*` function is **pure** (no DOM — runs in Node too) and returns `{ svg, count }`. Every `copy*` helper builds and writes to `navigator.clipboard`, resolving to the item count.

| Function | Input | Board |
|---|---|---|
| `buildColorsSvg(groups)` | `[{ label, items: [{ hex, label }] }]` | labeled swatch-grid sections |
| `buildGradientsSvg(items)` | `[{ label, type, angle, stops }]` | linear or radial gradients |
| `buildTypographySvg(styles)` | `[{ tag, family, size, weight, lineHeight, letterSpacing, color, sample }]` | type scale — params left, sample in the real font right |
| `buildFontsSvg(items)` | `[{ family, note }]` | font list, each name set in its own family |
| `buildSpacingSvg(items)` | `[{ label, px }]` | spacing bars |
| `buildRadiusSvg(values)` | `[px, …]` | corner-radius squares |
| `buildShadowsSvg(shadows)` | `['0 2px 8px rgba(…)', …]` | shadow cards (feDropShadow approximation + CSS label) |
| `buildButtonsSvg(buttons)` | `[{ text, bgColor, textColor, borderRadius, fontSize, fontWeight, padding, border }]` | rendered button samples |
| `buildIconsSvg(items)` | `[{ name, svg }]` (raw SVG markup) | icon grid — pasted as editable vectors |
| `buildStyleguideSvg(sections)` | any combination of the above | one composed board |
| `copy…ToClipboard` | same as the corresponding builder | each board has its own copy helper |

TypeScript declarations, ESM, CommonJS and browser bundles are included. No runtime dependencies.

## What survives Figma's SVG paste

| SVG feature | In Figma after paste |
|---|---|
| `<rect>`, `<path>`, `<circle>`, fills, strokes | ✅ editable vectors |
| `<text>` with `font-family` / `size` / `weight` | ✅ **editable text**, real font applied when installed; silent fallback otherwise |
| nested `<svg x y width height viewBox>` | ✅ scaled correctly (how the icon grid works) |
| `currentColor` | ✅ resolves from the root `color` attribute |
| gradients (`linearGradient` / `radialGradient`) | ✅ mostly |
| `<filter>` (drop shadows, blurs) | ⚠️ unreliable — expect them to be dropped; keep a CSS label next to the visual |
| `<foreignObject>`, CSS `<style>` blocks | ❌ avoid |
| auto-layout, components, styles, variables | ❌ out of scope — pasted content is plain frames/vectors/text |

Practical implications baked into the builders:

- **Text is never outlined** — your styleguide's headings stay retypable.
- Icon cells re-embed each icon's own `<svg>` with its original `viewBox`, so mixed-size icon sets align on a grid without touching their paths.
- Shadow cards carry both the visual approximation *and* the CSS string, so nothing is lost even if Figma drops the filter.
- Sample text longer than its card is ellipsized at build time (SVG has no text overflow).

## Caveats

- Use trusted SVG markup and trusted DOM sources. Sanitize untrusted artwork separately before preview or insertion. The library preserves raw icon markup and does not provide an HTML or SVG sanitizer.
- Local icon IDs and fragment references are scoped per cell. CSS selectors and animation references in raw markup are outside that rewrite.

- One-way and intentionally lossy: you get frames + vectors + text, not components or tokens. For token *values*, pair the board with a JSON export (e.g. Tokens Studio format).
- `navigator.clipboard.writeText` needs a secure context (https) and a user gesture.
- Icon SVGs containing `<style>` blocks with colliding class names may bleed into each other on one board; prefer cleaned (SVGO'd) icons.

## Development

Run `npm ci`, `npm run build` and `npm test` with Node 20 or newer. Run `npm run test:browser` with Chrome installed or set `CHROME_BIN` to a Chromium executable. The browser tests write sample data to the test clipboard and compare rendered pixels in Chrome. Check the final import separately in Figma.

See the [changelog](CHANGELOG.md) for version details.

## License

MIT © [jinero.online](https://jinero.online)
