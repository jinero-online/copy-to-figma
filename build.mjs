import { build } from 'esbuild';
import { copyFile } from 'node:fs/promises';

const bundle = (entry, file, format, globalName) => build({
    entryPoints: ['src/' + entry + '.js'], outfile: 'dist/' + file,
    bundle: true, format, globalName, target: 'es2020',
});
await Promise.all([
    bundle('index', 'copy-to-figma.esm.js', 'esm'),
    bundle('index', 'copy-to-figma.cjs', 'cjs'),
    bundle('index', 'copy-to-figma.iife.js', 'iife', 'CopyToFigma'),
    bundle('clipboard', 'clipboard.iife.js', 'iife', 'CopyToFigmaClipboard'),
]);
await copyFile('dist/copy-to-figma.iife.js', 'docs/copy-to-figma.iife.js');
