/* Emmy release: import existing slides (PDF, PowerPoint, images) as
   full-slide images, so a deck made elsewhere can be presented with
   Emmy's timer, banners, ink and teacher notes. Everything is converted
   in this browser tab; files are never uploaded. PDF rendering lazily
   loads pdf.js from the same CDN the PDF-sections importer uses;
   PowerPoint unzipping reuses the bundled JSZip inside vendor/pptxgen.js,
   loaded only when a .pptx is imported. */
(() => {
'use strict';

const MAX_SLIDES = 200;
const MAX_DIM = 1600;
const PDFJS_VERSION = '4.10.38';
const EMU_PER_PT = 12700;
const escHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clampNum = (v, a, b) => Math.max(a, Math.min(b, v));
const sleep0 = () => new Promise(r => setTimeout(r, 0));

/* ---------------- file classification ---------------- */
function classifyFile(file) {
  const name = String(file?.name || '');
  const lower = name.toLowerCase();
  const type = String(file?.type || '');
  if (lower.endsWith('.pdf') || type === 'application/pdf') return 'pdf';
  if (lower.endsWith('.pptx') || type === 'application/vnd.openxmlformats-officedocument.presentationml.presentation') return 'pptx';
  if (/\.(png|jpe?g|webp|gif|bmp)$/.test(lower) || /^image\/(png|jpeg|webp|gif|bmp|x-ms-bmp)$/.test(type)) return 'image';
  if (lower.endsWith('.ppt')) return 'ppt-legacy';
  if (/\.(key|odp)$/.test(lower)) return 'other-deck';
  return 'unknown';
}
function baseName(name) {
  return String(name || 'Imported slides').replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim() || 'Imported slides';
}
function formatBytes(n) {
  if (!Number.isFinite(n)) return '';
  if (n < 1024) return n + ' B';
  if (n < 1024 * 1024) return Math.round(n / 1024) + ' KB';
  return (n / 1024 / 1024).toFixed(1) + ' MB';
}

/* ---------------- tiny XML parser (namespace-agnostic) ----------------
   Enough for OOXML: elements, attributes, text, CDATA, comments, PIs.
   No external entities are ever resolved. */
function decodeEntities(s) {
  return String(s).replace(/&(#x[0-9a-fA-F]+|#\d+|amp|lt|gt|quot|apos);/g, (m, e) => {
    if (e === 'amp') return '&';
    if (e === 'lt') return '<';
    if (e === 'gt') return '>';
    if (e === 'quot') return '"';
    if (e === 'apos') return "'";
    const code = e[1] === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
    try { return String.fromCodePoint(code); } catch { return ''; }
  });
}
function parseXml(str) {
  const s = String(str);
  let i = 0;
  const root = {tag: '#root', local: '#root', attrs: {}, children: [], text: ''};
  const stack = [root];
  const localOf = t => t.includes(':') ? t.slice(t.indexOf(':') + 1) : t;
  while (i < s.length) {
    const lt = s.indexOf('<', i);
    if (lt === -1) { stack.at(-1).text += decodeEntities(s.slice(i)); break; }
    if (lt > i) stack.at(-1).text += decodeEntities(s.slice(i, lt));
    if (s.startsWith('<!--', lt)) { const e = s.indexOf('-->', lt); i = e === -1 ? s.length : e + 3; continue; }
    if (s.startsWith('<![CDATA[', lt)) {
      const e = s.indexOf(']]>', lt);
      stack.at(-1).text += e === -1 ? s.slice(lt + 9) : s.slice(lt + 9, e);
      i = e === -1 ? s.length : e + 3; continue;
    }
    if (s.startsWith('<?', lt)) { const e = s.indexOf('?>', lt); i = e === -1 ? s.length : e + 2; continue; }
    if (s.startsWith('<!', lt)) { const e = s.indexOf('>', lt); i = e === -1 ? s.length : e + 1; continue; }
    // find tag end, respecting quoted attribute values
    let j = lt + 1, quote = null;
    while (j < s.length) {
      const c = s[j];
      if (quote) { if (c === quote) quote = null; }
      else if (c === '"' || c === "'") quote = c;
      else if (c === '>') break;
      j++;
    }
    if (j >= s.length) break;
    let inside = s.slice(lt + 1, j);
    i = j + 1;
    if (inside.startsWith('/')) { if (stack.length > 1) stack.pop(); continue; }
    const selfClose = inside.endsWith('/');
    if (selfClose) inside = inside.slice(0, -1);
    const nameMatch = inside.match(/^\s*([^\s/>]+)/);
    if (!nameMatch) continue;
    const tag = nameMatch[1];
    const attrs = {};
    const attrRe = /([^\s=/>]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
    let am;
    const rest = inside.slice(nameMatch[0].length);
    while ((am = attrRe.exec(rest))) attrs[am[1]] = decodeEntities(am[2] ?? am[3] ?? '');
    const node = {tag, local: localOf(tag), attrs, children: [], text: ''};
    stack.at(-1).children.push(node);
    if (!selfClose) stack.push(node);
  }
  return root.children[0] || root;
}
const kids = (node, local) => node ? node.children.filter(c => c.local === local) : [];
const kid = (node, local) => node ? node.children.find(c => c.local === local) || null : null;
function descendants(node, local, out = []) {
  if (!node) return out;
  for (const c of node.children) { if (c.local === local) out.push(c); descendants(c, local, out); }
  return out;
}
function attr(node, name) {
  if (!node) return undefined;
  if (node.attrs[name] !== undefined) return node.attrs[name];
  for (const k of Object.keys(node.attrs)) {
    const local = k.includes(':') ? k.slice(k.indexOf(':') + 1) : k;
    if (local === name) return node.attrs[k];
  }
  return undefined;
}
const numAttr = (node, name, fallback = 0) => {
  const v = Number(attr(node, name));
  return Number.isFinite(v) ? v : fallback;
};
function textOf(node) {
  if (!node) return '';
  let out = node.text || '';
  for (const c of node.children) out += textOf(c);
  return out;
}

/* ---------------- PPTX parsing ---------------- */
function resolveTarget(baseDir, target) {
  let t = String(target || '').replace(/\\/g, '/');
  if (/^[a-z]+:/i.test(t)) return null; // external
  if (t.startsWith('/')) t = t.slice(1);
  else t = (baseDir ? baseDir + '/' : '') + t;
  const parts = [];
  for (const p of t.split('/')) {
    if (!p || p === '.') continue;
    if (p === '..') parts.pop(); else parts.push(p);
  }
  return parts.join('/');
}
const dirOf = path => path.includes('/') ? path.slice(0, path.lastIndexOf('/')) : '';
async function readRels(zip, path) {
  const relPath = dirOf(path) + '/_rels/' + path.slice(path.lastIndexOf('/') + 1) + '.rels';
  const entry = zip.file(relPath);
  const map = new Map();
  if (!entry) return map;
  const root = parseXml(await entry.async('string'));
  for (const rel of descendants(root, 'Relationship')) {
    const id = attr(rel, 'Id'), target = attr(rel, 'Target'), mode = attr(rel, 'TargetMode');
    if (!id || !target || mode === 'External') continue;
    const resolved = resolveTarget(dirOf(path), target);
    if (resolved) map.set(id, {target: resolved, type: attr(rel, 'Type') || ''});
  }
  return map;
}
async function readXml(zip, path) {
  const entry = zip.file(path);
  if (!entry) return null;
  return parseXml(await entry.async('string'));
}

function parseTheme(root) {
  const theme = {colors: {}, majorFont: '', minorFont: ''};
  if (!root) return theme;
  const scheme = descendants(root, 'clrScheme')[0];
  if (scheme) for (const c of scheme.children) {
    const srgb = kid(c, 'srgbClr'), sys = kid(c, 'sysClr');
    const val = srgb ? attr(srgb, 'val') : sys ? (attr(sys, 'lastClr') || '') : '';
    if (val) theme.colors[c.local] = '#' + val;
  }
  const fonts = descendants(root, 'fontScheme')[0];
  if (fonts) {
    theme.majorFont = attr(kid(kid(fonts, 'majorFont'), 'latin'), 'typeface') || '';
    theme.minorFont = attr(kid(kid(fonts, 'minorFont'), 'latin'), 'typeface') || '';
  }
  return theme;
}
const SCHEME_ALIASES = {bg1: 'lt1', tx1: 'dk1', bg2: 'lt2', tx2: 'dk2'};
function shade(hex, factor) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  const ch = v => clampNum(Math.round(v * factor), 0, 255);
  const r = ch(n >> 16), g = ch((n >> 8) & 255), b = ch(n & 255);
  return '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('');
}
function tint(hex, amount) { // amount 0..1 towards white
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  const ch = v => clampNum(Math.round(v + (255 - v) * amount), 0, 255);
  return '#' + [ch(n >> 16), ch((n >> 8) & 255), ch(n & 255)].map(v => v.toString(16).padStart(2, '0')).join('');
}
function colorOf(node, theme) {
  if (!node) return null;
  const srgb = kid(node, 'srgbClr');
  const sys = kid(node, 'sysClr');
  const scheme = kid(node, 'schemeClr');
  let hex = null, holder = null;
  if (srgb) { hex = '#' + (attr(srgb, 'val') || '000000'); holder = srgb; }
  else if (sys) { hex = '#' + (attr(sys, 'lastClr') || '000000'); holder = sys; }
  else if (scheme) {
    const name = attr(scheme, 'val') || '';
    hex = theme.colors[name] || theme.colors[SCHEME_ALIASES[name]] || null;
    holder = scheme;
    if (!hex) return null;
  } else return null;
  if (holder) {
    const lumMod = kid(holder, 'lumMod'), lumOff = kid(holder, 'lumOff');
    const tintEl = kid(holder, 'tint'), shadeEl = kid(holder, 'shade');
    if (tintEl) hex = tint(hex, numAttr(tintEl, 'val', 0) / 100000);
    if (shadeEl) hex = shade(hex, numAttr(shadeEl, 'val', 100000) / 100000);
    if (lumMod) hex = shade(hex, numAttr(lumMod, 'val', 100000) / 100000);
    if (lumOff) hex = tint(hex, numAttr(lumOff, 'val', 0) / 100000);
    const alpha = kid(holder, 'alpha');
    if (alpha) {
      const a = clampNum(numAttr(alpha, 'val', 100000) / 100000, 0, 1);
      const n = parseInt(hex.slice(1), 16);
      return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
    }
  }
  return hex;
}
function fillOf(parent, theme, rels, basePath) {
  if (!parent) return null;
  if (kid(parent, 'noFill')) return {type: 'none'};
  const solid = kid(parent, 'solidFill');
  if (solid) { const c = colorOf(solid, theme); return c ? {type: 'solid', color: c} : null; }
  const grad = kid(parent, 'gradFill');
  if (grad) {
    const stops = descendants(grad, 'gs').map(gs => ({
      pos: numAttr(gs, 'pos', 0) / 100000, color: colorOf(gs, theme)
    })).filter(s => s.color).sort((a, b) => a.pos - b.pos);
    if (stops.length) return {type: 'gradient', stops};
  }
  const blip = kid(parent, 'blipFill');
  if (blip) {
    const embed = attr(descendants(blip, 'blip')[0], 'embed');
    const rel = embed && rels ? rels.get(embed) : null;
    if (rel) return {type: 'image', path: rel.target};
  }
  const patt = kid(parent, 'pattFill');
  if (patt) { const c = colorOf(kid(patt, 'fgClr'), theme); if (c) return {type: 'solid', color: c}; }
  return null;
}
function lineOf(parent, theme) {
  const ln = kid(parent, 'ln');
  if (!ln || kid(ln, 'noFill')) return null;
  const c = colorOf(kid(ln, 'solidFill'), theme);
  if (!c) return null;
  return {color: c, widthPt: Math.max(0.5, numAttr(ln, 'w', 12700) / EMU_PER_PT),
          dash: !!kid(ln, 'prstDash') && attr(kid(ln, 'prstDash'), 'val') !== 'solid'};
}
function transformOf(spPr, mapPoint) {
  const xfrm = kid(spPr, 'xfrm');
  if (!xfrm) return null;
  const off = kid(xfrm, 'off'), ext = kid(xfrm, 'ext');
  if (!off || !ext) return null;
  let x = numAttr(off, 'x') / EMU_PER_PT, y = numAttr(off, 'y') / EMU_PER_PT;
  let w = numAttr(ext, 'cx') / EMU_PER_PT, h = numAttr(ext, 'cy') / EMU_PER_PT;
  if (mapPoint) { const p = mapPoint(x, y, w, h); x = p.x; y = p.y; w = p.w; h = p.h; }
  return {x, y, w: Math.max(0, w), h: Math.max(0, h),
          rot: numAttr(xfrm, 'rot', 0) / 60000,
          flipH: attr(xfrm, 'flipH') === '1', flipV: attr(xfrm, 'flipV') === '1'};
}
function placeholderOf(node) {
  const ph = descendants(kid(node, 'nvPr') || node, 'ph')[0] ||
             descendants(node, 'ph').find(p => p.local === 'ph');
  if (!ph) return null;
  return {type: attr(ph, 'type') || 'body', idx: attr(ph, 'idx') || ''};
}
function runStyle(rPr, theme, fallback) {
  const st = {...fallback};
  if (!rPr) return st;
  const sz = attr(rPr, 'sz');
  if (sz) st.size = Number(sz) / 100;
  if (attr(rPr, 'b') !== undefined) st.bold = attr(rPr, 'b') === '1';
  if (attr(rPr, 'i') !== undefined) st.italic = attr(rPr, 'i') === '1';
  const latin = kid(rPr, 'latin');
  if (latin && attr(latin, 'typeface')) {
    let face = attr(latin, 'typeface');
    if (face === '+mj-lt') face = theme.majorFont;
    if (face === '+mn-lt') face = theme.minorFont;
    if (face) st.font = face;
  }
  const c = colorOf(kid(rPr, 'solidFill'), theme);
  if (c) st.color = c;
  if (attr(rPr, 'u') && attr(rPr, 'u') !== 'none') st.underline = true;
  const baseline = Number(attr(rPr, 'baseline') || 0);
  if (baseline) st.baseline = baseline / 100000;
  return st;
}
function levelStyle(lstStyle, level, theme, fallback) {
  if (!lstStyle) return fallback;
  const lvl = kid(lstStyle, 'lvl' + (level + 1) + 'pPr');
  if (!lvl) return fallback;
  return runStyle(kid(lvl, 'defRPr'), theme, fallback);
}
function parseTextBody(txBody, theme, defaults, slideNumber) {
  if (!txBody) return null;
  const bodyPr = kid(txBody, 'bodyPr');
  const lstStyle = kid(txBody, 'lstStyle');
  const norm = bodyPr ? kid(bodyPr, 'normAutofit') : null;
  const fontScale = norm ? numAttr(norm, 'fontScale', 100000) / 100000 : 1;
  const paragraphs = [];
  for (const p of kids(txBody, 'p')) {
    const pPr = kid(p, 'pPr');
    const level = pPr ? clampNum(numAttr(pPr, 'lvl', 0), 0, 8) : 0;
    let base = levelStyle(lstStyle, level, theme, defaults);
    if (defaults.lstStyle) base = levelStyle(defaults.lstStyle, level, theme, base);
    if (pPr) base = runStyle(kid(pPr, 'defRPr'), theme, base);
    const runs = [];
    for (const child of p.children) {
      if (child.local === 'r') {
        const t = kid(child, 't');
        const text = t ? textOf(t) : '';
        if (text) runs.push({text, style: runStyle(kid(child, 'rPr'), theme, base)});
      } else if (child.local === 'fld') {
        const t = kid(child, 't');
        let text = t ? textOf(t) : '';
        if (attr(child, 'type') === 'slidenum') text = String(slideNumber || '');
        if (text) runs.push({text, style: runStyle(kid(child, 'rPr'), theme, base)});
      } else if (child.local === 'br') {
        runs.push({text: '\n', style: base});
      }
    }
    const lnSpc = pPr ? kid(pPr, 'lnSpc') : null;
    const spcPct = lnSpc ? kid(lnSpc, 'spcPct') : null;
    const spcPts = lnSpc ? kid(lnSpc, 'spcPts') : null;
    const before = pPr ? kid(kid(pPr, 'spcBef'), 'spcPts') : null;
    const after = pPr ? kid(kid(pPr, 'spcAft'), 'spcPts') : null;
    let bullet = '';
    if (pPr && !kid(pPr, 'buNone')) {
      const buChar = kid(pPr, 'buChar');
      if (buChar) bullet = attr(buChar, 'char') || '•';
      else if (kid(pPr, 'buAutoNum')) bullet = '•';
    }
    paragraphs.push({
      runs, level, bullet,
      align: (pPr && attr(pPr, 'algn')) || defaults.align || 'l',
      lineSpacing: spcPct ? numAttr(spcPct, 'val', 100000) / 100000 : 1,
      lineSpacingPt: spcPts ? numAttr(spcPts, 'val', 0) / 100 : 0,
      spaceBefore: before ? numAttr(before, 'val', 0) / 100 : 0,
      spaceAfter: after ? numAttr(after, 'val', 0) / 100 : 0,
      indent: pPr ? numAttr(pPr, 'indent', 0) / EMU_PER_PT : 0,
      marginLeft: pPr ? numAttr(pPr, 'marL', 0) / EMU_PER_PT : 0
    });
  }
  const hasText = paragraphs.some(p => p.runs.some(r => r.text.trim()));
  if (!hasText) return null;
  return {
    paragraphs, fontScale,
    anchor: (bodyPr && attr(bodyPr, 'anchor')) || 't',
    insets: {
      l: bodyPr ? numAttr(bodyPr, 'lIns', 91440) / EMU_PER_PT : 7.2,
      r: bodyPr ? numAttr(bodyPr, 'rIns', 91440) / EMU_PER_PT : 7.2,
      t: bodyPr ? numAttr(bodyPr, 'tIns', 45720) / EMU_PER_PT : 3.6,
      b: bodyPr ? numAttr(bodyPr, 'bIns', 45720) / EMU_PER_PT : 3.6
    },
    wrap: !bodyPr || attr(bodyPr, 'wrap') !== 'none'
  };
}
function shapeGeometry(spPr) {
  const prst = descendants(spPr, 'prstGeom')[0];
  if (prst) return {kind: attr(prst, 'prst') || 'rect'};
  const cust = descendants(spPr, 'custGeom')[0];
  if (cust) {
    const path = descendants(cust, 'path')[0];
    if (path) {
      const cmds = [];
      for (const c of path.children) {
        const pts = kids(c, 'pt').map(pt => [numAttr(pt, 'x'), numAttr(pt, 'y')]);
        cmds.push({op: c.local, pts});
      }
      return {kind: 'custom', pathW: numAttr(path, 'w', 1), pathH: numAttr(path, 'h', 1), cmds};
    }
  }
  return {kind: 'rect'};
}

async function parsePptx(zip, onProgress) {
  const presPath = 'ppt/presentation.xml';
  const pres = await readXml(zip, presPath);
  if (!pres) throw new Error('That PowerPoint file could not be read. Export it as .pptx or PDF and try again.');
  const presRels = await readRels(zip, presPath);
  const sizeEl = descendants(pres, 'sldSz')[0];
  const slideW = sizeEl ? numAttr(sizeEl, 'cx', 12192000) / EMU_PER_PT : 960;
  const slideH = sizeEl ? numAttr(sizeEl, 'cy', 6858000) / EMU_PER_PT : 540;
  let theme = parseTheme(null);
  for (const rel of presRels.values()) {
    if (/theme/.test(rel.type)) { theme = parseTheme(await readXml(zip, rel.target)); break; }
  }
  if (!theme.colors.dk1) theme = parseTheme(await readXml(zip, 'ppt/theme/theme1.xml'));
  const slideIds = descendants(pres, 'sldId');
  const slidePaths = [];
  for (const sldId of slideIds) {
    const rid = attr(sldId, 'id');
    const rel = rid ? presRels.get(rid) : null;
    if (rel) slidePaths.push(rel.target);
  }
  if (!slidePaths.length) {
    Object.keys(zip.files).filter(p => /^ppt\/slides\/slide\d+\.xml$/.test(p))
      .sort((a, b) => Number(a.match(/\d+/)[0]) - Number(b.match(/\d+/)[0]))
      .forEach(p => slidePaths.push(p));
  }
  if (!slidePaths.length) throw new Error('No slides were found in that PowerPoint file.');

  const warnings = {unsupported: 0, hidden: 0};
  const slides = [];
  const masterCache = new Map();

  async function layoutAndMaster(slideRels) {
    let layoutPath = null, layout = null, layoutRels = new Map();
    for (const rel of slideRels.values()) if (/slideLayout/.test(rel.type)) layoutPath = rel.target;
    if (layoutPath) { layout = await readXml(zip, layoutPath); layoutRels = await readRels(zip, layoutPath); }
    let masterPath = null, master = null, masterRels = new Map();
    for (const rel of layoutRels.values()) if (/slideMaster/.test(rel.type)) masterPath = rel.target;
    if (masterPath) {
      if (!masterCache.has(masterPath)) {
        masterCache.set(masterPath, {root: await readXml(zip, masterPath), rels: await readRels(zip, masterPath)});
      }
      master = masterCache.get(masterPath).root;
      masterRels = masterCache.get(masterPath).rels;
    }
    return {layout, layoutRels, layoutPath, master, masterRels, masterPath};
  }
  function placeholderDefaults(ph, layout, master) {
    const defaults = {size: 24, bold: false, italic: false,
                      font: theme.minorFont || 'Calibri',
                      color: theme.colors.dk1 || '#1a1a1a', align: 'l'};
    if (!ph) return defaults;
    if (ph.type === 'title' || ph.type === 'ctrTitle') {
      defaults.size = 44; defaults.font = theme.majorFont || defaults.font;
    } else if (ph.type === 'subTitle') defaults.size = 32;
    else if (ph.type === 'body') defaults.size = 28;
    // inherit lstStyle from matching layout/master placeholder
    for (const root of [layout, master]) {
      if (!root) continue;
      const tree = descendants(root, 'spTree')[0];
      if (!tree) continue;
      for (const sp of kids(tree, 'sp')) {
        const lph = placeholderOf(sp);
        if (!lph) continue;
        const match = (ph.idx && lph.idx === ph.idx) || lph.type === ph.type ||
                      (ph.type === 'ctrTitle' && lph.type === 'title');
        if (!match) continue;
        const txBody = kid(sp, 'txBody');
        const lst = txBody ? kid(txBody, 'lstStyle') : null;
        if (lst && lst.children.length) { defaults.lstStyle = lst; return defaults; }
      }
    }
    // master text styles
    if (master) {
      const txStyles = descendants(master, 'txStyles')[0];
      const which = (ph.type === 'title' || ph.type === 'ctrTitle') ? 'titleStyle'
                  : ph.type === 'body' ? 'bodyStyle' : 'otherStyle';
      const styleEl = txStyles ? kid(txStyles, which) : null;
      if (styleEl) defaults.lstStyle = styleEl;
    }
    return defaults;
  }
  function backgroundOf(root, rels, path) {
    if (!root) return null;
    const bg = descendants(root, 'bg')[0];
    if (!bg) return null;
    const bgPr = kid(bg, 'bgPr');
    if (bgPr) return fillOf(bgPr, theme, rels, path);
    const bgRef = kid(bg, 'bgRef');
    if (bgRef) { const c = colorOf(bgRef, theme); if (c) return {type: 'solid', color: c}; }
    return null;
  }

  function collectShapes(tree, ctx, elements, mapPoint) {
    if (!tree) return;
    for (const node of tree.children) {
      if (node.local === 'grpSp') {
        const grpPr = kid(node, 'grpSpPr');
        const xfrm = grpPr ? kid(grpPr, 'xfrm') : null;
        let childMap = mapPoint;
        if (xfrm) {
          const off = kid(xfrm, 'off'), ext = kid(xfrm, 'ext');
          const chOff = kid(xfrm, 'chOff'), chExt = kid(xfrm, 'chExt');
          if (off && ext && chOff && chExt) {
            let gx = numAttr(off, 'x') / EMU_PER_PT, gy = numAttr(off, 'y') / EMU_PER_PT;
            let gw = numAttr(ext, 'cx') / EMU_PER_PT, gh = numAttr(ext, 'cy') / EMU_PER_PT;
            if (mapPoint) { const p = mapPoint(gx, gy, gw, gh); gx = p.x; gy = p.y; gw = p.w; gh = p.h; }
            const cx0 = numAttr(chOff, 'x') / EMU_PER_PT, cy0 = numAttr(chOff, 'y') / EMU_PER_PT;
            const cw = numAttr(chExt, 'cx') / EMU_PER_PT || 1, ch = numAttr(chExt, 'cy') / EMU_PER_PT || 1;
            childMap = (x, y, w, h) => ({x: gx + (x - cx0) / cw * gw, y: gy + (y - cy0) / ch * gh,
                                         w: w / cw * gw, h: h / ch * gh});
          }
        }
        collectShapes(node, ctx, elements, childMap);
      } else if (node.local === 'sp' || node.local === 'cxnSp') {
        const ph = placeholderOf(node);
        if (ctx.underlay && ph) continue; // layout/master placeholders handled by slide shapes
        if (ph && ['dt', 'ftr', 'sldNum'].includes(ph.type) && ctx.underlay) continue;
        const spPr = kid(node, 'spPr');
        let box = spPr ? transformOf(spPr, mapPoint) : null;
        if (!box && ph) box = placeholderBox(ph, ctx);
        if (!box) continue;
        let fill = spPr ? fillOf(spPr, theme, ctx.rels, ctx.path) : null;
        let line = spPr ? lineOf(spPr, theme) : null;
        const styleEl = kid(node, 'style');
        if (styleEl && (!fill || fill.type === 'none')) {
          const fillRef = kid(styleEl, 'fillRef');
          const c = fillRef && numAttr(fillRef, 'idx', 0) > 0 ? colorOf(fillRef, theme) : null;
          if (c) fill = {type: 'solid', color: c};
        }
        if (styleEl && !line) {
          const lnRef = kid(styleEl, 'lnRef');
          const c = lnRef && numAttr(lnRef, 'idx', 0) > 0 ? colorOf(lnRef, theme) : null;
          if (c) line = {color: c, widthPt: 1, dash: false};
        }
        const geom = spPr ? shapeGeometry(spPr) : {kind: 'rect'};
        const defaults = placeholderDefaults(ph, ctx.layout, ctx.master);
        if (styleEl) {
          const fontRef = kid(styleEl, 'fontRef');
          const fc = fontRef ? colorOf(fontRef, theme) : null;
          if (fc) defaults.color = fc;
          if (fontRef && attr(fontRef, 'idx') === 'major') defaults.font = theme.majorFont || defaults.font;
          if (fontRef && attr(fontRef, 'idx') === 'minor') defaults.font = theme.minorFont || defaults.font;
        }
        const text = parseTextBody(kid(node, 'txBody'), theme, defaults, ctx.slideNumber);
        if ((fill && fill.type !== 'none') || line || text) {
          elements.push({kind: 'shape', box, geom, fill, line, text});
        }
      } else if (node.local === 'pic') {
        const spPr = kid(node, 'spPr');
        const box = spPr ? transformOf(spPr, mapPoint) : null;
        if (!box) continue;
        const blip = descendants(node, 'blip')[0];
        const embed = blip ? attr(blip, 'embed') : null;
        const rel = embed ? ctx.rels.get(embed) : null;
        if (!rel) { warnings.unsupported++; continue; }
        const srcRect = descendants(node, 'srcRect')[0];
        const crop = srcRect ? {
          l: numAttr(srcRect, 'l', 0) / 100000, t: numAttr(srcRect, 't', 0) / 100000,
          r: numAttr(srcRect, 'r', 0) / 100000, b: numAttr(srcRect, 'b', 0) / 100000
        } : null;
        elements.push({kind: 'image', box, path: rel.target, crop});
      } else if (node.local === 'graphicFrame') {
        const xfrm = kid(node, 'xfrm');
        let box = null;
        if (xfrm) {
          const off = kid(xfrm, 'off'), ext = kid(xfrm, 'ext');
          if (off && ext) {
            box = {x: numAttr(off, 'x') / EMU_PER_PT, y: numAttr(off, 'y') / EMU_PER_PT,
                   w: numAttr(ext, 'cx') / EMU_PER_PT, h: numAttr(ext, 'cy') / EMU_PER_PT, rot: 0};
            if (mapPoint) { const p = mapPoint(box.x, box.y, box.w, box.h); Object.assign(box, p); }
          }
        }
        if (!box) continue;
        const tbl = descendants(node, 'tbl')[0];
        if (tbl) elements.push(parseTable(tbl, box, ctx));
        else {
          const texts = descendants(node, 't').map(t => textOf(t)).filter(Boolean);
          if (texts.length) {
            const defaults = placeholderDefaults(null, ctx.layout, ctx.master);
            elements.push({kind: 'shape', box, geom: {kind: 'rect'}, fill: null, line: null,
              text: {paragraphs: texts.map(t => ({runs: [{text: t, style: {...defaults, size: 18}}],
                level: 0, bullet: '', align: 'l', lineSpacing: 1, lineSpacingPt: 0,
                spaceBefore: 0, spaceAfter: 4, indent: 0, marginLeft: 0})),
                fontScale: 1, anchor: 't', insets: {l: 7, r: 7, t: 4, b: 4}, wrap: true}});
          } else warnings.unsupported++;
        }
      }
    }
  }
  function placeholderBox(ph, ctx) {
    for (const root of [ctx.layout, ctx.master]) {
      if (!root) continue;
      const tree = descendants(root, 'spTree')[0];
      if (!tree) continue;
      for (const sp of kids(tree, 'sp')) {
        const lph = placeholderOf(sp);
        if (!lph) continue;
        if ((ph.idx && lph.idx === ph.idx) || lph.type === ph.type ||
            (ph.type === 'ctrTitle' && lph.type === 'title')) {
          const spPr = kid(sp, 'spPr');
          const box = spPr ? transformOf(spPr, null) : null;
          if (box) return box;
        }
      }
    }
    return {x: slideW * 0.06, y: slideH * 0.08, w: slideW * 0.88, h: slideH * 0.8, rot: 0};
  }
  function parseTable(tbl, box, ctx) {
    const grid = kid(tbl, 'tblGrid');
    const colWidths = grid ? kids(grid, 'gridCol').map(c => numAttr(c, 'w', 0) / EMU_PER_PT) : [];
    const rows = [];
    for (const tr of kids(tbl, 'tr')) {
      const cells = [];
      for (const tc of kids(tr, 'tc')) {
        const tcPr = kid(tc, 'tcPr');
        const defaults = placeholderDefaults(null, ctx.layout, ctx.master);
        defaults.size = 18;
        cells.push({
          text: parseTextBody(kid(tc, 'txBody'), theme, defaults, ctx.slideNumber),
          fill: tcPr ? fillOf(tcPr, theme, ctx.rels, ctx.path) : null,
          gridSpan: Math.max(1, numAttr(tc, 'gridSpan', 1)),
          rowSpan: Math.max(1, numAttr(tc, 'rowSpan', 1)),
          covered: attr(tc, 'hMerge') === '1' || attr(tc, 'vMerge') === '1'
        });
      }
      rows.push({height: numAttr(tr, 'h', 0) / EMU_PER_PT, cells});
    }
    return {kind: 'table', box, colWidths, rows};
  }

  for (let idx = 0; idx < slidePaths.length; idx++) {
    const path = slidePaths[idx];
    const root = await readXml(zip, path);
    if (!root) { warnings.unsupported++; continue; }
    if (attr(root, 'show') === '0') { warnings.hidden++; continue; }
    const rels = await readRels(zip, path);
    const {layout, layoutRels, layoutPath, master, masterRels, masterPath} = await layoutAndMaster(rels);
    const background = backgroundOf(root, rels, path) ||
                       backgroundOf(layout, layoutRels, layoutPath) ||
                       backgroundOf(master, masterRels, masterPath) ||
                       {type: 'solid', color: theme.colors.lt1 || '#ffffff'};
    const elements = [];
    const baseCtx = {layout, master, slideNumber: idx + 1};
    if (master) collectShapes(descendants(master, 'spTree')[0],
      {...baseCtx, rels: masterRels, path: masterPath, underlay: true}, elements, null);
    if (layout) collectShapes(descendants(layout, 'spTree')[0],
      {...baseCtx, rels: layoutRels, path: layoutPath, underlay: true}, elements, null);
    collectShapes(descendants(root, 'spTree')[0],
      {...baseCtx, rels, path, underlay: false}, elements, null);
    // speaker notes
    let notes = '';
    for (const rel of rels.values()) {
      if (!/notesSlide/.test(rel.type)) continue;
      const notesRoot = await readXml(zip, rel.target);
      if (!notesRoot) continue;
      const tree = descendants(notesRoot, 'spTree')[0];
      const parts = [];
      if (tree) for (const sp of kids(tree, 'sp')) {
        const ph = placeholderOf(sp);
        if (ph && ph.type !== 'body') continue;
        const txBody = kid(sp, 'txBody');
        if (!txBody) continue;
        for (const p of kids(txBody, 'p')) {
          const line = descendants(p, 't').map(t => textOf(t)).join('');
          if (line.trim()) parts.push(line);
        }
      }
      notes = parts.join('\n').trim();
    }
    slides.push({widthPt: slideW, heightPt: slideH, background, elements, notes,
                 number: idx + 1});
    if (onProgress) onProgress(idx + 1, slidePaths.length);
  }
  if (!slides.length) throw new Error('No visible slides were found in that PowerPoint file.');
  return {slides, warnings, theme};
}

/* ---------------- PPTX drawing to canvas ---------------- */
function applyBoxTransform(ctx, box, scale) {
  ctx.translate((box.x + box.w / 2) * scale, (box.y + box.h / 2) * scale);
  if (box.rot) ctx.rotate(box.rot * Math.PI / 180);
  ctx.scale(box.flipH ? -1 : 1, box.flipV ? -1 : 1);
  ctx.translate(-box.w / 2 * scale, -box.h / 2 * scale);
}
function shapePath(ctx, geom, w, h) {
  const kind = geom?.kind || 'rect';
  ctx.beginPath();
  if (kind === 'ellipse' || kind === 'oval') {
    ctx.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
  } else if (kind === 'roundRect' || kind === 'roundSameRect' || kind === 'round2SameRect') {
    const r = Math.min(w, h) * 0.12;
    if (ctx.roundRect) ctx.roundRect(0, 0, w, h, r);
    else ctx.rect(0, 0, w, h);
  } else if (kind === 'triangle') {
    ctx.moveTo(w / 2, 0); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath();
  } else if (kind === 'rtTriangle') {
    ctx.moveTo(0, 0); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath();
  } else if (kind === 'diamond') {
    ctx.moveTo(w / 2, 0); ctx.lineTo(w, h / 2); ctx.lineTo(w / 2, h); ctx.lineTo(0, h / 2); ctx.closePath();
  } else if (kind === 'parallelogram') {
    const o = w * 0.2;
    ctx.moveTo(o, 0); ctx.lineTo(w, 0); ctx.lineTo(w - o, h); ctx.lineTo(0, h); ctx.closePath();
  } else if (kind === 'trapezoid') {
    const o = w * 0.2;
    ctx.moveTo(o, 0); ctx.lineTo(w - o, 0); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath();
  } else if (kind === 'pentagon' || kind === 'homePlate') {
    ctx.moveTo(0, 0); ctx.lineTo(w * 0.75, 0); ctx.lineTo(w, h / 2); ctx.lineTo(w * 0.75, h); ctx.lineTo(0, h); ctx.closePath();
  } else if (kind === 'chevron') {
    const o = Math.min(w * 0.25, h / 2);
    ctx.moveTo(0, 0); ctx.lineTo(w - o, 0); ctx.lineTo(w, h / 2); ctx.lineTo(w - o, h); ctx.lineTo(0, h); ctx.lineTo(o, h / 2); ctx.closePath();
  } else if (kind === 'rightArrow') {
    const hh = h * 0.3, head = Math.min(w * 0.35, h);
    ctx.moveTo(0, hh); ctx.lineTo(w - head, hh); ctx.lineTo(w - head, 0); ctx.lineTo(w, h / 2);
    ctx.lineTo(w - head, h); ctx.lineTo(w - head, h - hh); ctx.lineTo(0, h - hh); ctx.closePath();
  } else if (kind === 'leftArrow') {
    const hh = h * 0.3, head = Math.min(w * 0.35, h);
    ctx.moveTo(w, hh); ctx.lineTo(head, hh); ctx.lineTo(head, 0); ctx.lineTo(0, h / 2);
    ctx.lineTo(head, h); ctx.lineTo(head, h - hh); ctx.lineTo(w, h - hh); ctx.closePath();
  } else if (kind === 'custom' && geom.cmds) {
    const sx = w / (geom.pathW || 1), sy = h / (geom.pathH || 1);
    for (const cmd of geom.cmds) {
      const pts = cmd.pts.map(([x, y]) => [x * sx, y * sy]);
      if (cmd.op === 'moveTo' && pts[0]) ctx.moveTo(pts[0][0], pts[0][1]);
      else if (cmd.op === 'lnTo' && pts[0]) ctx.lineTo(pts[0][0], pts[0][1]);
      else if (cmd.op === 'cubicBezTo' && pts.length >= 3) ctx.bezierCurveTo(...pts[0], ...pts[1], ...pts[2]);
      else if (cmd.op === 'quadBezTo' && pts.length >= 2) ctx.quadraticCurveTo(...pts[0], ...pts[1]);
      else if (cmd.op === 'close') ctx.closePath();
    }
  } else {
    ctx.rect(0, 0, w, h);
  }
}
function paintFill(ctx, fill, w, h, images) {
  if (!fill || fill.type === 'none') return false;
  if (fill.type === 'solid') { ctx.fillStyle = fill.color; ctx.fill(); return true; }
  if (fill.type === 'gradient') {
    const g = ctx.createLinearGradient(0, 0, w, h);
    for (const s of fill.stops) g.addColorStop(clampNum(s.pos, 0, 1), s.color);
    ctx.fillStyle = g; ctx.fill(); return true;
  }
  if (fill.type === 'image' && images?.get(fill.path)) {
    ctx.save(); ctx.clip();
    ctx.drawImage(images.get(fill.path), 0, 0, w, h);
    ctx.restore(); return true;
  }
  return false;
}
function fontString(style, scale, fontScale) {
  const size = Math.max(6, (style.size || 24) * scale * (fontScale || 1));
  const family = String(style.font || 'Calibri').replace(/["\\]/g, '');
  return `${style.italic ? 'italic ' : ''}${style.bold ? '700 ' : '400 '}${size}px "${family}", Calibri, Arial, sans-serif`;
}
function drawText(ctx, text, box, scale) {
  if (!text) return;
  const w = box.w * scale, h = box.h * scale;
  const insets = text.insets || {l: 7, r: 7, t: 4, b: 4};
  const x0 = insets.l * scale, x1 = w - insets.r * scale;
  const availW = Math.max(10, x1 - x0);
  // lay out lines first so vertical anchoring works
  const lines = [];
  for (const para of text.paragraphs) {
    const indentPx = (para.marginLeft + para.level * 18) * scale;
    const bulletText = para.bullet ? para.bullet + ' ' : '';
    const tokens = [];
    para.runs.forEach((run, ri) => {
      const parts = run.text.split('\n');
      parts.forEach((part, pi) => {
        if (pi > 0) tokens.push({br: true, style: run.style});
        for (const word of part.split(/(\s+)/)) {
          if (word) tokens.push({text: word, style: run.style, space: /^\s+$/.test(word)});
        }
      });
    });
    if (bulletText && tokens.length) {
      tokens.unshift({text: bulletText, style: para.runs[0]?.style || {size: 24}});
    }
    let line = [], lineW = 0;
    const lineAvail = Math.max(10, availW - indentPx);
    const flush = () => { lines.push({tokens: line, width: lineW, para, indentPx}); line = []; lineW = 0; };
    for (const tok of tokens) {
      if (tok.br) { flush(); continue; }
      ctx.font = fontString(tok.style, scale, text.fontScale);
      tok.width = ctx.measureText(tok.text).width;
      if (text.wrap && line.length && lineW + tok.width > lineAvail && !tok.space) flush();
      if (tok.space && !line.length) continue;
      line.push(tok); lineW += tok.width;
    }
    flush();
    const last = lines.at(-1);
    if (last) last.spaceAfter = para.spaceAfter * scale;
    const firstOfPara = lines[lines.length - 1];
    if (firstOfPara) firstOfPara.spaceBefore = para.spaceBefore * scale;
  }
  const lineHeightOf = line => {
    const maxSize = Math.max(10, ...line.tokens.map(t => (t.style.size || 24) * scale * (text.fontScale || 1)), 12);
    if (line.para.lineSpacingPt) return line.para.lineSpacingPt * scale;
    return maxSize * 1.22 * (line.para.lineSpacing || 1);
  };
  const totalH = lines.reduce((n, l) => n + lineHeightOf(l) + (l.spaceAfter || 0), 0);
  let y = insets.t * scale;
  if (text.anchor === 'ctr') y = Math.max(insets.t * scale, (h - totalH) / 2);
  else if (text.anchor === 'b') y = Math.max(insets.t * scale, h - insets.b * scale - totalH);
  ctx.textBaseline = 'alphabetic';
  for (const line of lines) {
    y += line.spaceBefore || 0;
    const lh = lineHeightOf(line);
    const baseline = y + lh * 0.82;
    let x = x0 + line.indentPx;
    const align = line.para.align;
    if (align === 'ctr') x = x0 + Math.max(0, (availW - line.width) / 2);
    else if (align === 'r') x = x1 - line.width;
    for (const tok of line.tokens) {
      ctx.font = fontString(tok.style, scale, text.fontScale);
      ctx.fillStyle = tok.style.color || '#1a1a1a';
      const dy = tok.style.baseline ? -tok.style.baseline * (tok.style.size || 24) * scale : 0;
      ctx.fillText(tok.text, x, baseline + dy);
      if (tok.style.underline) {
        ctx.fillRect(x, baseline + 2, tok.width, Math.max(1, scale));
      }
      x += tok.width;
    }
    y += lh + (line.spaceAfter || 0);
  }
}
function drawTable(ctx, el, scale, images) {
  const {box, colWidths, rows} = el;
  const totalCol = colWidths.reduce((a, b) => a + b, 0) || box.w;
  const colScale = box.w / totalCol;
  const totalRow = rows.reduce((a, r) => a + (r.height || 30), 0) || box.h;
  const rowScale = box.h / totalRow;
  let y = 0;
  rows.forEach((row, ri) => {
    const rh = (row.height || 30) * rowScale;
    let col = 0;
    for (const cell of row.cells) {
      const cw = colWidths.slice(col, col + cell.gridSpan).reduce((a, b) => a + b, 0) * colScale ||
                 box.w / Math.max(1, row.cells.length);
      let cellH = rh;
      for (let k = 1; k < cell.rowSpan && rows[ri + k]; k++) cellH += (rows[ri + k].height || 30) * rowScale;
      if (!cell.covered) {
        const cx = colWidths.slice(0, col).reduce((a, b) => a + b, 0) * colScale;
        ctx.save();
        ctx.translate(cx * scale, y * scale);
        if (cell.fill && cell.fill.type !== 'none') {
          ctx.beginPath(); ctx.rect(0, 0, cw * scale, cellH * scale);
          paintFill(ctx, cell.fill, cw * scale, cellH * scale, images);
        }
        ctx.strokeStyle = 'rgba(0,0,0,.25)';
        ctx.lineWidth = Math.max(1, scale * 0.75);
        ctx.strokeRect(0, 0, cw * scale, cellH * scale);
        drawText(ctx, cell.text, {w: cw, h: cellH}, scale);
        ctx.restore();
      }
      col += cell.gridSpan;
    }
    y += rh;
  });
}
async function drawPptxSlide(canvas, slideModel, loadImageForPath) {
  const scale = canvas.width / slideModel.widthPt;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  // preload images
  const images = new Map();
  const paths = new Set();
  if (slideModel.background?.type === 'image') paths.add(slideModel.background.path);
  for (const el of slideModel.elements) {
    if (el.kind === 'image') paths.add(el.path);
    if (el.fill?.type === 'image') paths.add(el.fill.path);
  }
  let failedImages = 0;
  for (const p of paths) {
    try { const img = await loadImageForPath(p); if (img) images.set(p, img); else failedImages++; }
    catch { failedImages++; }
  }
  // background
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, canvas.width, canvas.height);
  if (!paintFill(ctx, slideModel.background, canvas.width, canvas.height, images)) {
    ctx.fillStyle = '#ffffff'; ctx.fill();
  }
  ctx.restore();
  for (const el of slideModel.elements) {
    ctx.save();
    applyBoxTransform(ctx, el.box, scale);
    const w = el.box.w * scale, h = el.box.h * scale;
    if (el.kind === 'image') {
      const img = images.get(el.path);
      if (img) {
        const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
        if (el.crop && iw && ih) {
          const sx = el.crop.l * iw, sy = el.crop.t * ih;
          const sw = Math.max(1, iw * (1 - el.crop.l - el.crop.r));
          const sh = Math.max(1, ih * (1 - el.crop.t - el.crop.b));
          ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
        } else ctx.drawImage(img, 0, 0, w, h);
      }
    } else if (el.kind === 'table') {
      drawTable(ctx, el, scale, images);
    } else {
      if (el.fill && el.fill.type !== 'none') {
        shapePath(ctx, el.geom, w, h);
        paintFill(ctx, el.fill, w, h, images);
      }
      if (el.line) {
        shapePath(ctx, el.geom, w, h);
        ctx.strokeStyle = el.line.color;
        ctx.lineWidth = Math.max(1, el.line.widthPt * scale);
        ctx.setLineDash(el.line.dash ? [6 * scale, 4 * scale] : []);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      if (el.text) drawText(ctx, el.text, el.box, scale);
    }
    ctx.restore();
  }
  return {failedImages};
}

/* ---------------- canvas / image helpers (browser) ---------------- */
function canvasToJpeg(canvas, maxChars = 420000) {
  for (const q of [0.88, 0.8, 0.72, 0.62]) {
    const url = canvas.toDataURL('image/jpeg', q);
    if (url.length <= maxChars || q === 0.62) return url;
  }
}
function scaledCanvas(w, h) {
  const f = Math.min(1, MAX_DIM / Math.max(w, h));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(2, Math.round(w * f));
  canvas.height = Math.max(2, Math.round(h * f));
  return canvas;
}
async function decodeImageBlob(blob) {
  if (window.createImageBitmap) {
    try { return await createImageBitmap(blob); } catch { /* fall through */ }
  }
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    await new Promise((resolve, reject) => {
      img.onload = resolve; img.onerror = () => reject(new Error('image decode failed'));
      img.src = url;
    });
    return img;
  } finally { setTimeout(() => URL.revokeObjectURL(url), 4000); }
}
async function imageFileToItem(file) {
  if (file.size > 30 * 1024 * 1024) throw new Error(`“${file.name}” is over 30 MB. Try a smaller image.`);
  let bitmap;
  try { bitmap = await decodeImageBlob(file); }
  catch { throw new Error(`“${file.name}” could not be read as an image.`); }
  const iw = bitmap.naturalWidth || bitmap.width, ih = bitmap.naturalHeight || bitmap.height;
  if (!iw || !ih) throw new Error(`“${file.name}” could not be read as an image.`);
  const canvas = scaledCanvas(iw, ih);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  if (bitmap.close) bitmap.close();
  return {src: canvasToJpeg(canvas), notes: '', label: baseName(file.name), source: file.name};
}

/* ---------------- PDF (lazy pdf.js from CDN, as pdf-sections) ---------------- */
let pdfjsPromise = null;
function loadPdfJs() {
  if (!pdfjsPromise) {
    pdfjsPromise = import(`https://cdn.jsdelivr.net/npm/pdfjs-dist@${PDFJS_VERSION}/build/pdf.min.mjs`)
      .then(pdfjs => {
        pdfjs.GlobalWorkerOptions.workerSrc =
          `https://cdn.jsdelivr.net/npm/pdfjs-dist@${PDFJS_VERSION}/build/pdf.worker.min.mjs`;
        return pdfjs;
      })
      .catch(err => {
        pdfjsPromise = null;
        throw new Error('Emmy could not load its PDF reader. Check that your browser can access cdn.jsdelivr.net, or ask your IT team to allow it. PowerPoint and image import do not need it.');
      });
  }
  return pdfjsPromise;
}
async function pdfFileToItems(file, progress, isCancelled) {
  if (file.size > 80 * 1024 * 1024) throw new Error(`“${file.name}” is over 80 MB. Try a smaller PDF or split it.`);
  const pdfjs = await loadPdfJs();
  let doc;
  try {
    doc = await pdfjs.getDocument({data: new Uint8Array(await file.arrayBuffer())}).promise;
  } catch (e) {
    if (/password/i.test(e?.message || '')) throw new Error(`“${file.name}” is password-protected. Remove the password and try again.`);
    throw new Error(`“${file.name}” could not be read as a PDF.`);
  }
  const items = [];
  for (let n = 1; n <= doc.numPages; n++) {
    if (isCancelled()) throw new Error('Import cancelled.');
    const page = await doc.getPage(n);
    const base = page.getViewport({scale: 1});
    const scale = MAX_DIM / Math.max(base.width, base.height);
    const viewport = page.getViewport({scale});
    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil(viewport.width);
    canvas.height = Math.ceil(viewport.height);
    await page.render({canvasContext: canvas.getContext('2d', {alpha: false}),
                       viewport, background: '#ffffff'}).promise;
    items.push({src: canvasToJpeg(canvas), notes: '',
                label: `${baseName(file.name)} · page ${n}`, source: file.name});
    progress(`PDF page ${n} of ${doc.numPages}`, n, doc.numPages);
    await sleep0();
  }
  try { await doc.destroy(); } catch { /* ignore */ }
  return items;
}

/* ---------------- PPTX file handling (browser) ---------------- */
let jszipPromise = null;
function loadJSZip() {
  if (window.JSZip) return Promise.resolve(window.JSZip);
  if (!jszipPromise) {
    jszipPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = './vendor/pptxgen.js?v=417';
      s.onload = () => window.JSZip ? resolve(window.JSZip)
                                     : reject(new Error('Could not load the PowerPoint reader.'));
      s.onerror = () => { jszipPromise = null; reject(new Error('Could not load the PowerPoint reader.')); };
      document.head.append(s);
    });
  }
  return jszipPromise;
}
const MEDIA_TYPES = {png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg',
                     gif: 'image/gif', bmp: 'image/bmp', webp: 'image/webp', svg: 'image/svg+xml'};
async function pptxFileToItems(file, progress, isCancelled) {
  if (file.size > 100 * 1024 * 1024) throw new Error(`“${file.name}” is over 100 MB. Try a smaller deck, or export it as PDF.`);
  const JSZip = await loadJSZip();
  let zip;
  try { zip = await JSZip.loadAsync(await file.arrayBuffer()); }
  catch { throw new Error(`“${file.name}” could not be read as a PowerPoint file. If it came from Google Slides, download it as .pptx or PDF first.`); }
  const entries = Object.values(zip.files);
  if (entries.length > 5000) throw new Error(`“${file.name}” has too many parts to import safely.`);
  let uncompressed = 0;
  for (const e of entries) uncompressed += e._data?.uncompressedSize || 0;
  if (uncompressed > 300 * 1024 * 1024) throw new Error(`“${file.name}” is too large inside to import safely. Export it as PDF instead.`);
  const {slides, warnings} = await parsePptx(zip, (done, total) =>
    progress(`Reading PowerPoint slide ${done} of ${total}`, done, total));
  const imageCache = new Map();
  const loadImageForPath = async path => {
    if (imageCache.has(path)) return imageCache.get(path);
    const ext = (path.split('.').pop() || '').toLowerCase();
    const entry = zip.file(path);
    let img = null;
    if (entry && MEDIA_TYPES[ext]) {
      const buf = await entry.async('arraybuffer');
      img = await decodeImageBlob(new Blob([buf], {type: MEDIA_TYPES[ext]}));
    }
    imageCache.set(path, img);
    return img;
  };
  const items = [];
  let failedImages = 0;
  for (let i = 0; i < slides.length; i++) {
    if (isCancelled()) throw new Error('Import cancelled.');
    const model = slides[i];
    const canvas = scaledCanvas(model.widthPt, model.heightPt);
    // scaledCanvas caps at MAX_DIM; for pt sizes under the cap, scale up to use it
    const f = MAX_DIM / Math.max(model.widthPt, model.heightPt);
    canvas.width = Math.max(2, Math.round(model.widthPt * f));
    canvas.height = Math.max(2, Math.round(model.heightPt * f));
    const result = await drawPptxSlide(canvas, model, loadImageForPath);
    failedImages += result.failedImages;
    items.push({src: canvasToJpeg(canvas), notes: model.notes || '',
                label: `${baseName(file.name)} · slide ${model.number}`, source: file.name});
    progress(`PowerPoint slide ${i + 1} of ${slides.length}`, i + 1, slides.length);
    await sleep0();
  }
  return {items, warnings: {...warnings, failedImages}};
}

/* ---------------- committing into the lesson ---------------- */
function exampleIsEmpty(e) {
  if (!e || typeof e !== 'object') return true;
  return !String(e.prompt || e.term || e.notation || e.reading || '').trim() &&
         !e.image && !e.latex && !e.model207;
}
function lessonIsEmpty(l) {
  if (!l || !Array.isArray(l.slides)) return true;
  if (l.slides.some(s => (s.blocks && s.blocks.length) || String(s.notes || '').trim())) return false;
  return (l.stages || []).every(st =>
    !String(st.notes || '').trim() &&
    (!st.activity2 || (st.activity2.examples || []).every(exampleIsEmpty)));
}
function commitImported(items, mode, sourceNames) {
  // Uses planner globals: lesson, current, selected, panel, makeStage,
  // slide, block, reconcileStages, renderAll, changed, uid.
  const chunkId = uid();
  const stages = [], slides = [];
  items.forEach((item, i) => {
    const st = makeStage(item.label || `Imported slide ${i + 1}`);
    st.notes = item.notes || '';
    st.chunk21 = {id: chunkId, title: 'Imported slides', role: 'Imported slide',
                  focus: sourceNames.join(', ').slice(0, 120)};
    st.importedSlides = true;
    const s = slide('blank');
    s.stageId = st.id;
    s.autoArrange = false;
    s.notes = item.notes || '';
    s.importedSlide = true;
    s.importedFrom = item.source || '';
    s.activityLabel2 = 'Imported slide';
    s.blocks.push(block('image', {src: item.src, panel: 0, x: 0, y: 0, w: 960, h: 540,
                                  pdfFullBleed: true, importedImage: true}));
    stages.push(st); slides.push(s);
  });
  const empty = lessonIsEmpty(lesson);
  let firstIndex;
  if (mode === 'replace' || empty) {
    lesson.stages = stages;
    lesson.slides = slides;
    if (mode === 'replace' && sourceNames.length === 1) {
      lesson.title = baseName(sourceNames[0]);
      const titleEl = document.getElementById('title');
      if (titleEl) titleEl.value = lesson.title;
    }
    firstIndex = 0;
  } else {
    firstIndex = lesson.slides.length;
    lesson.stages = [...(lesson.stages || []), ...stages];
    lesson.slides = [...lesson.slides, ...slides];
  }
  current = firstIndex;
  selected = null;
  panel = 0;
  reconcileStages();
  renderAll();
  changed();
  return {firstIndex, replacedEmpty: empty && mode !== 'replace'};
}

/* ---------------- dialog + File menu wiring (browser) ---------------- */
function openImportDialog() {
  const empty = lessonIsEmpty(lesson);
  dialog('Import slides', `
    <p class="muted">Bring slides you made elsewhere into Emmy and present them
    here, with the timer, banners, ink and teacher notes. Choose a
    <strong>PDF</strong>, a <strong>PowerPoint (.pptx)</strong> file, or
    <strong>images</strong> (PNG, JPG or WebP — one slide each). You can choose
    several files at once.</p>
    <p class="muted">Using Google Slides? Download your deck as PDF or
    PowerPoint first (File → Download), then import that file. Slides are
    imported as pictures, so text and animations from the original cannot be
    edited in Emmy — but you can add Emmy blocks, banners and notes on top.
    PowerPoint speaker notes come across as private teacher notes.</p>
    <div class="import-drop" id="importDrop" tabindex="0" role="button"
         aria-label="Choose PDF, PowerPoint or image files to import">
      <strong>Choose files</strong><span>or drop them here</span>
      <small>PDF · PowerPoint (.pptx) · PNG / JPG / WebP images</small>
    </div>
    <input type="file" id="importFiles" hidden multiple
           accept=".pdf,.pptx,.png,.jpg,.jpeg,.webp,.gif,.bmp,application/pdf,application/vnd.openxmlformats-officedocument.presentationml.presentation,image/png,image/jpeg,image/webp">
    <ul class="import-file-list" id="importFileList"></ul>
    <fieldset class="import-mode">
      <legend>Add the imported slides</legend>
      <label><input type="radio" name="importMode" value="append" checked>
        <span><strong>After my current slides</strong>
        <small>${empty ? 'Your lesson is empty, so the imported slides will become the lesson.'
                       : 'Keeps everything already in this lesson.'}</small></span></label>
      <label><input type="radio" name="importMode" value="replace">
        <span><strong>Replace this lesson</strong>
        <small>Removes the current slides. Save the lesson file first if you want to keep them.</small></span></label>
    </fieldset>
    <p class="import-error" id="importError" role="alert" hidden></p>
    <div class="import-progress" id="importProgress" hidden>
      <div class="import-progress-track"><span id="importProgressFill"></span></div>
      <p class="muted" id="importProgressText">Preparing…</p>
    </div>
    <div class="dialog-actions">
      <button id="importCancel" type="button">Cancel</button>
      <button id="importGo" type="button" class="primary" disabled>Import slides</button>
    </div>`);

  const $id = id => document.getElementById(id);
  const input = $id('importFiles'), drop = $id('importDrop'), list = $id('importFileList');
  const go = $id('importGo'), cancel = $id('importCancel'), errorEl = $id('importError');
  let files = [], importing = false, cancelled = false;

  function showError(msg) {
    errorEl.textContent = msg || '';
    errorEl.hidden = !msg;
  }
  function setFiles(chosen) {
    files = [...chosen];
    showError('');
    list.innerHTML = files.map(f => {
      const kind = classifyFile(f);
      const label = kind === 'pdf' ? 'PDF' : kind === 'pptx' ? 'PowerPoint'
                  : kind === 'image' ? 'Image' : 'Not supported';
      return `<li><span>${escHtml(f.name)}</span><small>${label} · ${formatBytes(f.size)}</small></li>`;
    }).join('');
    const bad = files.find(f => !['pdf', 'pptx', 'image'].includes(classifyFile(f)));
    if (bad) {
      const kind = classifyFile(bad);
      showError(kind === 'ppt-legacy'
        ? `“${bad.name}” is an older .ppt file. Open it in PowerPoint and save as .pptx, or export it as PDF, then import that.`
        : kind === 'other-deck'
        ? `“${bad.name}” needs exporting first: save or download it as PDF or PowerPoint (.pptx), then import that file.`
        : `“${bad.name}” is not a PDF, PowerPoint file or image Emmy can import.`);
    }
    go.disabled = !files.length || !!bad;
    go.textContent = files.length > 1 ? `Import ${files.length} files` : 'Import slides';
  }
  drop.onclick = () => input.click();
  drop.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); } };
  input.onchange = () => { setFiles(input.files); input.value = ''; };
  for (const ev of ['dragenter', 'dragover']) {
    drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add('import-drop-over'); });
  }
  for (const ev of ['dragleave', 'drop']) {
    drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove('import-drop-over'); });
  }
  drop.addEventListener('drop', e => setFiles(e.dataTransfer?.files || []));
  cancel.onclick = () => {
    if (importing) { cancelled = true; cancel.textContent = 'Cancelling…'; cancel.disabled = true; }
    else closeDialog();
  };

  go.onclick = async () => {
    if (!files.length || importing) return;
    const mode = document.querySelector('input[name="importMode"]:checked')?.value || 'append';
    if (mode === 'replace' && !lessonIsEmpty(lesson) &&
        !confirm('Replace this lesson with the imported slides? The current slides will be removed. Cancel and Save the lesson first if you want to keep them.')) return;
    importing = true; cancelled = false;
    go.disabled = true; drop.setAttribute('aria-disabled', 'true');
    showError('');
    const progressBox = $id('importProgress'), fill = $id('importProgressFill'),
          text = $id('importProgressText');
    progressBox.hidden = false;
    const progress = (label, done, total) => {
      text.textContent = label;
      if (total) fill.style.width = Math.round(done / total * 100) + '%';
    };
    try {
      const items = [];
      const warningNotes = [];
      for (let fi = 0; fi < files.length; fi++) {
        if (cancelled) throw new Error('Import cancelled.');
        const file = files[fi], kind = classifyFile(file);
        const prefix = files.length > 1 ? `File ${fi + 1} of ${files.length} · ` : '';
        const fileProgress = (label, done, total) => progress(prefix + label, done, total);
        if (kind === 'image') {
          progress(prefix + `Reading image “${file.name}”`, fi, files.length);
          items.push(await imageFileToItem(file));
        } else if (kind === 'pdf') {
          items.push(...await pdfFileToItems(file, fileProgress, () => cancelled));
        } else if (kind === 'pptx') {
          const result = await pptxFileToItems(file, fileProgress, () => cancelled);
          items.push(...result.items);
          if (result.warnings.hidden) warningNotes.push(`${result.warnings.hidden} hidden PowerPoint slide${result.warnings.hidden === 1 ? ' was' : 's were'} skipped`);
          if (result.warnings.unsupported || result.warnings.failedImages) {
            warningNotes.push('some PowerPoint charts or pictures could not be drawn — exporting that deck as PDF will keep them exactly');
          }
        }
        if (items.length > MAX_SLIDES) {
          throw new Error(`That is more than ${MAX_SLIDES} slides, which is Emmy's lesson limit. Import a smaller deck or split it into parts.`);
        }
      }
      if (!items.length) throw new Error('No slides were found in those files.');
      const existing = (mode === 'append' && !lessonIsEmpty(lesson)) ? lesson.slides.length : 0;
      if (existing + items.length > MAX_SLIDES) {
        throw new Error(`This lesson already has ${existing} slides, and importing ${items.length} more would pass Emmy's ${MAX_SLIDES}-slide limit. Choose “Replace this lesson”, or import a smaller deck.`);
      }
      const estimatedBytes = JSON.stringify(lesson).length +
        items.reduce((n, it) => n + it.src.length + (it.notes || '').length, 0);
      if (estimatedBytes > 4200000 &&
          !confirm('This will make a large lesson (about ' + formatBytes(estimatedBytes) +
                   '). It may be too big for browser autosave, so save the lesson file after importing. Import anyway?')) {
        throw new Error('Import cancelled. Nothing was changed.');
      }
      const sourceNames = files.map(f => f.name);
      commitImported(items, mode, sourceNames);
      closeDialog();
      document.getElementById('buildTab')?.click(); // show the first imported slide
      let message = `${items.length} slide${items.length === 1 ? '' : 's'} imported — press Present when you are ready.`;
      if (warningNotes.length) message += ' Note: ' + warningNotes.join('; ') + '.';
      toast(message);
      if (estimatedBytes > 3500000) {
        setTimeout(() => toast('Large lesson: browser autosave may not fit it — use File → Save lesson to keep it safely.'), 3600);
      }
    } catch (err) {
      importing = false;
      progressBox.hidden = true;
      go.disabled = false;
      cancel.disabled = false; cancel.textContent = 'Cancel';
      drop.removeAttribute('aria-disabled');
      showError(err?.message || 'Those slides could not be imported. Your lesson is unchanged.');
    }
  };
}

function installImport() {
  if (typeof document === 'undefined') return;
  const fileMenu = document.getElementById('fileMenu');
  if (!fileMenu || fileMenu.dataset.importInstalled) return;
  fileMenu.dataset.importInstalled = '1';
  const original = fileMenu.onclick;
  fileMenu.onclick = event => {
    if (original) original.call(fileMenu, event);
    const grid = document.querySelector('#dialogBody .file-menu-grid');
    if (!grid || document.getElementById('fileImport')) return;
    const btn = document.createElement('button');
    btn.id = 'fileImport';
    btn.type = 'button';
    btn.innerHTML = '<strong>Import slides…</strong><small>PDF, PowerPoint or images, to present in Emmy</small>';
    btn.onclick = () => openImportDialog();
    const templates = document.getElementById('fileTemplates');
    if (templates) grid.insertBefore(btn, templates); else grid.append(btn);
  };
  window.emmyImportSlides = openImportDialog;
}

const api = {classifyFile, baseName, formatBytes, parseXml, parsePptx, drawPptxSlide,
             lessonIsEmpty, commitImported, openImportDialog, MAX_SLIDES, MAX_DIM};
if (typeof window !== 'undefined') window.EmmySlideImport = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', installImport);
  else installImport();
}
})();
