var CopyToFigma = (() => {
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

  // src/index.js
  var index_exports = {};
  __export(index_exports, {
    buildButtonsSvg: () => buildButtonsSvg,
    buildColorsSvg: () => buildColorsSvg,
    buildFontsSvg: () => buildFontsSvg,
    buildGradientsSvg: () => buildGradientsSvg,
    buildIconsSvg: () => buildIconsSvg,
    buildRadiusSvg: () => buildRadiusSvg,
    buildShadowsSvg: () => buildShadowsSvg,
    buildSpacingSvg: () => buildSpacingSvg,
    buildStyleguideSvg: () => buildStyleguideSvg,
    buildTypographySvg: () => buildTypographySvg,
    copyButtonsToClipboard: () => copyButtonsToClipboard,
    copyColorsToClipboard: () => copyColorsToClipboard,
    copyFontsToClipboard: () => copyFontsToClipboard,
    copyGradientsToClipboard: () => copyGradientsToClipboard,
    copyIconsToClipboard: () => copyIconsToClipboard,
    copyRadiusToClipboard: () => copyRadiusToClipboard,
    copyShadowsToClipboard: () => copyShadowsToClipboard,
    copySnapshotToClipboard: () => copySnapshotToClipboard,
    copySpacingToClipboard: () => copySpacingToClipboard,
    copyStyleguideToClipboard: () => copyStyleguideToClipboard,
    copySvgToClipboard: () => copySvgToClipboard,
    copyTypographyToClipboard: () => copyTypographyToClipboard,
    snapshotToSvg: () => snapshotToSvg
  });

  // src/clipboard.js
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

  // src/gradients.js
  function parseHex(value) {
    const raw = String(value ?? "").trim().replace(/^#/, "");
    if (!/^(?:[a-f\d]{3,4}|[a-f\d]{6}|[a-f\d]{8})$/i.test(raw)) return null;
    const hex = raw.toUpperCase();
    const full = hex.length < 5 ? Array.from(hex, (c) => c + c).join("") : hex;
    const alpha = full.length === 8 ? +(parseInt(full.slice(6), 16) / 255).toFixed(4) : 1;
    return { label: "#" + hex, color: "#" + full.slice(0, 6), alpha };
  }
  function opacity(alpha, name) {
    return alpha === 1 ? "" : " " + name + '="' + alpha + '"';
  }
  function direction(degrees, { left, top, width, height }) {
    const radians = degrees % 360 * Math.PI / 180;
    const x = Math.sin(radians), y = -Math.cos(radians);
    const k = (Math.abs(x) * width + Math.abs(y) * height) / 2;
    const cx = left + width / 2, cy = top + height / 2;
    const round = (v) => +v.toFixed(6);
    return `gradientUnits="userSpaceOnUse" x1="${round(cx - x * k)}" y1="${round(cy - y * k)}" x2="${round(cx + x * k)}" y2="${round(cy + y * k)}"`;
  }
  function gradient(item, id, bounds) {
    var _a;
    if (!Array.isArray(item?.stops) || item.stops.length < 2) return "";
    if (item.type && !["linear", "radial"].includes(item.type)) return "";
    if (item.angle != null && !Number.isFinite(item.angle)) return "";
    const offsets = item.stops.map((stop) => stop?.offset);
    offsets[0] ?? (offsets[0] = 0);
    offsets[_a = offsets.length - 1] ?? (offsets[_a] = 1);
    let start = 0;
    for (let i = 0; i < offsets.length; i++) {
      const end = offsets[i];
      if (end == null) continue;
      if (!Number.isFinite(end) || end < 0 || end > 1 || end < offsets[start]) return "";
      for (let j = start + 1; j < i; j++) {
        offsets[j] = offsets[start] + (end - offsets[start]) * (j - start) / (i - start);
      }
      start = i;
    }
    let stops = "";
    for (const [i, stop] of item.stops.entries()) {
      const paint2 = parseHex(typeof stop === "string" ? stop : stop?.hex);
      const offset = offsets[i];
      if (!paint2) return "";
      stops += `<stop offset="${offset}" stop-color="${paint2.color}"${opacity(paint2.alpha, "stop-opacity")}/>`;
    }
    return item.type === "radial" ? `<radialGradient id="${id}">${stops}</radialGradient>` : `<linearGradient id="${id}" ${direction(item.angle ?? 90, bounds)}>${stops}</linearGradient>`;
  }

  // src/snapshot.js
  var paint = [
    "fill",
    "fill-rule",
    "fill-opacity",
    "stroke",
    "stroke-width",
    "stroke-opacity",
    "stroke-linecap",
    "stroke-linejoin",
    "stroke-miterlimit",
    "stroke-dasharray",
    "stroke-dashoffset",
    "opacity",
    "clip-path",
    "clip-rule",
    "mask",
    "filter",
    "stop-color",
    "stop-opacity",
    "visibility",
    "vector-effect",
    "paint-order"
  ];
  var textStyle = ["font-family", "font-size", "font-weight", "font-style", "text-anchor", "letter-spacing"];
  var geometry = {
    rect: "x y width height rx ry",
    image: "x y width height",
    circle: "cx cy r",
    ellipse: "cx cy rx ry",
    line: "x1 x2 y1 y2"
  };
  function freeze(source, target, view) {
    const style = view.getComputedStyle(source);
    const tag = source.localName;
    target.removeAttribute("style");
    target.removeAttribute("class");
    for (const { name } of Array.from(target.attributes)) {
      if (/^on/i.test(name)) target.removeAttribute(name);
    }
    if (style.display === "none") target.setAttribute("display", "none");
    else target.removeAttribute("display");
    for (const key of paint) {
      const value = style.getPropertyValue(key);
      if (value && (value !== "none" || key === "fill" || target.hasAttribute(key))) {
        target.setAttribute(key, value);
      }
    }
    if (tag === "text" || tag === "tspan") {
      for (const key of textStyle) target.setAttribute(key, style.getPropertyValue(key));
    }
    if (Object.prototype.hasOwnProperty.call(geometry, tag)) {
      for (const key of geometry[tag].split(" ")) {
        const value = style.getPropertyValue(key);
        if (value && value !== "auto") target.setAttribute(key, value.replace(/px$/, ""));
      }
    }
    if (tag === "path") {
      const path = style.getPropertyValue("d").match(/^path\(["'](.+)["']\)$/);
      if (path) target.setAttribute("d", path[1]);
    }
    if (source.animatedPoints?.length) {
      target.setAttribute("points", Array.from(source.animatedPoints, (p) => p.x + "," + p.y).join(" "));
    }
    if (tag === "stop") target.setAttribute("offset", source.offset.animVal);
    const box = source.viewBox?.animVal;
    if (box?.width) target.setAttribute("viewBox", [box.x, box.y, box.width, box.height].join(" "));
    if (tag !== "svg" && source.getCTM && source.parentElement?.getCTM) {
      const parent = source.parentElement.getCTM();
      const current = source.getCTM();
      if (parent && current && parent.a * parent.d !== parent.b * parent.c) {
        const m = parent.inverse().multiply(current);
        const values = [m.a, m.b, m.c, m.d, m.e, m.f].map((n) => +n.toFixed(6));
        if (values.every(Number.isFinite)) {
          if (values.join(" ") === "1 0 0 1 0 0") target.removeAttribute("transform");
          else target.setAttribute("transform", "matrix(" + values.join(" ") + ")");
        }
      }
    } else if (tag === "svg" && style.transform && style.transform !== "none") {
      target.setAttribute("transform", style.transform);
      target.setAttribute("transform-origin", style.transformOrigin);
    }
  }
  function vectorFrame(source, width, height) {
    const view = source.ownerDocument.defaultView;
    if (!view || !source.isConnected) throw new Error("Attach the SVG to a rendered document before capture");
    const clone = source.cloneNode(true);
    const originals = [source, ...source.querySelectorAll("*")];
    const copies = [clone, ...clone.querySelectorAll("*")];
    for (let i = 0; i < originals.length; i++) {
      const node = originals[i];
      if (/^(animate.*|set|mpath|style|script|foreignObject)$/i.test(node.localName)) copies[i].remove();
      else if (node.namespaceURI === source.namespaceURI) freeze(node, copies[i], view);
    }
    clone.setAttribute("width", width);
    clone.setAttribute("height", height);
    if (!clone.hasAttribute("viewBox")) clone.setAttribute("viewBox", "0 0 " + width + " " + height);
    return new view.XMLSerializer().serializeToString(clone);
  }
  function snapshotToSvg(source) {
    const tag = source?.localName;
    if (!["svg", "canvas", "video"].includes(tag)) {
      throw new TypeError("Expected an SVG, canvas or video element");
    }
    const width = source.clientWidth || source.videoWidth || source.width?.baseVal?.value || source.width;
    const height = source.clientHeight || source.videoHeight || source.height?.baseVal?.value || source.height;
    if (![width, height].every((n) => Number.isFinite(n) && n > 0)) throw new Error("Frame has no size");
    if (tag === "svg") return { svg: vectorFrame(source, width, height), count: 1 };
    let canvas = source;
    if (tag === "video") {
      if (source.readyState < 2) throw new Error("Video has no decoded frame");
      canvas = source.ownerDocument.createElement("canvas");
      canvas.width = source.videoWidth;
      canvas.height = source.videoHeight;
      canvas.getContext("2d").drawImage(source, 0, 0);
    }
    const png = canvas.toDataURL("image/png");
    if (!png.startsWith("data:image/png;")) throw new Error("Canvas pixels unavailable");
    const size = 'width="' + width + '" height="' + height + '"';
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" ' + size + ' viewBox="0 0 ' + width + " " + height + '"><image ' + size + ' preserveAspectRatio="none" xlink:href="' + png + '"/></svg>';
    return { svg, count: 1 };
  }
  async function copySnapshotToClipboard(source) {
    return copySvgToClipboard(snapshotToSvg(source));
  }

  // src/index.js
  var UI_FONT = "Inter, -apple-system, system-ui, sans-serif";
  var INK = "#1B1B1B";
  var MUTED = "#7A7A7A";
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function hexRgb(h) {
    h = String(h).replace("#", "");
    if (h.length === 3) h = h.split("").map((c) => c + c).join("");
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  function contrastInk(hex, alpha) {
    const [r, g, b] = hexRgb(hex);
    return (0.299 * r + 0.587 * g + 0.114 * b) * alpha + 255 * (1 - alpha) > 150 ? INK : "#FFFFFF";
  }
  function luminance(hex) {
    const [r, g, b] = hexRgb(hex);
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  }
  var num = (v, fallback = 0) => {
    const n = parseFloat(v);
    return Number.isFinite(n) ? n : fallback;
  };
  function splitTop(str) {
    const out = [];
    let depth = 0, cur = "";
    for (const ch of String(str)) {
      if (ch === "(") depth += 1;
      if (ch === ")") depth -= 1;
      if (ch === "," && depth === 0) {
        out.push(cur.trim());
        cur = "";
        continue;
      }
      cur += ch;
    }
    if (cur.trim()) out.push(cur.trim());
    return out;
  }
  function frame(w, h, inner, bg = "#FFFFFF") {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" rx="16" fill="${bg}"/>` + inner + "</svg>";
  }
  var title = (text, pad = 32) => `<text x="${pad}" y="${pad + 24}" font-family="${UI_FONT}" font-size="20" font-weight="700" fill="${INK}">${esc(text)}</text>`;
  function buildColorsSvg(groups) {
    const PAD = 32, W = 150, H = 104, GAPX = 16, GAPY = 20, COLS = 5, HEADER_H = 34, SECTION_GAP = 26;
    const frameW = PAD * 2 + COLS * W + (COLS - 1) * GAPX;
    const parts = [];
    let y = PAD, count = 0;
    for (const g of groups || []) {
      const items = (g?.items || []).map((it) => ({ it, paint: parseHex(it?.hex) })).filter((row) => row.paint);
      if (!items.length) continue;
      parts.push(`<text x="${PAD}" y="${y + 16}" font-family="${UI_FONT}" font-size="16" font-weight="600" fill="${INK}">${esc(g.label ?? "Colors")} (${items.length})</text>`);
      y += HEADER_H;
      const rowY = y;
      items.forEach(({ it, paint: paint2 }, k) => {
        const col = k % COLS, row = Math.floor(k / COLS);
        const sx = PAD + col * (W + GAPX), sy = rowY + row * (H + GAPY);
        const hex = paint2.label;
        const tc = contrastInk(paint2.color, paint2.alpha);
        const name = it.label && String(it.label).toUpperCase() !== hex ? it.label : null;
        const cx = sx + W / 2;
        parts.push(`<rect x="${sx}" y="${sy}" width="${W}" height="${H}" rx="10" fill="${paint2.color}"${opacity(paint2.alpha, "fill-opacity")}/>`);
        if (name) {
          parts.push(`<text x="${cx}" y="${sy + H / 2 - 2}" font-family="${UI_FONT}" font-size="13" font-weight="600" text-anchor="middle" fill="${tc}">${esc(hex)}</text>`);
          parts.push(`<text x="${cx}" y="${sy + H / 2 + 16}" font-family="${UI_FONT}" font-size="11" text-anchor="middle" fill="${tc}">${esc(name)}</text>`);
        } else {
          parts.push(`<text x="${cx}" y="${sy + H / 2 + 4}" font-family="${UI_FONT}" font-size="13" font-weight="600" text-anchor="middle" fill="${tc}">${esc(hex)}</text>`);
        }
        count += 1;
      });
      const rows = Math.ceil(items.length / COLS);
      y = rowY + rows * (H + GAPY) - GAPY + SECTION_GAP;
    }
    const frameH = Math.max(y - SECTION_GAP + PAD, PAD * 2);
    return { svg: frame(frameW, frameH, parts.join("")), count };
  }
  function buildGradientsSvg(items) {
    const cards = [], width = 250, height = 110;
    for (const item of items || []) {
      const id = "ctf-gradient-" + cards.length;
      const x = 32 + cards.length % 3 * 266;
      const y = 78 + Math.floor(cards.length / 3) * 156;
      const def = gradient(item, id, { left: x, top: y, width, height });
      if (def) cards.push({ x, y, id, def, label: item.label || (item.type === "radial" ? "Radial" : "Linear") });
    }
    const parts = [title("Gradients"), "<defs>", ...cards.map((card) => card.def), "</defs>"];
    cards.forEach(({ x, y, id, label }) => {
      parts.push(`<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="10" fill="url(#${id})"/>`);
      parts.push(`<text x="${x}" y="${y + 130}" font-family="${UI_FONT}" font-size="13" fill="${INK}">${esc(label)}</text>`);
    });
    const frameWidth = 48 + Math.max(1, Math.min(3, cards.length)) * 266;
    return { svg: frame(frameWidth, 86 + Math.ceil(cards.length / 3) * 156, parts.join("")), count: cards.length };
  }
  function buildTypographySvg(styles) {
    styles = (styles || []).filter((s) => s && s.tag);
    const PAD = 32, LEFTW = 220, GAP = 24, CARDW = 560, TITLE_H = 46;
    const frameW = PAD * 2 + LEFTW + GAP + CARDW;
    const cardX = PAD + LEFTW + GAP;
    const parts = [title("Typography")];
    let y = PAD + TITLE_H, count = 0;
    for (const s of styles) {
      const real = parseFloat(s.size) || 16;
      const disp = Math.max(12, Math.min(real, 56));
      const rowH = Math.max(disp * 1.5, 78);
      const cardH = rowH - 10;
      parts.push(`<rect x="${cardX}" y="${y}" width="${CARDW}" height="${cardH}" rx="10" fill="#F7F7F7"/>`);
      parts.push(`<text x="${PAD}" y="${y + 22}" font-family="${UI_FONT}" font-size="15" font-weight="600" fill="${INK}">${esc(s.tag)}</text>`);
      const lines = [];
      if (s.family) lines.push(s.family);
      lines.push([s.size, (s.weight || "400") + "", s.lineHeight && s.lineHeight !== "normal" ? "LH " + s.lineHeight : ""].filter(Boolean).join("  \xB7  "));
      const extra = [];
      if (s.letterSpacing && s.letterSpacing !== "normal") extra.push("LS " + s.letterSpacing);
      if (s.color) extra.push(String(s.color).toUpperCase());
      if (extra.length) lines.push(extra.join("  \xB7  "));
      let py = y + 41;
      for (const ln of lines) {
        parts.push(`<text x="${PAD}" y="${py}" font-family="${UI_FONT}" font-size="11" fill="${MUTED}">${esc(ln)}</text>`);
        py += 15;
      }
      const paint2 = parseHex(s.color);
      const color = paint2 && luminance(paint2.color) < 0.78 ? paint2.label : INK;
      const maxChars = Math.max(6, Math.floor((CARDW - 40) / (disp * 0.56)));
      let sample = (s.sample || "The quick brown fox").replace(/\s+/g, " ").trim();
      if (sample.length > maxChars) sample = sample.slice(0, maxChars - 1) + "\u2026";
      const family = `&quot;${esc(s.family || "Inter")}&quot;, ${UI_FONT}`;
      const baseline = y + cardH / 2 + disp * 0.34;
      parts.push(`<text x="${cardX + 20}" y="${baseline}" font-family="${family}" font-size="${disp}" font-weight="${esc((s.weight || 400) + "")}" fill="${color}">${esc(sample)}</text>`);
      y += rowH;
      count += 1;
    }
    return { svg: frame(frameW, y + PAD - 4, parts.join("")), count };
  }
  function buildFontsSvg(items) {
    items = (items || []).filter((it) => it && it.family);
    const PAD = 32, ROW_H = 56, TITLE_H = 46, FRAME_W = 640;
    const parts = [title("Fonts")];
    let y = PAD + TITLE_H;
    for (const it of items) {
      const fam = `&quot;${esc(it.family)}&quot;, ${UI_FONT}`;
      parts.push(`<text x="${PAD}" y="${y + 26}" font-family="${fam}" font-size="24" fill="${INK}">${esc(it.family)}</text>`);
      if (it.note) {
        parts.push(`<text x="${PAD}" y="${y + 44}" font-family="${UI_FONT}" font-size="11" fill="${MUTED}">${esc(it.note)}</text>`);
      }
      y += ROW_H;
    }
    return { svg: frame(FRAME_W, y + PAD - 12, parts.join("")), count: items.length };
  }
  function buildSpacingSvg(items) {
    items = (items || []).filter((it) => it && Number.isFinite(it.px) && it.px >= 0);
    const PAD = 32, ROW_H = 34, LABELW = 96, BARH = 20, TITLE_H = 46, MAXBAR = 560;
    const maxPx = Math.max(...items.map((i) => i.px), 1);
    const scale = Math.min(1, MAXBAR / maxPx);
    const frameW = PAD * 2 + LABELW + MAXBAR + 90;
    const parts = [title("Spacing")];
    let y = PAD + TITLE_H;
    for (const it of items) {
      const w = Math.max(2, it.px * scale);
      const cy = y + ROW_H / 2;
      parts.push(`<text x="${PAD}" y="${cy + 4}" font-family="${UI_FONT}" font-size="13" font-weight="600" fill="${INK}">${esc(it.label ?? "")}</text>`);
      parts.push(`<rect x="${PAD + LABELW}" y="${cy - BARH / 2}" width="${w}" height="${BARH}" rx="4" fill="#6366F1"/>`);
      parts.push(`<text x="${PAD + LABELW + w + 10}" y="${cy + 4}" font-family="${UI_FONT}" font-size="12" fill="${MUTED}">${esc(Math.round(it.px) + "px")}</text>`);
      y += ROW_H;
    }
    return { svg: frame(frameW, y + PAD, parts.join("")), count: items.length };
  }
  function buildRadiusSvg(values) {
    values = (values || []).map((v) => num(v, NaN)).filter((v) => Number.isFinite(v) && v >= 0);
    const PAD = 32, TITLE_H = 46, SZ = 88, GAP = 22, LABEL_H = 26, PER_ROW = 6;
    const cols = Math.max(1, Math.min(values.length, PER_ROW));
    const frameW = PAD * 2 + cols * SZ + (cols - 1) * GAP;
    const parts = [title("Border radius")];
    values.forEach((v, i) => {
      const col = i % PER_ROW, row = Math.floor(i / PER_ROW);
      const x = PAD + col * (SZ + GAP);
      const y = PAD + TITLE_H + row * (SZ + LABEL_H + GAP);
      parts.push(`<rect x="${x}" y="${y}" width="${SZ}" height="${SZ}" rx="${Math.min(v, SZ / 2)}" fill="#EEF2FF" stroke="#6366F1" stroke-width="1.5"/>`);
      parts.push(`<text x="${x + SZ / 2}" y="${y + SZ + 18}" text-anchor="middle" font-family="${UI_FONT}" font-size="12" fill="${MUTED}">${esc(Math.round(v) + "px")}</text>`);
    });
    const rows = Math.ceil(values.length / PER_ROW);
    return { svg: frame(frameW, PAD * 2 + TITLE_H + rows * (SZ + LABEL_H + GAP) - GAP, parts.join("")), count: values.length };
  }
  function buildShadowsSvg(shadows) {
    shadows = (shadows || []).filter(Boolean);
    const PAD = 32, TITLE_H = 50, CARD_W = 200, CARD_H = 92, GAP_X = 40, GAP_Y = 64, PER_ROW = 3, LABEL_H = 18;
    const cols = Math.max(1, Math.min(shadows.length, PER_ROW));
    const frameW = PAD * 2 + cols * CARD_W + (cols - 1) * GAP_X;
    const defs = [];
    const parts = [title("Shadows")];
    shadows.forEach((css, i) => {
      const first = splitTop(css).find((p) => !/\binset\b/.test(p)) || splitTop(css)[0] || "";
      const nums = (first.match(/-?\d*\.?\d+(?=px)/g) || []).map(Number);
      const [dx = 0, dy = 2, blur = 4] = nums;
      const color = (first.match(/rgba?\([^)]*\)|#[0-9a-fA-F]{3,8}/) || ["rgba(0,0,0,0.25)"])[0];
      const col = i % PER_ROW, row = Math.floor(i / PER_ROW);
      const x = PAD + col * (CARD_W + GAP_X);
      const y = PAD + TITLE_H + row * (CARD_H + GAP_Y);
      defs.push(`<filter id="ctf-sh-${i}" x="-60%" y="-60%" width="220%" height="220%"><feDropShadow dx="${dx}" dy="${dy}" stdDeviation="${Math.max(blur / 2, 0.5)}" flood-color="${esc(color)}"/></filter>`);
      parts.push(`<rect x="${x}" y="${y}" width="${CARD_W}" height="${CARD_H}" rx="12" fill="#FFFFFF" stroke="#F0F0F0" filter="url(#ctf-sh-${i})"/>`);
      let label = css.replace(/\s+/g, " ").trim();
      if (label.length > 34) label = label.slice(0, 33) + "\u2026";
      parts.push(`<text x="${x}" y="${y + CARD_H + 24}" font-family="${UI_FONT}" font-size="11" fill="${MUTED}">${esc(label)}</text>`);
    });
    const rows = Math.ceil(shadows.length / PER_ROW);
    const frameH = PAD * 2 + TITLE_H + rows * (CARD_H + GAP_Y) - GAP_Y + LABEL_H + 16;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${frameW}" height="${frameH}" viewBox="0 0 ${frameW} ${frameH}"><rect width="${frameW}" height="${frameH}" rx="16" fill="#FAFAFA"/><defs>${defs.join("")}</defs>${parts.join("")}</svg>`;
    return { svg, count: shadows.length };
  }
  function buildButtonsSvg(buttons) {
    buttons = (buttons || []).filter((b) => b && (b.bgColor || b.border));
    const PAD = 32, TITLE_H = 50, GAP = 26, META_W = 300;
    const parts = [title("Buttons")];
    let y = PAD + TITLE_H, maxBtnW = 0;
    const rows = [];
    for (const b of buttons) {
      const fs = num(b.fontSize, 14);
      const padParts = String(b.padding || "").match(/-?\d*\.?\d+(?=px)/g) || [];
      const pv = padParts.length ? num(padParts[0], 10) : 10;
      const ph = padParts.length > 1 ? num(padParts[1], 18) : padParts.length ? pv : 18;
      const text = String(b.text || "Button").slice(0, 28);
      const w = Math.max(90, Math.round(text.length * fs * 0.56 + ph * 2));
      const h = Math.max(34, Math.round(fs + pv * 2 + 2));
      const rx = Math.min(num(b.borderRadius, 6), h / 2);
      rows.push({ b, fs, text, w, h, rx });
      maxBtnW = Math.max(maxBtnW, w);
    }
    for (const { b, fs, text, w, h, rx } of rows) {
      const borderM = String(b.border || "").match(/(-?\d*\.?\d+)px[^#r]*(rgba?\([^)]*\)|#[0-9a-fA-F]{3,8})?/);
      const stroke = b.border && b.border !== "none" && borderM ? ` stroke="${esc(borderM[2] || "#D0D0D0")}" stroke-width="${num(borderM[1], 1)}"` : "";
      parts.push(`<rect x="${PAD}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${esc(b.bgColor || "transparent")}"${stroke}/>`);
      parts.push(`<text x="${PAD + w / 2}" y="${y + h / 2 + fs * 0.34}" text-anchor="middle" font-family="${UI_FONT}" font-size="${fs}" font-weight="${esc((b.fontWeight || 500) + "")}" fill="${esc(b.textColor || "#111111")}">${esc(text)}</text>`);
      const meta = [b.bgColor, b.textColor, b.borderRadius].filter(Boolean).join("  \xB7  ");
      parts.push(`<text x="${PAD + maxBtnW + 28}" y="${y + h / 2 + 4}" font-family="${UI_FONT}" font-size="11" fill="${MUTED}">${esc(meta)}</text>`);
      y += h + GAP;
    }
    return { svg: frame(PAD * 2 + maxBtnW + 28 + META_W, y - GAP + PAD, parts.join("")), count: rows.length };
  }
  function inlineIcon(svg, index) {
    const s = String(svg).replace(/<!--[\s\S]*?-->/g, "").replace(/<\?xml[\s\S]*?\?>/gi, "").replace(/<!DOCTYPE[\s\S]*?>/gi, "").trim();
    const m = s.match(/^<svg(?=\s|>)([^>]*?)>([\s\S]*)<\/svg\s*>$/i);
    if (!m) return null;
    let width, height;
    let attrs = m[1].replace(/\s(x|y|width|height)\s*=\s*(["'])(.*?)\2/gi, (_, key, quote, value) => {
      const length = /^\d*\.?\d+(px)?$/i.test(value) ? parseFloat(value) : 0;
      if (key.toLowerCase() === "width") width = length;
      if (key.toLowerCase() === "height") height = length;
      return "";
    });
    if (!/\sviewBox\s*=/i.test(attrs) && width && height) attrs += ' viewBox="0 0 ' + width + " " + height + '"';
    const prefix = "ctf-icon-" + index + "-";
    const ids = /* @__PURE__ */ new Set();
    let body = (attrs + ">" + m[2] + "</svg>").replace(/(\sid\s*=\s*)(["'])([^"']+)\2/g, (_, key, q, id) => {
      ids.add(id);
      return key + q + prefix + id + q;
    });
    body = body.replace(
      /url\(\s*(['"]?)#([^'"\s)]+)\1\s*\)/gi,
      (all, q, id) => ids.has(id) ? "url(#" + prefix + id + ")" : all
    );
    body = body.replace(
      /(\s(?:xlink:)?href\s*=\s*)(["'])#([^"']+)\2/gi,
      (all, key, q, id) => ids.has(id) ? key + q + "#" + prefix + id + q : all
    );
    return body;
  }
  function buildIconsSvg(items) {
    items = (items || []).map((item, i) => ({ name: item?.name, body: inlineIcon(item?.svg, i) })).filter((item) => item.body);
    const PAD = 32, CELL = 104, ICON = 56, LABEL_H = 24, GAP = 14, PER_ROW = 8, TITLE_H = 46;
    const cols = Math.max(1, Math.min(items.length, PER_ROW));
    const frameW = PAD * 2 + cols * CELL + (cols - 1) * GAP;
    const parts = [title(`Icons (${items.length})`)];
    let count = 0;
    items.forEach((it, i) => {
      const col = i % PER_ROW, row = Math.floor(i / PER_ROW);
      const x = PAD + col * (CELL + GAP);
      const y = PAD + TITLE_H + row * (CELL + LABEL_H + GAP);
      const inner = `<svg x="${x + (CELL - ICON) / 2}" y="${y + (CELL - ICON) / 2 - 6}" width="${ICON}" height="${ICON}"${it.body}`;
      parts.push(`<rect x="${x}" y="${y}" width="${CELL}" height="${CELL}" rx="12" fill="#F7F7F8"/>`);
      parts.push(inner);
      let label = String(it.name || "").trim();
      if (label.length > 14) label = label.slice(0, 13) + "\u2026";
      if (label) {
        parts.push(`<text x="${x + CELL / 2}" y="${y + CELL + 16}" text-anchor="middle" font-family="${UI_FONT}" font-size="11" fill="${MUTED}">${esc(label)}</text>`);
      }
      count += 1;
    });
    const rows = Math.ceil(items.length / PER_ROW);
    const frameH = PAD * 2 + TITLE_H + rows * (CELL + LABEL_H + GAP) - GAP;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${frameW}" height="${frameH}" viewBox="0 0 ${frameW} ${frameH}" xmlns:xlink="http://www.w3.org/1999/xlink" color="${INK}" style="color:${INK}"><rect width="${frameW}" height="${frameH}" rx="16" fill="#FFFFFF"/>${parts.join("")}</svg>`;
    return { svg, count };
  }
  function stripBoard(svg) {
    const m = svg.match(/^<svg[^>]*\bwidth="([\d.]+)"[^>]*\bheight="([\d.]+)"[^>]*>\s*<rect[^>]*\/>([\s\S]*)<\/svg>$/);
    if (!m) return { w: 0, h: 0, inner: "" };
    return { w: parseFloat(m[1]), h: parseFloat(m[2]), inner: m[3] };
  }
  function buildStyleguideSvg({ colors, gradients, typography, fonts, spacing, radius, shadows, buttons, icons } = {}) {
    const boards = [];
    let count = 0;
    const add = (r, label = null) => {
      if (!r.count) return;
      boards.push({ label, ...stripBoard(r.svg) });
      count += r.count;
    };
    if (colors && colors.length) add(buildColorsSvg(colors), "Color tokens");
    if (gradients?.length) add(buildGradientsSvg(gradients));
    if (typography && typography.length) add(buildTypographySvg(typography));
    if (fonts && fonts.length) add(buildFontsSvg(fonts));
    if (spacing && spacing.length) add(buildSpacingSvg(spacing));
    if (radius && radius.length) add(buildRadiusSvg(radius));
    if (shadows && shadows.length) add(buildShadowsSvg(shadows));
    if (buttons && buttons.length) add(buildButtonsSvg(buttons));
    if (icons && icons.length) add(buildIconsSvg(icons));
    if (!boards.length) return { svg: "", count: 0 };
    const PAD = 32, GAP = 40, LABEL_H = 32;
    let y = PAD, maxW = 0;
    const parts = [];
    for (const b of boards) {
      if (b.label) {
        parts.push(`<text x="${PAD}" y="${y + 20}" font-family="${UI_FONT}" font-size="22" font-weight="700" fill="#111111">${esc(b.label)}</text>`);
        y += LABEL_H;
      }
      parts.push(`<g transform="translate(${PAD}, ${y})">${b.inner}</g>`);
      y += b.h + GAP;
      maxW = Math.max(maxW, b.w + PAD * 2);
    }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${maxW}" height="${y - GAP + PAD}" viewBox="0 0 ${maxW} ${y - GAP + PAD}" xmlns:xlink="http://www.w3.org/1999/xlink" color="${INK}" style="color:${INK}"><rect width="${maxW}" height="${y - GAP + PAD}" fill="#F4F4F5"/>${parts.join("")}</svg>`;
    return { svg, count };
  }
  var copyColorsToClipboard = (input) => copySvgToClipboard(buildColorsSvg(input));
  var copyGradientsToClipboard = (input) => copySvgToClipboard(buildGradientsSvg(input));
  var copyTypographyToClipboard = (input) => copySvgToClipboard(buildTypographySvg(input));
  var copyFontsToClipboard = (input) => copySvgToClipboard(buildFontsSvg(input));
  var copySpacingToClipboard = (input) => copySvgToClipboard(buildSpacingSvg(input));
  var copyRadiusToClipboard = (input) => copySvgToClipboard(buildRadiusSvg(input));
  var copyShadowsToClipboard = (input) => copySvgToClipboard(buildShadowsSvg(input));
  var copyButtonsToClipboard = (input) => copySvgToClipboard(buildButtonsSvg(input));
  var copyIconsToClipboard = (input) => copySvgToClipboard(buildIconsSvg(input));
  var copyStyleguideToClipboard = (input) => copySvgToClipboard(buildStyleguideSvg(input));
  return __toCommonJS(index_exports);
})();
