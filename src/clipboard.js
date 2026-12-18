// Keep this module independent of the DOM and board generators. A picker
// running as a classic content script only needs the small clipboard bundle.
function normalize(input) {
    const { svg, count = 1 } = typeof input === 'string' ? { svg: input } : input ?? {};
    if (count === 0 || svg === '') return { svg: '', count: 0 };
    if (typeof svg !== 'string' || !/^<svg(?=[\s/>])/i.test(svg.trimStart()) ||
        !Number.isSafeInteger(count) || count < 1) {
        throw new TypeError('Expected SVG markup or a board with a positive item count');
    }
    return { svg: svg.trim(), count };
}

export async function copySvgToClipboard(input) {
    const pending = typeof input?.then === 'function';
    const board = pending ? Promise.resolve(input).then(normalize) : normalize(input);
    if (!pending && !board.count) return 0;
    const clipboard = globalThis.navigator?.clipboard;
    const Item = globalThis.ClipboardItem;

    // Start a pending write synchronously during the click. A rejected Blob
    // cancels the write, preserving the previous clipboard on render failure.
    if (pending && clipboard?.write && Item) {
        const data = board.then(({ svg, count }) => {
            if (!count) throw new Error('Empty board');
            return new Blob([svg], { type: 'text/plain' });
        });
        data.catch(() => {}); // Permission can fail before the browser consumes the item.
        try {
            await clipboard.write([new Item({ 'text/plain': data })]);
        } catch (error) {
            // Prefer the producer's error over a generic Clipboard API failure.
            if (!(await board).count) return 0;
            throw error;
        }
        return (await board).count;
    }

    const ready = pending ? await board : board;
    if (!ready.count) return 0;
    if (clipboard?.writeText) await clipboard.writeText(ready.svg);
    else if (clipboard?.write && Item) {
        const blob = new Blob([ready.svg], { type: 'text/plain' });
        await clipboard.write([new Item({ 'text/plain': blob })]);
    } else {
        throw new Error('Clipboard unavailable. Use a secure browser context and a user gesture.');
    }
    return ready.count;
}
