import { buildStyleguideSvg, copySvgToClipboard, snapshotToSvg, type Board } from 'copy-to-figma';
const board: Board = buildStyleguideSvg({
    gradients: [{ stops: ['#fff', { hex: '#0af', offset: 1 }] }],
    icons: [{ svg: '<svg></svg>' }],
});
const count: Promise<number> = copySvgToClipboard(Promise.resolve(board));
snapshotToSvg(document.createElement('canvas'));
// @ts-expect-error A generic HTML container is not a supported frame source.
snapshotToSvg(document.createElement('div'));
