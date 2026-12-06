/* PhotoCard Studio - editor. Requires engine.js + templates-data.js and window.TPL_ID. */
(function () {
  const $ = (s, r) => (r || document).querySelector(s);
  const h = (tag, attrs, ...kids) => {
    const e = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([k, v]) => {
      if (v == null || v === false) return;
      if (k === 'class') e.className = v; else if (k === 'html') e.innerHTML = v;
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'style') e.style.cssText = v; else e.setAttribute(k, v === true ? '' : v);
    });
    kids.flat().forEach(c => c != null && e.append(c.nodeType ? c : document.createTextNode(c)));
    return e;
  };
  const TPL = PCT.get(window.TPL_ID);
  const KEY = 'pcs:doc:' + TPL.id;
  let doc, hist = [], redoS = [], sel = null, zoom = 1, preview = false, playing = false, T = 0, exporting = false, wall = 0, raf = 0;
  const media = { video: null, music: null, vurl: '', murl: '' };

  /* ---------- document ---------- */
  function load() {
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.tpl === TPL.id && Array.isArray(s.layers)) return s; } catch (e) { /* ignore */ }
    return null;
  }
  doc = load() || PCT.make(TPL.id, +(new URLSearchParams(location.search).get('p')) || 0);
  const defaults = JSON.parse(localStorage.getItem('pcs:author') || '{}');
  ['author', 'editor', 'publisher', 'copyright'].forEach(k => { if (!doc.meta[k] && defaults[k]) doc.meta[k] = defaults[k]; });
  const snap = () => JSON.stringify(doc);
  hist.push(snap());
  let saveWarned = false, cTimer = 0;
  function save() {
    try { localStorage.setItem(KEY, snap()); } catch (e) { if (!saveWarned) { saveWarned = true; toast('Autosave is full (large images). Use "Save project" to keep your work.'); } }
    localStorage.setItem('pcs:author', JSON.stringify({ author: doc.meta.author, editor: doc.meta.editor, publisher: doc.meta.publisher, copyright: doc.meta.copyright }));
  }
  function commit() { clearTimeout(cTimer); const s = snap(); if (s === hist[hist.length - 1]) return; hist.push(s); if (hist.length > 80) hist.shift(); redoS = []; save(); syncUndo(); }
  function sched() { clearTimeout(cTimer); cTimer = setTimeout(commit, 450); }
  function restore(s) { doc = JSON.parse(s); if (sel && !doc.layers.find(l => l.id === sel)) sel = null; sizeCanvas(); buildAll(); render(); save(); syncUndo(); }
  function undo() { clearTimeout(cTimer); commit(); if (hist.length < 2) return; redoS.push(hist.pop()); restore(hist[hist.length - 1]); }
  function redo() { if (!redoS.length) return; const s = redoS.pop(); hist.push(s); restore(s); }
  const L_ = id => doc.layers.find(l => l.id === id);
  const cur = () => sel && L_(sel);
  let toastT = 0;
  function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); }

  /* ---------- canvas ---------- */
  const cv = $('#cv'), canvas = $('#c'), ctx = canvas.getContext('2d'), ov = $('#ov'), wrap = $('#stagewrap');
  function sizeCanvas() { canvas.width = doc.w; canvas.height = doc.h; applyZoom(); }
  function applyZoom() { cv.style.width = doc.w * zoom + 'px'; cv.style.height = doc.h * zoom + 'px'; $('#zpct').textContent = Math.round(zoom * 100) + '%'; overlay(); }
  function fit() { const r = wrap.getBoundingClientRect(); zoom = Math.max(.1, Math.min((r.width - 72) / doc.w, (r.height - 72) / doc.h)); applyZoom(); }
  let rq = 0;
  function render() { if (rq) return; rq = requestAnimationFrame(() => { rq = 0; draw(); overlay(); }); }
  function draw() {
    PC.drawDoc(ctx, doc, { editor: !exporting, t: preview ? T : null, video: media.video });
  }
  PC.onAsset = render;
  document.fonts && document.fonts.addEventListener && document.fonts.addEventListener('loadingdone', render);
  function loadFonts() {
    const set = new Set(); doc.layers.forEach(l => { if (l.type === 'text') set.add(`${l.italic ? 'italic ' : ''}${l.weight} 40px "${l.font}"`); });
    return Promise.all([...set].map(f => document.fonts.load(f).catch(() => 0))).then(render);
  }

  /* ---------- overlay: selection frame + handles + guides ---------- */
  let guides = [];
  const HANDLES = [['nw', 0, 0, -1, -1], ['n', .5, 0, 0, -1], ['ne', 1, 0, 1, -1], ['e', 1, .5, 1, 0], ['se', 1, 1, 1, 1], ['s', .5, 1, 0, 1], ['sw', 0, 1, -1, 1], ['w', 0, .5, -1, 0]];
  const CURS = { nw: 'nwse-resize', se: 'nwse-resize', ne: 'nesw-resize', sw: 'nesw-resize', n: 'ns-resize', s: 'ns-resize', e: 'ew-resize', w: 'ew-resize' };
  let hoverId = null;
  function overlay() {
    ov.innerHTML = '';
    if (exporting) return;
    const z = zoom;
    const box = (L, cls) => h('div', { class: cls, style: `left:${L.x * z}px;top:${L.y * z}px;width:${L.w * z}px;height:${L.h * z}px;transform:rotate(${L.rot || 0}deg);transform-origin:50% 50%` });
    const hv = hoverId && hoverId !== sel && L_(hoverId); if (hv) ov.append(box(hv, 'hov'));
    const L = cur();
    if (L && !L.hidden) {
      const f = box(L, 'sel');
      HANDLES.forEach(([n, px, py]) => {
        if (L.type === 'text' && (n === 'n' || n === 's')) return;
        f.append(h('div', { class: 'hd', 'data-h': n, style: `left:${px * 100}%;top:${py * 100}%;cursor:${CURS[n]}` }));
      });
      f.append(h('div', { class: 'hd rot', 'data-h': 'rot', style: 'left:50%;top:-30px' }));
      ov.append(f);
    }
    guides.forEach(g => ov.append(h('div', { class: 'gl', style: g.x != null ? `left:${g.x * z}px;top:0;width:1px;height:100%` : `top:${g.y * z}px;left:0;height:1px;width:100%` })));
  }
  const pt = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / zoom, y: (e.clientY - r.top) / zoom }; };
  let drag = null;
  ov.addEventListener('pointerdown', e => {
    if (exporting) return;
    const p = pt(e), hd = e.target.dataset && e.target.dataset.h;
    const L = cur();
    if (hd && L) { startHandle(e, L, hd, p); return; }
    const hitL = PC.hit(doc, p.x, p.y);
    if (hitL) { select(hitL.id); startMove(e, hitL, p); } else select(null);
  });
  ov.addEventListener('pointermove', e => {
    if (drag) return; const p = pt(e), l = PC.hit(doc, p.x, p.y), id = l ? l.id : null;
    if (id !== hoverId) { hoverId = id; overlay(); }
  });
  ov.addEventListener('dblclick', e => { const L = cur(); if (L && L.type === 'text') { const t = $('#pProps textarea'); if (t) { t.focus(); t.select(); } } });
  function startMove(e, L, p) {
    drag = { type: 'move', sx: p.x, sy: p.y, ox: L.x, oy: L.y, id: L.id, moved: false };
    ov.setPointerCapture(e.pointerId);
  }
  function startHandle(e, L, hd, p) {
    const c0 = { x: L.x + L.w / 2, y: L.y + L.h / 2 };
    drag = { type: hd === 'rot' ? 'rot' : 'resize', hd, id: L.id, w0: L.w, h0: L.h, r0: L.rot || 0, c0, a0: Math.atan2(p.y - c0.y, p.x - c0.x), s0: L.size, moved: false };
    ov.setPointerCapture(e.pointerId);
  }
  ov.addEventListener('pointermove', e => {
    if (!drag) return;
    const L = L_(drag.id); if (!L) return; const p = pt(e);
    if (drag.type === 'move') {
      let nx = drag.ox + (p.x - drag.sx), ny = drag.oy + (p.y - drag.sy);
      if (Math.abs(p.x - drag.sx) + Math.abs(p.y - drag.sy) > 2) drag.moved = true;
      guides = [];
      if (!e.altKey && drag.moved) {
        const thr = 8 / zoom, xs = [0, doc.w / 2, doc.w], ys = [0, doc.h / 2, doc.h];
        doc.layers.forEach(o => { if (o.id !== L.id && !o.hidden) { xs.push(o.x, o.x + o.w / 2, o.x + o.w); ys.push(o.y, o.y + o.h / 2, o.y + o.h); } });
        let bx = null, by = null;
        [0, L.w / 2, L.w].forEach(off => xs.forEach(t => { const d = t - (nx + off); if (Math.abs(d) < thr && (bx === null || Math.abs(d) < Math.abs(bx.d))) bx = { d, t }; }));
        [0, L.h / 2, L.h].forEach(off => ys.forEach(t => { const d = t - (ny + off); if (Math.abs(d) < thr && (by === null || Math.abs(d) < Math.abs(by.d))) by = { d, t }; }));
        if (bx) { nx += bx.d; guides.push({ x: bx.t }); } if (by) { ny += by.d; guides.push({ y: by.t }); }
      }
      L.x = Math.round(nx); L.y = Math.round(ny);
    } else if (drag.type === 'rot') {
      let a = (Math.atan2(p.y - drag.c0.y, p.x - drag.c0.x) - drag.a0) * 180 / Math.PI + drag.r0;
      if (e.shiftKey) a = Math.round(a / 15) * 15;
      a = ((a + 540) % 360) - 180; L.rot = Math.round(a * 10) / 10; drag.moved = true;
    } else {
      drag.moved = true;
      const [, , , sx, sy] = HANDLES.find(x => x[0] === drag.hd), r = drag.r0 * Math.PI / 180;
      const dx = p.x - drag.c0.x, dy = p.y - drag.c0.y;
      const vx = dx * Math.cos(-r) - dy * Math.sin(-r), vy = dx * Math.sin(-r) + dy * Math.cos(-r);
      const ax = -sx * drag.w0 / 2, ay = -sy * drag.h0 / 2;
      let nw = sx ? Math.max(24, Math.abs(vx - ax)) : drag.w0, nh = sy ? Math.max(24, Math.abs(vy - ay)) : drag.h0;
      const corner = sx && sy, keep = L.type === 'icon' || e.shiftKey || (L.type === 'text' && corner);
      if (corner && keep) { const s = Math.max(nw / drag.w0, nh / drag.h0); nw = drag.w0 * s; nh = drag.h0 * s; }
      if (L.type === 'icon' && !corner) { const s = sx ? nw / drag.w0 : nh / drag.h0; nw = drag.w0 * s; nh = drag.h0 * s; }
      if (L.type === 'text') { if (corner) L.size = Math.max(8, Math.round(drag.s0 * nw / drag.w0)); nh = drag.h0 * nw / drag.w0; }
      const lx = sx ? (ax + (ax + sx * nw)) / 2 : 0, ly = sy ? (ay + (ay + sy * nh)) / 2 : 0;
      const ox = lx * Math.cos(r) - ly * Math.sin(r), oy = lx * Math.sin(r) + ly * Math.cos(r);
      L.w = Math.round(nw); L.h = Math.round(nh); L.x = Math.round(drag.c0.x + ox - nw / 2); L.y = Math.round(drag.c0.y + oy - nh / 2);
    }
    render(); syncPropsValues();
  });
  const endDrag = () => { if (!drag) return; const m = drag.moved; drag = null; guides = []; if (m) commit(); overlay(); };
  ov.addEventListener('pointerup', endDrag); ov.addEventListener('pointercancel', endDrag);

  /* ---------- selection / layer ops ---------- */
  function select(id) { if (sel === id) { overlay(); return; } sel = id; buildLayers(); buildProps(); overlay(); }
  function addLayer(L, noSel) { L.id = PC.uid(); L.x = L.x == null ? Math.round((doc.w - L.w) / 2) : L.x; doc.layers.push(L); if (!noSel) sel = L.id; buildLayers(); buildProps(); render(); commit(); return L; }
  function delLayer(id) { const i = doc.layers.findIndex(l => l.id === id); if (i < 0) return; doc.layers.splice(i, 1); if (sel === id) sel = null; buildLayers(); buildProps(); render(); commit(); }
  function dupLayer(id) { const L = L_(id); if (!L) return; const c = PC.clone(L); c.id = PC.uid(); c.x += 30; c.y += 30; c.name += ' copy'; doc.layers.splice(doc.layers.indexOf(L) + 1, 0, c); sel = c.id; buildLayers(); buildProps(); render(); commit(); }
  function moveZ(id, d) { const i = doc.layers.findIndex(l => l.id === id), j = i + d; if (i < 0 || j < 0 || j >= doc.layers.length) return; const [x] = doc.layers.splice(i, 1); doc.layers.splice(j, 0, x); buildLayers(); render(); commit(); }
  const mk = {
    text: (o) => Object.assign({ type: 'text', name: 'Text', x: null, y: Math.round(doc.h / 2 - 60), w: Math.round(doc.w * .8), h: 100, rot: 0, opacity: 1, font: 'Poppins', size: 56, weight: 700, italic: false, color: '#ffffff', align: 'center', lh: 1.2, ls: 0, caps: false, shadow: null, stroke: null, pill: null, hl: null, anim: null, text: 'Your text' }, o),
    shape: (shape, o) => Object.assign({ type: 'shape', name: shape === 'ellipse' ? 'Circle' : shape[0].toUpperCase() + shape.slice(1), shape, x: null, y: Math.round(doc.h / 2 - 150), w: shape === 'line' ? 500 : 300, h: shape === 'line' ? 8 : 300, rot: 0, opacity: 1, fill: { type: 'solid', c1: '#ffd400' }, stroke: null, radius: shape === 'rect' ? 0 : 0, shadow: null }, o),
    icon: (n) => ({ type: 'icon', name: 'Icon: ' + n, icon: n, x: null, y: Math.round(doc.h / 2 - 90), w: 180, h: 180, rot: 0, opacity: 1, color: '#ffffff', bg: { on: false, c: '#000000' }, shadow: null }),
    blur: (shape, mode) => ({ type: 'blur', name: mode === 'pixel' ? 'Pixelate' : 'Blur', shape, mode, amount: mode === 'pixel' ? 18 : 24, radius: 14, x: null, y: Math.round(doc.h / 2 - 100), w: 360, h: 200, rot: 0, opacity: 1 })
  };
  function readImage(file) {
    return new Promise(res => {
      const fr = new FileReader();
      fr.onload = () => {
        const im = new Image();
        im.onload = () => {
          const M = 2200, k = Math.min(1, M / Math.max(im.naturalWidth, im.naturalHeight));
          if (k === 1 && file.size < 1.6e6) return res({ src: fr.result, w: im.naturalWidth, h: im.naturalHeight });
          const c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
          c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
          const png = file.type === 'image/png' && c.width * c.height < 1.5e6;
          res({ src: c.toDataURL(png ? 'image/png' : 'image/jpeg', .9), w: c.width, h: c.height });
        };
        im.src = fr.result;
      };
      fr.readAsDataURL(file);
    });
  }
  async function addImageFile(file) {
    const r = await readImage(file); const w = Math.min(doc.w * .8, r.w), k = w / r.w;
    addLayer({ type: 'image', name: file.name.replace(/\.\w+$/, '').slice(0, 24) || 'Image', src: r.src, fit: 'cover', fx: .5, fy: .5, zoom: 1, radius: 0, mask: 'rect', border: null, shadow: null, filter: { br: 1, ct: 1, sat: 1, blur: 0 }, x: null, y: Math.round((doc.h - r.h * k) / 2), w: Math.round(w), h: Math.round(r.h * k), rot: 0, opacity: 1 });
  }

  /* ---------- property helpers ---------- */
  const NEST = {
    shadow: { on: false, c: 'rgba(0,0,0,.5)', blur: 16, x: 0, y: 6 }, stroke: { w: 0, c: '#000000' }, border: { w: 0, c: '#ffffff' },
    pill: { on: false, c: '#000000', pad: 14, r: 10, fit: 'text' }, hl: { words: '', mode: 'color', c: '#ffd400', tc: '#111111', pad: 8, r: 6 },
    anim: { type: 'none', delay: 0, dur: .6 }, fx: { vignette: 0, grain: 0, br: 1, ct: 1, sat: 1 }, fill: { type: 'solid', c1: '#ffd400', c2: '#ff3b30', angle: 90 }, bg: { on: false, c: '#000000' }, filter: { br: 1, ct: 1, sat: 1, blur: 0 }
  };
  const getp = (o, path) => path.split('.').reduce((a, k) => (a == null ? a : a[k]), o);
  function setp(o, path, v) {
    const ks = path.split('.'); let a = o;
    ks.slice(0, -1).forEach(k => { if (a[k] == null) a[k] = PC.clone(NEST[k] || {}); a = a[k]; });
    a[ks[ks.length - 1]] = v;
  }
  const hex = c => {
    if (!c) return '#000000'; if (/^#[0-9a-f]{6}$/i.test(c)) return c; if (/^#[0-9a-f]{3}$/i.test(c)) return '#' + c.slice(1).replace(/./g, '$&$&');
    const m = String(c).match(/rgba?\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)/); return m ? '#' + [m[1], m[2], m[3]].map(x => (+x).toString(16).padStart(2, '0')).join('') : '#000000';
  };
  const withAlpha = (old, nh) => {
    const m = String(old || '').match(/rgba\(\s*\d+[ ,]+\d+[ ,]+\d+[ ,]+([\d.]+)\)/);
    if (!m || +m[1] >= 1) return nh; const n = parseInt(nh.slice(1), 16);
    return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${m[1]})`;
  };
  const synced = [];   // controls to refresh while dragging
  function syncPropsValues() { synced.forEach(f => f()); }
  function set(target, path, v, rebuild) { setp(target, path, v); render(); sched(); if (rebuild) buildProps(); }

  function num(target, path, label, min, max, step, o) {
    o = o || {};
    const i = h('input', { type: o.range ? 'range' : 'number', min, max, step: step || 1 });
    const out = h('span', { class: 'v' });
    const refresh = () => { const v = getp(target, path); i.value = v == null ? (o.def == null ? 0 : o.def) : v; out.textContent = o.range ? (+i.value).toFixed(step < 1 ? 2 : 0) : ''; };
    i.addEventListener('input', () => { set(target, path, +i.value, o.rebuild); out.textContent = o.range ? (+i.value).toFixed(step < 1 ? 2 : 0) : ''; });
    refresh(); synced.push(refresh);
    return h('div', { class: 'row' }, h('label', {}, label), i, o.range ? out : null);
  }
  function color(target, path, label) {
    const i = h('input', { type: 'color' });
    const refresh = () => { i.value = hex(getp(target, path)); };
    i.addEventListener('input', () => set(target, path, withAlpha(getp(target, path), i.value)));
    refresh(); synced.push(refresh);
    return h('div', { class: 'row' }, h('label', {}, label), i);
  }
  function txt(target, path, label, area) {
    const i = area ? h('textarea', {}) : h('input', { type: 'text' });
    i.value = getp(target, path) || '';
    i.addEventListener('input', () => { set(target, path, i.value); if (path === 'text') { const L = cur(); if (L && L.name === 'Text') { /* keep */ } } });
    return h('div', { class: 'row', style: area ? 'align-items:flex-start' : '' }, label ? h('label', {}, label) : null, i);
  }
  function sel_(target, path, label, opts, rebuild) {
    const i = h('select', {}, opts.map(o => h('option', { value: Array.isArray(o) ? o[0] : o }, Array.isArray(o) ? o[1] : o)));
    i.value = getp(target, path) == null ? '' : getp(target, path);
    i.addEventListener('change', () => { const v = i.value; set(target, path, v === 'true' ? true : v === 'false' ? false : (v !== '' && !isNaN(v) && !/^0\d/.test(v) && path.match(/weight$/) ? +v : v), rebuild); });
    return h('div', { class: 'row' }, h('label', {}, label), i);
  }
  function chk(target, path, label, rebuild) {
    const i = h('input', { type: 'checkbox' }); i.checked = !!getp(target, path);
    i.addEventListener('change', () => set(target, path, i.checked, rebuild));
    return h('div', { class: 'row' }, h('label', {}, label), i);
  }
  const sec = (t, ...k) => h('div', { class: 'sec' }, h('h4', {}, t), ...k);
  const fileBtn = (label, accept, cb, cls) => {
    const i = h('input', { type: 'file', accept, style: 'display:none' });
    i.addEventListener('change', () => { if (i.files[0]) cb(i.files[0]); i.value = ''; });
    return h('button', { class: cls || '', onclick: () => i.click() }, label, i);
  };

  /* ---------- properties pane ---------- */
  function buildProps() {
    synced.length = 0;
    const P = $('#pProps'); P.innerHTML = '';
    const L = cur();
    if (!L) {
      P.append(sec('Style', h('div', { class: 'pal' }, TPL.palettes.map((p, i) => h('button', { class: i === doc.palette ? 'on' : '', onclick: () => { doc = PCT.swapPalette(doc, doc.palette, i); buildAll(); render(); commit(); } }, h('i', { style: `background:${p.accent || p.head || p.g1 || p.bg}` }), p.name)))));
      const sizes = [['1080x1080', 'Square 1080 x 1080'], ['1080x1350', 'Portrait 1080 x 1350 (4:5)'], ['1080x1920', 'Reel / Story 1080 x 1920 (9:16)'], ['1280x720', 'Landscape 1280 x 720 (16:9)'], ['1920x1080', 'Landscape 1920 x 1080']];
      const cs = doc.w + 'x' + doc.h; if (!sizes.find(s => s[0] === cs)) sizes.unshift([cs, 'Custom ' + doc.w + ' x ' + doc.h]);
      const ss = h('select', {}, sizes.map(s => h('option', { value: s[0] }, s[1]))); ss.value = cs;
      ss.addEventListener('change', () => resizeDoc(...ss.value.split('x').map(Number)));
      P.append(sec('Canvas size', h('div', { class: 'row' }, ss), h('div', { class: 'hint' }, 'Layers are scaled to the new size. Fine-tune them afterwards.')));
      P.append(sec('Tips', h('div', { class: 'hint', html: 'Click a layer on the canvas to edit it. Drag to move, use the corner handles to resize, the round handle to rotate. <b>Alt</b> disables snapping, <b>Shift</b> keeps the ratio. Wrap words in <b>**double stars**</b> to highlight them.' })));
      P.append(sec('Project', h('div', { class: 'grid2' }, h('button', { onclick: resetDoc }, 'Reset template'), h('button', { onclick: saveProject }, 'Save project'), fileBtn('Open project', '.json', openProject), h('button', { onclick: () => { $('[data-rt=pExport]').click(); } }, 'Export…'))));
      return;
    }
    const isT = L.type === 'text';
    P.append(h('div', { class: 'row' }, h('input', { type: 'text', value: L.name, oninput: e => { L.name = e.target.value; buildLayers(true); sched(); } }), h('button', { class: 'sm', onclick: () => dupLayer(L.id) }, 'Duplicate'), h('button', { class: 'sm', onclick: () => delLayer(L.id) }, 'Delete')));
    if (isT) {
      P.append(sec('Text', txt(L, 'text', '', true), sel_(L, 'font', 'Font', PC.FONTS, false), num(L, 'size', 'Size', 8, 400, 1, { range: true }),
        sel_(L, 'weight', 'Weight', [400, 500, 600, 700, 800, 900]), sel_(L, 'align', 'Align', ['left', 'center', 'right']),
        h('div', { class: 'row' }, h('label', {}, 'Style'), chkInline(L, 'italic', 'Italic'), chkInline(L, 'caps', 'CAPS')),
        color(L, 'color', 'Colour'), num(L, 'lh', 'Line height', .8, 2.2, .02, { range: true }), num(L, 'ls', 'Letter space', -5, 30, .5, { range: true })));
      P.append(sec('Highlight words', txt(L, 'hl.words', 'Words', false), sel_(L, 'hl.mode', 'Mode', [['color', 'Colour text'], ['marker', 'Marker box'], ['underline', 'Underline']]), color(L, 'hl.c', 'Highlight'), color(L, 'hl.tc', 'Text on marker'), h('div', { class: 'hint' }, 'Comma separated words, or wrap words in **stars** inside the text.')));
      P.append(sec('Label background', chk(L, 'pill.on', 'Enable'), color(L, 'pill.c', 'Colour'), num(L, 'pill.pad', 'Padding', 0, 80, 1, { range: true }), num(L, 'pill.r', 'Corner radius', 0, 80, 1, { range: true })));
      P.append(sec('Shadow & outline', chk(L, 'shadow.on', 'Shadow'), color(L, 'shadow.c', 'Shadow colour'), num(L, 'shadow.blur', 'Blur', 0, 60, 1, { range: true }), num(L, 'shadow.y', 'Offset Y', -40, 40, 1, { range: true }), num(L, 'stroke.w', 'Outline width', 0, 20, .5, { range: true }), color(L, 'stroke.c', 'Outline colour')));
    }
    if (L.type === 'image' || L.type === 'video') {
      P.append(sec(L.type === 'image' ? 'Image' : 'Video frame',
        L.type === 'image' ? h('div', { class: 'grid2' }, fileBtn('Replace image', 'image/*', async f => { const r = await readImage(f); L.src = r.src; render(); commit(); }), h('button', { onclick: () => { L.src = ''; render(); commit(); } }, 'Clear')) : h('div', { class: 'hint' }, 'Choose the video in the Video & music tab.'),
        sel_(L, 'fit', 'Fit', [['cover', 'Fill (crop)'], ['contain', 'Fit inside']]), num(L, 'zoom', 'Zoom', 1, 4, .02, { range: true }), num(L, 'fx', 'Focus X', 0, 1, .01, { range: true, def: .5 }), num(L, 'fy', 'Focus Y', 0, 1, .01, { range: true, def: .5 }),
        num(L, 'radius', 'Corner radius', 0, 400, 1, { range: true }), sel_(L, 'mask', 'Mask', [['rect', 'Rectangle'], ['circle', 'Circle']])));
      P.append(sec('Filters', num(L, 'filter.br', 'Brightness', .2, 2, .02, { range: true, def: 1 }), num(L, 'filter.ct', 'Contrast', .2, 2, .02, { range: true, def: 1 }), num(L, 'filter.sat', 'Saturation', 0, 2.5, .02, { range: true, def: 1 }), num(L, 'filter.blur', 'Blur', 0, 30, .5, { range: true })));
      P.append(sec('Border & shadow', num(L, 'border.w', 'Border width', 0, 60, 1, { range: true }), color(L, 'border.c', 'Border colour'), chk(L, 'shadow.on', 'Shadow'), num(L, 'shadow.blur', 'Shadow blur', 0, 80, 1, { range: true })));
    }
    if (L.type === 'shape') {
      P.append(sec('Shape', sel_(L, 'shape', 'Shape', ['rect', 'ellipse', 'triangle', 'star', 'line']), sel_(L, 'fill.type', 'Fill', [['solid', 'Solid'], ['linear', 'Gradient']], true), color(L, 'fill.c1', 'Colour 1'),
        L.fill && L.fill.type === 'linear' ? [color(L, 'fill.c2', 'Colour 2'), num(L, 'fill.angle', 'Angle', 0, 360, 1, { range: true })] : null,
        num(L, 'radius', 'Corner radius', 0, 400, 1, { range: true }), num(L, 'stroke.w', 'Outline', 0, 40, 1, { range: true }), color(L, 'stroke.c', 'Outline colour'), chk(L, 'shadow.on', 'Shadow'), num(L, 'shadow.blur', 'Shadow blur', 0, 80, 1, { range: true })));
    }
    if (L.type === 'icon') {
      P.append(sec('Icon', iconGrid(L), color(L, 'color', 'Colour'), chk(L, 'bg.on', 'Badge background'), color(L, 'bg.c', 'Badge colour'), chk(L, 'shadow.on', 'Shadow')));
    }
    if (L.type === 'blur') {
      P.append(sec('Blur / pixelate region', sel_(L, 'mode', 'Effect', [['blur', 'Blur'], ['pixel', 'Pixelate']]), num(L, 'amount', 'Strength', 4, 80, 1, { range: true }), sel_(L, 'shape', 'Shape', ['rect', 'ellipse']), num(L, 'radius', 'Corner radius', 0, 200, 1, { range: true }),
        h('div', { class: 'note' }, 'Drag the box over a face, a number plate or your own logo. It also follows the video while playing. Blurring does not give you the right to re-use someone else’s video, so only use clips you own or have licensed.')));
    }
    P.append(sec('Position & size', h('div', { class: 'grid2' }, num(L, 'x', 'X', -4000, 4000, 1), num(L, 'y', 'Y', -4000, 4000, 1), num(L, 'w', 'Width', 10, 6000, 1), num(L, 'h', 'Height', 10, 6000, 1, isT ? { def: L.h } : {})), num(L, 'rot', 'Rotate', -180, 180, 1, { range: true }), num(L, 'opacity', 'Opacity', 0, 1, .01, { range: true, def: 1 }),
      h('div', { class: 'grid3' }, ...[['⇤', 'left'], ['↔', 'hc'], ['⇥', 'right'], ['⤒', 'top'], ['↕', 'vc'], ['⤓', 'bottom']].map(([i, a]) => h('button', { class: 'sm', title: 'Align ' + a, onclick: () => align(L, a) }, i)))));
    P.append(sec('Animation (video / preview)', sel_(L, 'anim.type', 'Entrance', [['none', 'None'], 'fade', 'slideUp', 'slideDown', 'slideLeft', 'slideRight', 'zoom', 'pop']), num(L, 'anim.delay', 'Delay (s)', 0, 30, .1, { range: true }), num(L, 'anim.dur', 'Duration (s)', .1, 5, .1, { range: true, def: .6 })));
  }
  const chkInline = (t, path, label) => { const i = h('input', { type: 'checkbox' }); i.checked = !!getp(t, path); i.addEventListener('change', () => set(t, path, i.checked)); return h('label', { style: 'flex:1;display:flex;gap:6px;align-items:center;color:var(--tx)' }, i, label); };
  function iconGrid(L) {
    return h('div', { class: 'grid4', style: 'margin-bottom:8px' }, PC.ICON_NAMES.map(n => h('button', { class: 'ico' + (L.icon === n ? ' on' : ''), title: n, html: iconSvg(n), onclick: () => { L.icon = n; L.name = 'Icon: ' + n; render(); commit(); buildProps(); buildLayers(); } })));
  }
  const iconSvg = n => `<svg viewBox="0 0 24 24"><path d="${PC.ICONS[n]}"/></svg>`;
  function align(L, a) {
    if (a === 'left') L.x = 0; if (a === 'hc') L.x = Math.round((doc.w - L.w) / 2); if (a === 'right') L.x = doc.w - L.w;
    if (a === 'top') L.y = 0; if (a === 'vc') L.y = Math.round((doc.h - L.h) / 2); if (a === 'bottom') L.y = doc.h - L.h;
    render(); commit(); syncPropsValues();
  }
  function resizeDoc(nw, nh) {
    const sx = nw / doc.w, sy = nh / doc.h, sf = Math.min(sx, sy);
    doc.layers.forEach(l => { l.x = Math.round(l.x * sx); l.y = Math.round(l.y * sy); l.w = Math.round(l.w * sx); l.h = Math.round(l.h * sy); if (l.type === 'text') { l.size = Math.max(8, Math.round(l.size * sf)); if (l.pill) l.pill.pad = Math.round((l.pill.pad || 0) * sf); } });
    doc.w = nw; doc.h = nh; sizeCanvas(); fit(); render(); commit(); buildProps();
  }
  function resetDoc() { const m = doc.meta, soc = doc.social; doc = PCT.make(TPL.id, 0); doc.meta = m; doc.social = soc; sel = null; sizeCanvas(); fit(); buildAll(); render(); commit(); toast('Template reset (Ctrl+Z to undo)'); }

  /* ---------- left pane: add + layers ---------- */
  function buildAdd() {
    const A = $('#pAdd'); A.innerHTML = '';
    const tp = [
      ['Heading', { text: 'Add a heading', size: 84, weight: 800 }], ['Subheading', { text: 'Add a subheading', size: 48, weight: 600 }], ['Body text', { text: 'Add a little bit of body text here', size: 32, weight: 400 }],
      ['Highlight', { text: 'Headline with **highlight**', size: 70, weight: 800, hl: { words: '', mode: 'marker', c: '#ffd400', tc: '#111111', pad: 10, r: 6 } }],
      ['Label', { text: 'LABEL', size: 30, weight: 800, color: '#111111', w: 300, pill: { on: true, c: '#ffd400', pad: 14, r: 8, fit: 'text' } }], ['Big number', { text: '72%', size: 200, weight: 900, color: '#ffd400' }]
    ];
    A.append(sec('Text', h('div', { class: 'grid2' }, tp.map(([n, o]) => h('button', { class: 'addbtn', onclick: () => addLayer(mk.text(Object.assign({ name: n }, o))) }, n)))));
    A.append(sec('Shapes', h('div', { class: 'grid3' }, ['rect', 'ellipse', 'triangle', 'star', 'line'].map(s => h('button', { class: 'addbtn', onclick: () => addLayer(mk.shape(s)) }, s)))));
    A.append(sec('Icons (click to add)', h('div', { class: 'grid4' }, PC.ICON_NAMES.map(n => h('button', { class: 'ico', title: n, html: iconSvg(n), onclick: () => addLayer(mk.icon(n)) })))));
    A.append(sec('Media', h('div', { class: 'grid2' }, fileBtn('+ Image', 'image/*', addImageFile, 'addbtn'), h('button', { class: 'addbtn', onclick: () => { $('[data-rt=pMedia]').click(); } }, '+ Video / music'),
      h('button', { class: 'addbtn', onclick: () => addLayer(mk.blur('rect', 'blur')) }, 'Blur box'), h('button', { class: 'addbtn', onclick: () => addLayer(mk.blur('ellipse', 'pixel')) }, 'Pixelate'))));
    A.append(h('div', { class: 'hint' }, 'You can also drop or paste images onto the canvas.'));
  }
  let dragIdx = null;
  function buildLayers(keepOnly) {
    const P = $('#pLayers'); P.innerHTML = '';
    const lst = h('div', { class: 'layers' });
    for (let i = doc.layers.length - 1; i >= 0; i--) {
      const L = doc.layers[i];
      const row = h('div', { class: 'ly' + (L.id === sel ? ' sel' : '') + (L.hidden ? ' hid' : ''), draggable: 'true', onclick: () => { if (!L.locked || true) select(L.id); },
        ondragstart: () => { dragIdx = i; }, ondragover: e => { e.preventDefault(); row.classList.add('drag'); }, ondragleave: () => row.classList.remove('drag'),
        ondrop: e => { e.preventDefault(); row.classList.remove('drag'); if (dragIdx == null || dragIdx === i) return; const [x] = doc.layers.splice(dragIdx, 1); doc.layers.splice(i, 0, x); dragIdx = null; buildLayers(); render(); commit(); }
      },
        h('span', { class: 'k' }, L.type), h('span', { class: 't' }, L.name),
        h('button', { title: 'Hide / show', onclick: e => { e.stopPropagation(); L.hidden = !L.hidden; buildLayers(); render(); commit(); } }, L.hidden ? '🙈' : '👁'),
        h('button', { title: 'Lock', onclick: e => { e.stopPropagation(); L.locked = !L.locked; buildLayers(); commit(); } }, L.locked ? '🔒' : '🔓'),
        h('button', { title: 'Up', onclick: e => { e.stopPropagation(); moveZ(L.id, 1); } }, '▲'), h('button', { title: 'Down', onclick: e => { e.stopPropagation(); moveZ(L.id, -1); } }, '▼'));
      lst.append(row);
    }
    P.append(lst);
  }

  /* ---------- background / metadata / media / export panes ---------- */
  function buildBg() {
    const B = $('#pBg'); B.innerHTML = '';
    const bg = doc.bg;
    B.append(sec('Canvas background', sel_(doc, 'bg.type', 'Type', [['solid', 'Solid'], ['gradient', 'Gradient'], ['image', 'Image']], true), color(doc, 'bg.c1', 'Colour 1'),
      bg.type === 'gradient' ? [color(doc, 'bg.c2', 'Colour 2'), num(doc, 'bg.angle', 'Angle', 0, 360, 1, { range: true })] : null,
      bg.type === 'image' ? h('div', {}, fileBtn('Choose background image', 'image/*', async f => { const r = await readImage(f); doc.bg.src = r.src; render(); commit(); }), h('div', { class: 'hint' }, 'Tip: for a movable photo use "+ Image" instead.')) : null));
    B.append(sec('Finish (whole card & video)', num(doc, 'fx.vignette', 'Vignette', 0, .9, .02, { range: true }), num(doc, 'fx.grain', 'Film grain', 0, .8, .02, { range: true }), num(doc, 'fx.br', 'Brightness', .6, 1.5, .02, { range: true, def: 1 }), num(doc, 'fx.ct', 'Contrast', .6, 1.6, .02, { range: true, def: 1 }), num(doc, 'fx.sat', 'Saturation', 0, 2, .02, { range: true, def: 1 }),
      h('div', { class: 'grid2' }, h('button', { onclick: () => { doc.fx = { vignette: .3, grain: .08, br: 1.02, ct: 1.08, sat: 1.1 }; buildBg(); render(); commit(); } }, '✨ Cinematic'), h('button', { onclick: () => { doc.fx = { vignette: 0, grain: 0, br: 1, ct: 1, sat: 1 }; buildBg(); render(); commit(); } }, 'None')),
      h('div', { class: 'hint' }, 'Vignette, grain and colour grade are baked into PNG/JPG and every video frame, so photos look less flat.')));
    B.append(sec('Quick colours', h('div', { class: 'grid4' }, ['#ffffff', '#111111', '#1d4ed8', '#ef2b2d', '#ffd400', '#22c55e', '#7c3aed', '#fb923c'].map(c => h('button', { style: `background:${c};height:30px`, onclick: () => { doc.bg.type = 'solid'; doc.bg.c1 = c; buildBg(); render(); commit(); } })))));
  }
  function keywordsFromText() {
    const txt = doc.layers.filter(l => l.type === 'text').map(l => l.text.replace(/\*\*/g, '')).join(' ');
    const stop = new Set('this that with from your have will what when where which their there about into more than then them they were been also just like some very over such only other make made can the and for are but not you all any our out how why who its has had one two'.split(' '));
    const f = {}; (txt.toLowerCase().match(/[\p{L}\p{N}]{4,}/gu) || []).forEach(w => { if (!stop.has(w)) f[w] = (f[w] || 0) + 1; });
    return Object.entries(f).sort((a, b) => b[1] - a[1]).slice(0, 12).map(x => x[0]);
  }
  function buildMeta() {
    const M = $('#pMeta'); M.innerHTML = '';
    const fields = PC.metaFields.map(([k, label]) => (k === 'description' || k === 'keywords') ? txt(doc.meta, k, label, true) : txt(doc.meta, k, label, false));
    M.append(sec('Embedded metadata', h('div', { class: 'hint', style: 'margin-bottom:8px' }, 'PNG and JPG exports carry these fields (XMP + PNG text) so platforms and search can read the author, keywords and source. Videos get a sidecar file with an ffmpeg command to write the same tags into the MP4.'), ...fields,
      h('div', { class: 'grid2' }, h('button', { onclick: autoMeta }, 'Auto-fill from design'), h('button', { onclick: () => { ['title', 'description', 'keywords', 'source', 'location'].forEach(k => doc.meta[k] = ''); buildMeta(); commit(); } }, 'Clear'))));
    M.append(sec('Post text', txt(doc.social, 'caption', 'Caption', true), txt(doc.social, 'hashtags', 'Hashtags', false),
      h('div', { class: 'grid2' }, h('button', { onclick: () => { navigator.clipboard.writeText(fullCaption()); toast('Caption copied'); } }, 'Copy caption'), h('button', { onclick: () => { navigator.clipboard.writeText(doc.social.hashtags || ''); toast('Hashtags copied'); } }, 'Copy hashtags'))));
    const out = h('div', { class: 'kv' });
    M.append(sec('Inspect any file’s metadata', h('div', { class: 'hint', style: 'margin-bottom:8px' }, 'Pick a PNG / JPG to read its embedded info (author, software, dates, keywords) and file details.'),
      fileBtn('Choose file…', 'image/*,video/*', async f => { out.innerHTML = ''; const m = await PC.readMeta(f); Object.entries(m).forEach(([k, v]) => out.append(h('div', {}, k), h('div', {}, String(v)))); }), h('div', { style: 'height:8px' }), out));
  }
  function autoMeta() {
    const ts = doc.layers.filter(l => l.type === 'text'); const big = ts.slice().sort((a, b) => b.size - a.size)[0];
    const t = s => s.replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
    if (!doc.meta.title && big) doc.meta.title = t(big.text);
    if (!doc.meta.description) doc.meta.description = ts.map(l => t(l.text)).filter(Boolean).join('. ').slice(0, 300);
    if (!doc.meta.keywords) doc.meta.keywords = keywordsFromText().join(', ');
    if (!doc.social.hashtags) doc.social.hashtags = keywordsFromText().slice(0, 6).map(w => '#' + w.replace(/\s+/g, '')).join(' ');
    if (!doc.social.caption && big) doc.social.caption = t(big.text);
    buildMeta(); commit(); toast('Metadata filled from your design');
  }
  const fullCaption = () => [doc.social.caption, doc.meta.source ? 'Source: ' + doc.meta.source : '', doc.social.hashtags].filter(Boolean).join('\n\n');

  /* ----- video / music ----- */
  const vlayer = () => doc.layers.find(l => l.type === 'video');
  function setVideo(file) {
    if (media.vurl) URL.revokeObjectURL(media.vurl);
    const v = document.createElement('video'); v.muted = false; v.playsInline = true; v.preload = 'auto'; v.crossOrigin = 'anonymous';
    media.vurl = URL.createObjectURL(file); v.src = media.vurl; media.video = v;
    v.addEventListener('loadeddata', () => { v.currentTime = Math.min(doc.video.start || 0, v.duration || 0); render(); });
    v.addEventListener('seeked', render);
    v.addEventListener('loadedmetadata', () => {
      doc.video.name = file.name; doc.duration = Math.min(120, Math.round(((v.duration || 8) - (doc.video.start || 0)) * 10) / 10) || 8;
      let L = vlayer(); if (!L) { L = { type: 'video', name: 'Video', x: 0, y: 0, w: doc.w, h: doc.h, rot: 0, opacity: 1, fit: 'cover', fx: .5, fy: .5, zoom: 1, radius: 0, mask: 'rect', border: null, shadow: null, filter: { br: 1, ct: 1, sat: 1, blur: 0 }, hue: 215, id: PC.uid() }; doc.layers.unshift(L); }
      preview = true; T = 0; buildAll(); render(); commit(); toast('Video added: ' + file.name);
    });
  }
  function setMusic(file) {
    if (media.murl) URL.revokeObjectURL(media.murl);
    const a = new Audio(); a.preload = 'auto'; media.murl = URL.createObjectURL(file); a.src = media.murl; media.music = a; doc.music.name = file.name; buildMedia(); commit(); toast('Music added: ' + file.name);
  }
  function buildMedia() {
    const M = $('#pMedia'); M.innerHTML = '';
    M.append(sec('Video (placed under all layers)', h('div', { class: 'drop', onclick: e => e.currentTarget.querySelector('input').click() }, doc.video.name ? '🎬 ' + doc.video.name + ' (click to replace)' : '🎬 Click to add a video file',
      h('input', { type: 'file', accept: 'video/*', style: 'display:none', onchange: e => e.target.files[0] && setVideo(e.target.files[0]) })),
      h('div', { style: 'height:8px' }), num(doc.video, 'vol', 'Video volume', 0, 1, .05, { range: true, def: 1 }), num(doc.video, 'start', 'Start at (s)', 0, 600, .1),
      h('div', { class: 'hint' }, 'The video layer is a normal layer: drag, resize, crop with Focus/Zoom, add filters, put text, icons, logos and blur boxes above it.'),
      h('div', { class: 'grid2' }, h('button', { disabled: !vlayer(), onclick: () => { const L = vlayer(); if (L) { L.x = 0; L.y = 0; L.w = doc.w; L.h = doc.h; L.fit = 'cover'; render(); commit(); } } }, 'Fill canvas'), h('button', { onclick: () => { const L = vlayer(); if (L) { select(L.id); $('[data-rt=pProps]').click(); } }, disabled: !vlayer() }, 'Edit video layer'))));
    M.append(sec('Background music', h('div', { class: 'drop', onclick: e => e.currentTarget.querySelector('input').click() }, doc.music.name ? '🎵 ' + doc.music.name + ' (click to replace)' : '🎵 Click to add an audio file (mp3, wav, m4a)',
      h('input', { type: 'file', accept: 'audio/*', style: 'display:none', onchange: e => e.target.files[0] && setMusic(e.target.files[0]) })),
      h('div', { style: 'height:8px' }), num(doc.music, 'vol', 'Music volume', 0, 1, .05, { range: true, def: .8 }), num(doc.music, 'offset', 'Start in song (s)', 0, 600, .5),
      h('div', { class: 'hint' }, 'Use music you own or have a licence for. Platforms mute or strike unlicensed tracks.')));
    M.append(sec('Timing', num(doc, 'duration', 'Length (s)', 1, 180, .5), h('div', { class: 'hint' }, 'Image cards become videos too: set the length, add entrance animations and music, then export video.'),
      sel_(doc.video, 'fps', 'Frame rate', [['30', '30 fps'], ['24', '24 fps'], ['60', '60 fps']])));
  }
  let sizeSelV = '1', fmtV = 'png';
  function buildExport() {
    const X = $('#pExport'); X.innerHTML = '';
    const sc = h('select', {}, [['1', '1x'], ['1.5', '1.5x'], ['2', '2x (sharper)']].map(o => h('option', { value: o[0] }, o[1]))); sc.value = sizeSelV; sc.onchange = () => sizeSelV = sc.value;
    const fm = h('select', {}, [['png', 'PNG (best quality)'], ['jpg', 'JPG (smaller)']].map(o => h('option', { value: o[0] }, o[1]))); fm.value = fmtV; fm.onchange = () => fmtV = fm.value;
    X.append(sec('Image', h('div', { class: 'row' }, h('label', {}, 'Format'), fm), h('div', { class: 'row' }, h('label', {}, 'Scale'), sc), h('button', { class: 'pri', style: 'width:100%', onclick: () => exportImage(fmtV, +sc.value) }, '⬇ Download image'), h('div', { class: 'hint', style: 'margin-top:6px' }, 'Metadata from the Metadata tab is embedded in the file.')));
    X.append(sec('Video', h('div', { class: 'hint', style: 'margin-bottom:8px' }, 'Records the canvas (with video, animations and music) in real time. Length is set in the Video & music tab.'), h('button', { class: 'pri', id: 'vexp', style: 'width:100%', onclick: exportVideo }, '● Export video'), h('div', { class: 'hint', style: 'margin-top:6px' }, 'Chrome / Edge give MP4 or WebM. A sidecar .json carries the metadata and an ffmpeg command to write MP4 tags.')));
    X.append(sec('Publish bundle', h('div', { class: 'hint', style: 'margin-bottom:8px' }, 'Downloads the image plus a .json (caption, hashtags, source link, metadata, template ID) ready for your posting routine.'), h('button', { style: 'width:100%', onclick: exportBundle }, '📦 Image + caption bundle')));
  }
  const dl = (blob, name) => { const a = h('a', { href: URL.createObjectURL(blob), download: name }); document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000); };
  const baseName = () => `${TPL.id}-${PC.slug(doc.meta.title || TPL.slug)}`;
  async function renderBlob(fmt, scale) {
    await loadFonts(); await (document.fonts.ready || 0);
    const c = document.createElement('canvas'); c.width = Math.round(doc.w * scale); c.height = Math.round(doc.h * scale);
    PC.drawDoc(c.getContext('2d'), doc, { scale, editor: false, t: preview ? T : null, video: media.video });
    const blob = await new Promise(r => c.toBlob(r, fmt === 'jpg' ? 'image/jpeg' : 'image/png', .95));
    const meta = Object.assign({}, doc.meta); return fmt === 'jpg' ? PC.jpgWithMeta(blob, meta) : PC.pngWithMeta(blob, meta);
  }
  async function exportImage(fmt, scale) { const b = await renderBlob(fmt, scale); dl(b, baseName() + '.' + fmt); toast('Image exported with metadata'); }
  function sidecar(file, extra) {
    const m = doc.meta, esc = s => String(s || '').replace(/"/g, '\\"');
    return Object.assign({
      id: TPL.id, template: TPL.name, palette: TPL.palettes[doc.palette].name, file, size: [doc.w, doc.h], created: new Date().toISOString(), metadata: m, caption: doc.social.caption, hashtags: doc.social.hashtags, source: m.source, fullCaption: fullCaption(),
      ffmpeg: `ffmpeg -i "${file}" -c:v libx264 -pix_fmt yuv420p -c:a aac -movflags +faststart -metadata title="${esc(m.title)}" -metadata artist="${esc(m.author)}" -metadata comment="${esc(m.description)}" -metadata description="${esc(m.description)}" -metadata copyright="${esc(m.copyright)}" -metadata encoded_by="${esc(m.editor || m.software)}" "${file.replace(/\.\w+$/, '')}-tagged.mp4"`
    }, extra || {});
  }
  async function exportBundle() {
    const b = await renderBlob(fmtV, +sizeSelV || 1), name = baseName() + '.' + fmtV;
    dl(b, name); setTimeout(() => dl(new Blob([JSON.stringify(sidecar(name), null, 2)], { type: 'application/json' }), baseName() + '.post.json'), 400);
    toast('Bundle downloaded');
  }

  /* ---------- audio graph + playback ---------- */
  let actx = null, dest = null, vGain = null, mGain = null, monitor = null;
  function audioGraph() {
    if (!actx) { actx = new (window.AudioContext || window.webkitAudioContext)(); dest = actx.createMediaStreamDestination(); monitor = actx.createGain(); monitor.connect(actx.destination); }
    if (actx.state === 'suspended') actx.resume();
    const wire = (el, key) => { if (!el) return null; if (!el._node) { el._node = actx.createMediaElementSource(el); el._gain = actx.createGain(); el._node.connect(el._gain); el._gain.connect(dest); el._gain.connect(monitor); } return el._gain; };
    vGain = wire(media.video); mGain = wire(media.music);
    if (vGain) vGain.gain.value = doc.video.vol == null ? 1 : doc.video.vol; if (mGain) mGain.gain.value = doc.music.vol == null ? .8 : doc.music.vol;
    monitor.gain.value = exporting ? 0 : 1;
  }
  function play() {
    if (playing) return; preview = true; playing = true; if (T >= doc.duration - .05) T = 0;
    audioGraph(); wall = performance.now() - T * 1000;
    const v = media.video, m = media.music;
    if (v) { v.currentTime = (doc.video.start || 0) + T; v.play().catch(() => 0); }
    if (m) { m.currentTime = (doc.music.offset || 0) + T; m.play().catch(() => 0); }
    $('#tPlay').textContent = '⏸'; tick();
  }
  function pause() { playing = false; cancelAnimationFrame(raf); [media.video, media.music].forEach(e => e && e.pause()); $('#tPlay').textContent = '▶'; }
  function tick() {
    if (!playing) return;
    T = (performance.now() - wall) / 1000;
    const v = media.video; if (v && v.ended && doc.video.loop !== false) { v.currentTime = doc.video.start || 0; v.play().catch(() => 0); }
    if (T >= doc.duration) { T = doc.duration; draw(); syncTl(); if (exporting) finishVideo(); else pause(); return; }
    draw(); syncTl(); raf = requestAnimationFrame(tick);
  }
  function syncTl() { $('#tScrub').max = doc.duration; $('#tScrub').value = T; $('#tTime').textContent = T.toFixed(1) + ' / ' + (+doc.duration).toFixed(1) + ' s'; }
  let rec = null, chunks = [], recMime = '';
  async function exportVideo() {
    if (exporting) return;
    await loadFonts();
    const L = vlayer(); if (L && !media.video) { toast('Re-add your video file first (videos are not stored in the project).'); return; }
    if (typeof MediaRecorder === 'undefined') { toast('This browser cannot record video. Use Chrome or Edge.'); return; }
    pause(); exporting = true; sel = null; buildLayers(); buildProps(); T = 0; preview = true; overlay();
    audioGraph(); const stream = canvas.captureStream(+(doc.video.fps || 30));
    if ((media.video && !media.video.muted) || media.music) dest.stream.getAudioTracks().forEach(t => stream.addTrack(t));
    const mimes = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
    recMime = mimes.find(m => MediaRecorder.isTypeSupported(m)) || '';
    try { rec = new MediaRecorder(stream, { mimeType: recMime, videoBitsPerSecond: 9e6 }); } catch (e) { exporting = false; toast('Could not start the recorder: ' + e.message); return; }
    chunks = []; rec.ondataavailable = e => e.data && e.data.size && chunks.push(e.data);
    rec.onstop = () => {
      const ext = /mp4/.test(recMime) ? 'mp4' : 'webm', name = baseName() + '.' + ext, blob = new Blob(chunks, { type: recMime || 'video/webm' });
      dl(blob, name); setTimeout(() => dl(new Blob([JSON.stringify(sidecar(name, { duration: doc.duration, music: doc.music.name, video: doc.video.name }), null, 2)], { type: 'application/json' }), baseName() + '.post.json'), 500);
      exporting = false; preview = false; T = 0; render(); $('#vexp').textContent = '● Export video'; toast('Video exported (' + ext.toUpperCase() + ') + sidecar .json');
    };
    monitor.gain.value = 0; rec.start(250); $('#vexp').textContent = 'Recording… ' + doc.duration + ' s'; play();
  }
  function finishVideo() { pause(); setTimeout(() => rec && rec.state !== 'inactive' && rec.stop(), 300); }

  /* ---------- project save/open ---------- */
  function saveProject() { dl(new Blob([snap()], { type: 'application/json' }), baseName() + '.pcs.json'); toast('Project saved'); }
  function openProject(f) { const fr = new FileReader(); fr.onload = () => { try { const d = JSON.parse(fr.result); if (!d.layers || !d.w) throw 0; doc = d; sel = null; sizeCanvas(); fit(); buildAll(); render(); commit(); toast('Project opened'); } catch (e) { toast('That is not a PhotoCard project file'); } }; fr.readAsText(f); }

  /* ---------- UI wiring ---------- */
  function syncUndo() { $('#undo').disabled = hist.length < 2; $('#redo').disabled = !redoS.length; }
  function tabs(rootSel, activate) {
    const root = $(rootSel);
    root.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
      root.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
      const id = b.dataset.lt || b.dataset.rt; root.parentElement.querySelectorAll('.pane').forEach(p => p.classList.toggle('on', p.id === id));
    }));
  }
  function buildAll() { buildAdd(); buildLayers(); buildProps(); buildBg(); buildMeta(); buildMedia(); buildExport(); syncUndo(); syncTl(); }
  function init() {
    $('#tplId').textContent = TPL.id; $('#tplName').textContent = TPL.name; document.title = TPL.id + ' · ' + TPL.name + ' · PhotoCard Studio';
    tabs('#leftTabs'); tabs('#rightTabs');
    $('#undo').onclick = undo; $('#redo').onclick = redo;
    $('#zin').onclick = () => { zoom = Math.min(4, zoom * 1.2); applyZoom(); }; $('#zout').onclick = () => { zoom = Math.max(.1, zoom / 1.2); applyZoom(); }; $('#zfit').onclick = fit;
    $('#exportTop').onclick = () => $('[data-rt=pExport]').click();
    $('#tPlay').onclick = () => playing ? pause() : play();
    $('#tStop').onclick = () => { pause(); preview = false; T = 0; syncTl(); render(); };
    $('#tScrub').addEventListener('input', e => { pause(); preview = true; T = +e.target.value; const v = media.video; if (v) v.currentTime = (doc.video.start || 0) + T; syncTl(); render(); });
    window.addEventListener('resize', () => { fit(); });
    sizeCanvas(); buildAll(); fit(); render(); loadFonts();
    wrap.addEventListener('dragover', e => e.preventDefault());
    wrap.addEventListener('drop', e => { e.preventDefault(); [...e.dataTransfer.files].forEach(f => f.type.startsWith('image/') ? addImageFile(f) : f.type.startsWith('video/') ? setVideo(f) : f.type.startsWith('audio/') ? setMusic(f) : 0); });
    window.addEventListener('paste', e => { if (/input|textarea/i.test((e.target.tagName || ''))) return; [...(e.clipboardData ? e.clipboardData.files : [])].forEach(f => f.type.startsWith('image/') && addImageFile(f)); });
    window.addEventListener('keydown', e => {
      if (/input|textarea|select/i.test(e.target.tagName)) return;
      const k = e.key.toLowerCase(), L = cur(), ctrl = e.ctrlKey || e.metaKey;
      if (ctrl && k === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); }
      else if (ctrl && k === 'y') { e.preventDefault(); redo(); }
      else if (ctrl && k === 'd' && L) { e.preventDefault(); dupLayer(L.id); }
      else if ((k === 'delete' || k === 'backspace') && L) { e.preventDefault(); delLayer(L.id); }
      else if (k === 'escape') select(null);
      else if (k === ' ' && !L) { e.preventDefault(); playing ? pause() : play(); }
      else if (L && k.startsWith('arrow')) { e.preventDefault(); const d = e.shiftKey ? 10 : 1; if (k === 'arrowleft') L.x -= d; if (k === 'arrowright') L.x += d; if (k === 'arrowup') L.y -= d; if (k === 'arrowdown') L.y += d; render(); syncPropsValues(); sched(); }
      else if (L && k === ']') moveZ(L.id, 1); else if (L && k === '[') moveZ(L.id, -1);
    });
    save();
  }
  window.addEventListener('DOMContentLoaded', init);
  window.PCS = { get doc() { return doc; }, select, addLayer, mk, render };
})();
