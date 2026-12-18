# Changelog

## 0.2.0

- Added `copySvgToClipboard` for SVG strings, boards and asynchronous renderers. Empty results leave the clipboard unchanged.
- Added browser snapshots of inline SVG, canvas and decoded video frames. Capture a rendered Lottie SVG or canvas directly.
- Added linear and radial gradient boards with alpha, custom offsets and angle control. Gradients can be included in a full styleguide.
- Added individual copy helpers for fonts, spacing, radius, shadows and buttons.
- Scoped icon identifiers and local paint, mask, clip and use references per cell. Single-quoted dimensions now work too.
- Added TypeScript declarations, a CommonJS entry point and a small standalone clipboard bundle.
- The builders now skip invalid hex colors, negative spacing and radii, icons without an SVG wrapper and empty styleguide sections. Item counts reflect these changes.

## 0.1.0

Initial release with SVG boards for colors, typography, fonts, spacing, radius, shadows, buttons, icons and styleguides.
