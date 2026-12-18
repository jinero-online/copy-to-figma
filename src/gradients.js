// Stops use hex colors with optional alpha. Explicit stop-opacity also works
// in SVG readers which only understand six-digit RGB.
export function parseHex(value) {
    const raw = String(value ?? '').trim().replace(/^#/, '');
    if (!/^(?:[a-f\d]{3,4}|[a-f\d]{6}|[a-f\d]{8})$/i.test(raw)) return null;
    const hex = raw.toUpperCase();
    const full = hex.length < 5 ? Array.from(hex, c => c + c).join('') : hex;
    const alpha = full.length === 8 ? +(parseInt(full.slice(6), 16) / 255).toFixed(4) : 1;
    return { label: '#' + hex, color: '#' + full.slice(0, 6), alpha };
}

export function opacity(alpha, name) {
    return alpha === 1 ? '' : ' ' + name + '="' + alpha + '"';
}

function direction(degrees, { left, top, width, height }) {
    // Use user units to keep the CSS angle on non-square swatches.
    const radians = (degrees % 360) * Math.PI / 180;
    const x = Math.sin(radians), y = -Math.cos(radians);
    const k = (Math.abs(x) * width + Math.abs(y) * height) / 2;
    const cx = left + width / 2, cy = top + height / 2;
    const round = v => +v.toFixed(6);
    return `gradientUnits="userSpaceOnUse" x1="${round(cx - x*k)}" y1="${round(cy - y*k)}" `
        + `x2="${round(cx + x*k)}" y2="${round(cy + y*k)}"`;
}

export function gradient(item, id, bounds) {
    if (!Array.isArray(item?.stops) || item.stops.length < 2) return '';
    if (item.type && !['linear', 'radial'].includes(item.type)) return '';
    if (item.angle != null && !Number.isFinite(item.angle)) return '';
    // Fill runs of unspecified offsets between the adjacent explicit stops.
    const offsets = item.stops.map(stop => stop?.offset);
    offsets[0] ??= 0;
    offsets[offsets.length - 1] ??= 1;
    let start = 0;
    for (let i = 0; i < offsets.length; i++) {
        const end = offsets[i];
        if (end == null) continue;
        if (!Number.isFinite(end) || end < 0 || end > 1 || end < offsets[start]) return '';
        for (let j = start + 1; j < i; j++) {
            offsets[j] = offsets[start] + (end - offsets[start]) * (j - start) / (i - start);
        }
        start = i;
    }
    let stops = '';
    for (const [i, stop] of item.stops.entries()) {
        const paint = parseHex(typeof stop === 'string' ? stop : stop?.hex);
        const offset = offsets[i];
        if (!paint) return '';
        stops += `<stop offset="${offset}" stop-color="${paint.color}"${opacity(paint.alpha, 'stop-opacity')}/>`;
    }
    return item.type === 'radial'
        ? `<radialGradient id="${id}">${stops}</radialGradient>`
        : `<linearGradient id="${id}" ${direction(item.angle ?? 90, bounds)}>${stops}</linearGradient>`;
}
