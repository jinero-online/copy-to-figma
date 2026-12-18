import test from 'node:test';
import assert from 'node:assert/strict';
import * as api from 'copy-to-figma';

test('gradient boards preserve alpha, offsets, direction and escaping', () => {
    const board = api.buildStyleguideSvg({ gradients: [
        { angle: 0, stops: ['#0000', { hex: '#ffaa0080', offset: 0.25 }, '#fff'] },
        { type: 'radial', label: 'A & <B>', stops: ['#111', '#aaa'] },
        { stops: ['no', '#fff'] }, { stops: ['#aaa'] },
        { stops: [{ hex: '#fff', offset: .7 }, { hex: '#fff', offset: .6 }] },
    ] });
    assert.equal(board.count, 2);
    assert.match(board.svg, /x1="157" y1="188" x2="157" y2="78"/);
    assert.match(board.svg, /offset="0.25" stop-color="#FFAA00" stop-opacity="0.502"/);
    assert.match(board.svg, /<radialGradient id="ctf-gradient-1"/);
    assert.match(board.svg, /A &amp; &lt;B&gt;/);
});

test('icons with shared identifiers keep local gradients, clips and use references', () => {
    const svg = '<svg width=\'12\' height="24"><defs><linearGradient id="a"/><path id="b"/>' +
        '<clipPath id="c"/></defs><use xlink:href="#b" clip-path="url(#c)" fill="url(#a)"/></svg>';
    const board = api.buildStyleguideSvg({ icons: [{ svg: 'no svg' }, { svg }, { svg }] });
    assert.equal(board.count, 2);
    assert.match(board.svg, /Icons \(2\)/);
    assert.equal(board.svg.match(/viewBox="0 0 12 24"/g).length, 2);
    const ids = Array.from(board.svg.matchAll(/\bid="([^"]+)"/g), m => m[1]);
    assert.equal(new Set(ids).size, 6);
    for (const id of ids) assert.ok(board.svg.includes('#' + id));
});

test('invalid swatches and empty sections are skipped, alpha is explicit', () => {
    const invalid = [{ items: [{ hex: 'fff" onclick="x' }] }];
    assert.deepEqual(api.buildStyleguideSvg({ colors: invalid, icons: [{}], gradients: [{}] }), { svg: '', count: 0 });
    const { count, svg } = api.buildColorsSvg([...invalid, { items: [{ hex: '1238' }] }]);
    assert.equal(count, 1);
    assert.match(svg, /fill="#112233" fill-opacity="0.5333"/);
    assert.doesNotMatch(svg, /onclick|undefined/);
});

test('every board has a matching clipboard helper, empty selections never write', async () => {
    for (const key of Object.keys(api).filter(k => k.startsWith('build'))) {
        const copy = api[key.replace(/^build/, 'copy').replace(/Svg$/, 'ToClipboard')];
        assert.equal(await copy([]), 0);
    }
    await assert.rejects(api.copySvgToClipboard('not svg'), TypeError);
    await assert.rejects(api.copySvgToClipboard('<svg/>'), /Clipboard unavailable/);
});

function installClipboard(t, clipboard) {
    const previous = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
    Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { clipboard } });
    t.after(() => {
        if (previous) Object.defineProperty(globalThis, 'navigator', previous);
        else delete globalThis.navigator;
    });
}

test('ready and async boards work with writeText only', async t => {
    const values = [];
    installClipboard(t, { writeText: text => values.push(text) });
    assert.equal(await api.copySvgToClipboard(' <svg/> '), 1);
    assert.equal(await api.copySvgToClipboard(Promise.resolve({ svg: '<svg></svg>', count: 4 })), 4);
    assert.deepEqual(values, ['<svg/>', '<svg></svg>']);
});

test('async write starts in click, propagates render failures and handles blocked writes', async t => {
    installClipboard(t, {});
    t.after(() => { delete globalThis.ClipboardItem; });
    let writes = 0;
    globalThis.ClipboardItem = class { constructor(data) { this.data = data; } };
    navigator.clipboard.write = async ([item]) => {
        writes++;
        const data = await item.data['text/plain'];
        assert.equal(await data.text(), '<svg/>');
    };
    const operation = api.copySvgToClipboard(Promise.resolve('<svg/>'));
    assert.equal(writes, 1);
    assert.equal(await operation, 1);
    assert.equal(await api.copySvgToClipboard(Promise.resolve({ svg: '', count: 0 })), 0);
    await assert.rejects(api.copySvgToClipboard(Promise.reject(new Error('render failed'))), /render failed/);
    navigator.clipboard.write = async () => { throw new Error('blocked'); };
    await assert.rejects(api.copySvgToClipboard(Promise.resolve('<svg/>')), /blocked/);
});
