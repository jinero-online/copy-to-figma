import { resolve } from 'node:path';
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';

const browser = await chromium.launch(process.env.CHROME_BIN
    ? { executablePath: process.env.CHROME_BIN } : { channel: 'chrome' });
try {
    const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'] });
    await context.route('**/*', route => route.fulfill({ contentType: 'text/html', body: '<body></body>' }));
    const page = await context.newPage();
    await page.goto('https://clipboard.test/');
    await page.addScriptTag({ path: 'dist/copy-to-figma.iife.js' });
    const result = await page.evaluate(async () => {
        const api = window.CopyToFigma;
        const read = () => navigator.clipboard.readText();
        const inspect = async (board, points) => {
            const image = new Image();
            image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(board.svg);
            await image.decode();
            const canvas = document.createElement('canvas');
            canvas.width = image.width;
            canvas.height = image.height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(image, 0, 0);
            return points.map(([x, y]) => [...ctx.getImageData(x, y, 1, 1).data]);
        };
        const icon = color => ({ svg: `<svg width='20' height='20'>
            <defs><linearGradient id="a"><stop stop-color="${color}"/></linearGradient></defs>
            <rect width="20" height="20" fill="url(#a)"/></svg>` });
        const grid = api.buildIconsSvg([icon('red'), icon('blue')]);
        const icons = await inspect(grid, [[80, 120], [198, 120]]);
        document.body.innerHTML = `<style>.tile {fill: red} g {transform:translateX(10px)}</style>
            <svg width="80" height="40">
              <g><rect class="tile" width="20" height="20">
              <animate attributeName="x" from="0" to="40" dur="4s" fill="freeze"/></rect></g>
            </svg>`;
        const source = document.querySelector('svg');
        source.pauseAnimations();
        source.setCurrentTime(2);
        const frame = api.snapshotToSvg(source);
        const time = source.getCurrentTime();
        source.setCurrentTime(4);
        const pixels = await inspect(frame, [[15, 5], [35, 5], [55, 5]]);
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 10;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = 'blue';
        ctx.fillRect(0, 0, 10, 10);
        const still = api.snapshotToSvg(canvas);
        const video = document.createElement('video');
        video.muted = true;
        video.srcObject = canvas.captureStream(10);
        await video.play();
        const videoFrame = api.snapshotToSvg(video);
        const playing = !video.paused;
        video.srcObject.getTracks().forEach(track => track.stop());
        ctx.clearRect(0, 0, 10, 10);
        const media = await Promise.all([still, videoFrame].map(board => inspect(board, [[5, 5]])));
        const copied = await api.copySvgToClipboard(Promise.resolve(grid));
        const first = await read();
        const empty = await api.copySvgToClipboard(Promise.resolve({ count: 0, svg: '' }));
        const failure = await api.copySvgToClipboard(Promise.reject(new Error('render failed'))).catch(e => e.message);
        return { icons, pixels, time, playing, media, copied, empty, failure,
            preserved: first === grid.svg && await read() === first, animated: frame.svg.includes('<animate') };
    });
    const red = [255, 0, 0, 255], blue = [0, 0, 255, 255], clear = [0, 0, 0, 0];
    assert.deepEqual(result, {
        icons: [red, blue], pixels: [clear, red, clear], time: 2, playing: true,
        media: [[blue], [blue]], copied: 2, empty: 0, failure: 'render failed', preserved: true, animated: false,
    });
    await context.route('https://demo.test/**', route => {
        const script = route.request().url().endsWith('.js');
        return route.fulfill({ path: resolve('docs', script ? 'copy-to-figma.iife.js' : 'index.html') });
    });
    await page.goto('https://demo.test/');
    for (const button of ['btnColors', 'btnType', 'btnIcons', 'btnGradients', 'btnStyleguide']) {
        await page.click('#' + button);
        await page.waitForFunction(id => document.getElementById(id).textContent.startsWith('Copied'), button);
        assert.ok((await page.evaluate(() => navigator.clipboard.readText())).startsWith('<svg '));
    }
    assert.equal(await page.locator('#preview linearGradient').count(), 2);
    assert.equal(await page.locator('#preview radialGradient').count(), 1);
    console.log('ok demo: five clipboard buttons');
    console.log('ok Chrome: scoped paints, SMIL, CSS transforms, canvas, video and real clipboard');
} finally {
    await browser.close();
}
