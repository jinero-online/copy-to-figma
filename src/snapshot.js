import { copySvgToClipboard } from './clipboard.js';

const paint = [
    'fill', 'fill-rule', 'fill-opacity', 'stroke', 'stroke-width', 'stroke-opacity',
    'stroke-linecap', 'stroke-linejoin', 'stroke-miterlimit', 'stroke-dasharray',
    'stroke-dashoffset', 'opacity', 'clip-path', 'clip-rule', 'mask', 'filter',
    'stop-color', 'stop-opacity', 'visibility', 'vector-effect', 'paint-order',
];
const textStyle = ['font-family', 'font-size', 'font-weight', 'font-style', 'text-anchor', 'letter-spacing'];
const geometry = {
    rect: 'x y width height rx ry', image: 'x y width height',
    circle: 'cx cy r', ellipse: 'cx cy rx ry', line: 'x1 x2 y1 y2',
};

function freeze(source, target, view) {
    const style = view.getComputedStyle(source);
    const tag = source.localName;
    target.removeAttribute('style');
    target.removeAttribute('class');
    for (const { name } of Array.from(target.attributes)) {
        if (/^on/i.test(name)) target.removeAttribute(name);
    }
    if (style.display === 'none') target.setAttribute('display', 'none');
    else target.removeAttribute('display');
    for (const key of paint) {
        const value = style.getPropertyValue(key);
        if (value && (value !== 'none' || key === 'fill' || target.hasAttribute(key))) {
            target.setAttribute(key, value);
        }
    }
    if (tag === 'text' || tag === 'tspan') {
        for (const key of textStyle) target.setAttribute(key, style.getPropertyValue(key));
    }
    if (Object.prototype.hasOwnProperty.call(geometry, tag)) {
        for (const key of geometry[tag].split(' ')) {
            const value = style.getPropertyValue(key);
            if (value && value !== 'auto') target.setAttribute(key, value.replace(/px$/, ''));
        }
    }
    if (tag === 'path') {
        const path = style.getPropertyValue('d').match(/^path\(["'](.+)["']\)$/);
        if (path) target.setAttribute('d', path[1]);
    }
    if (source.animatedPoints?.length) {
        target.setAttribute('points', Array.from(source.animatedPoints, p => p.x + ',' + p.y).join(' '));
    }
    if (tag === 'stop') target.setAttribute('offset', source.offset.animVal);
    const box = source.viewBox?.animVal;
    if (box?.width) target.setAttribute('viewBox', [box.x, box.y, box.width, box.height].join(' '));

    // Relative matrices preserve CSS transform origins and SMIL motion paths.
    // Nested svg viewports already contribute their own scaling.
    if (tag !== 'svg' && source.getCTM && source.parentElement?.getCTM) {
        const parent = source.parentElement.getCTM();
        const current = source.getCTM();
        if (parent && current && parent.a * parent.d !== parent.b * parent.c) {
            const m = parent.inverse().multiply(current);
            const values = [m.a, m.b, m.c, m.d, m.e, m.f].map(n => +n.toFixed(6));
            if (values.every(Number.isFinite)) {
                if (values.join(' ') === '1 0 0 1 0 0') target.removeAttribute('transform');
                else target.setAttribute('transform', 'matrix(' + values.join(' ') + ')');
            }
        }
    } else if (tag === 'svg' && style.transform && style.transform !== 'none') {
        target.setAttribute('transform', style.transform);
        target.setAttribute('transform-origin', style.transformOrigin);
    }
}

function vectorFrame(source, width, height) {
    const view = source.ownerDocument.defaultView;
    if (!view || !source.isConnected) throw new Error('Attach the SVG to a rendered document before capture');
    const clone = source.cloneNode(true);
    const originals = [source, ...source.querySelectorAll('*')];
    const copies = [clone, ...clone.querySelectorAll('*')];
    for (let i = 0; i < originals.length; i++) {
        const node = originals[i];
        if (/^(animate.*|set|mpath|style|script|foreignObject)$/i.test(node.localName)) copies[i].remove();
        else if (node.namespaceURI === source.namespaceURI) freeze(node, copies[i], view);
    }
    clone.setAttribute('width', width);
    clone.setAttribute('height', height);
    if (!clone.hasAttribute('viewBox')) clone.setAttribute('viewBox', '0 0 ' + width + ' ' + height);
    return new view.XMLSerializer().serializeToString(clone);
}

// Read the current frame synchronously. No pause, seek or player dependency.
export function snapshotToSvg(source) {
    const tag = source?.localName;
    if (!['svg', 'canvas', 'video'].includes(tag)) {
        throw new TypeError('Expected an SVG, canvas or video element');
    }
    const width = source.clientWidth || source.videoWidth || source.width?.baseVal?.value || source.width;
    const height = source.clientHeight || source.videoHeight || source.height?.baseVal?.value || source.height;
    if (![width, height].every(n => Number.isFinite(n) && n > 0)) throw new Error('Frame has no size');
    if (tag === 'svg') return { svg: vectorFrame(source, width, height), count: 1 };

    let canvas = source;
    if (tag === 'video') {
        if (source.readyState < 2) throw new Error('Video has no decoded frame');
        canvas = source.ownerDocument.createElement('canvas');
        canvas.width = source.videoWidth;
        canvas.height = source.videoHeight;
        canvas.getContext('2d').drawImage(source, 0, 0);
    }
    const png = canvas.toDataURL('image/png');
    if (!png.startsWith('data:image/png;')) throw new Error('Canvas pixels unavailable');
    const size = 'width="' + width + '" height="' + height + '"';
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" ' +
        size + ' viewBox="0 0 ' + width + ' ' + height + '"><image ' + size +
        ' preserveAspectRatio="none" xlink:href="' + png + '"/></svg>';
    return { svg, count: 1 };
}

export async function copySnapshotToClipboard(source) {
    return copySvgToClipboard(snapshotToSvg(source));
}
