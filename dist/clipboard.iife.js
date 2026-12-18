var CopyToFigmaClipboard = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // src/clipboard.js
  var clipboard_exports = {};
  __export(clipboard_exports, {
    copySvgToClipboard: () => copySvgToClipboard
  });
  function normalize(input) {
    const { svg, count = 1 } = typeof input === "string" ? { svg: input } : input ?? {};
    if (count === 0 || svg === "") return { svg: "", count: 0 };
    if (typeof svg !== "string" || !/^<svg(?=[\s/>])/i.test(svg.trimStart()) || !Number.isSafeInteger(count) || count < 1) {
      throw new TypeError("Expected SVG markup or a board with a positive item count");
    }
    return { svg: svg.trim(), count };
  }
  async function copySvgToClipboard(input) {
    const pending = typeof input?.then === "function";
    const board = pending ? Promise.resolve(input).then(normalize) : normalize(input);
    if (!pending && !board.count) return 0;
    const clipboard = globalThis.navigator?.clipboard;
    const Item = globalThis.ClipboardItem;
    if (pending && clipboard?.write && Item) {
      const data = board.then(({ svg, count }) => {
        if (!count) throw new Error("Empty board");
        return new Blob([svg], { type: "text/plain" });
      });
      data.catch(() => {
      });
      try {
        await clipboard.write([new Item({ "text/plain": data })]);
      } catch (error) {
        if (!(await board).count) return 0;
        throw error;
      }
      return (await board).count;
    }
    const ready = pending ? await board : board;
    if (!ready.count) return 0;
    if (clipboard?.writeText) await clipboard.writeText(ready.svg);
    else if (clipboard?.write && Item) {
      const blob = new Blob([ready.svg], { type: "text/plain" });
      await clipboard.write([new Item({ "text/plain": blob })]);
    } else {
      throw new Error("Clipboard unavailable. Use a secure browser context and a user gesture.");
    }
    return ready.count;
  }
  return __toCommonJS(clipboard_exports);
})();
