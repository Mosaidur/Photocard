/* PhotoCard Studio - rendering engine (canvas). One renderer is used by the editor preview,
   the gallery thumbnails, PNG/JPG export and video recording, so what you see is what you export. */
(function (g) {
  const PC = {};
  PC.uid = () => Math.random().toString(36).slice(2, 9);
  PC.clone = o => JSON.parse(JSON.stringify(o));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  PC.clamp = clamp;

  /* ---------- icon set (24x24 paths) ---------- */
  PC.ICONS = {
    star: 'M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z',
    heart: 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z',
    check: 'M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z',
    close: 'M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z',
    plus: 'M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z',
    play: 'M8 5v14l11-7z',
    arrow: 'M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8z',
    home: 'M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z',
    mail: 'M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z',
    pin: 'M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z',
    phone: 'M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z',
    search: 'M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z',
    bell: 'M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z',
    like: 'M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z',
    share: 'M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92 1.61 0 2.92-1.31 2.92-2.92s-1.31-2.92-2.92-2.92z',
    bookmark: 'M17 3H7c-1.1 0-1.99.9-1.99 2L5 21l7-3 7 3V5c0-1.1-.9-2-2-2z',
    lock: 'M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zM9 8V6c0-1.66 1.34-3 3-3s3 1.34 3 3v2H9z',
    info: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z',
    calendar: 'M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11z',
    bolt: 'M7 2v11h3v9l7-12h-4l4-8z',
    music: 'M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z',
    verified: 'M23 12l-2.44-2.78.34-3.68-3.61-.82-1.89-3.18L12 3 8.6 1.54 6.71 4.72l-3.61.81.34 3.68L1 12l2.44 2.78-.34 3.69 3.61.82 1.89 3.18L12 21l3.4 1.46 1.89-3.18 3.61-.82-.34-3.68L23 12zm-12.91 4.72l-3.8-3.81 1.48-1.48 2.32 2.33 5.85-5.87 1.48 1.48-7.33 7.35z',
    cap: 'M5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82zM12 3L1 9l11 6 9-4.91V17h2V9L12 3z',
    book: 'M18 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 4h5v8l-2.5-1.5L6 12V4z',
    briefcase: 'M20 6h-4V4c0-1.11-.89-2-2-2h-4c-1.11 0-2 .89-2 2v2H4c-1.11 0-1.99.89-1.99 2L2 19c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zm-6 0h-4V4h4v2z',
    eye: 'M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z',
    quote: 'M6 17h3l2-4V7H5v6h3zm8 0h3l2-4V7h-6v6h3z',
    chat: 'M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z',
    chip: 'M15 9H9v6h6V9zm-2 4h-2v-2h2v2zm8-2V9h-2V7c0-1.1-.9-2-2-2h-2V3h-2v2h-2V3H9v2H7c-1.1 0-2 .9-2 2v2H3v2h2v2H3v2h2v2c0 1.1.9 2 2 2h2v2h2v-2h2v2h2v-2h2c1.1 0 2-.9 2-2v-2h2v-2h-2v-2h2zm-4 6H7V7h10v10z',
    globe: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z',
    trophy: 'M19 5h-2V3H7v2H5c-1.1 0-2 .9-2 2v1c0 2.55 1.92 4.63 4.39 4.94.63 1.5 1.98 2.63 3.61 2.96V19H7v2h10v-2h-4v-3.1c1.63-.33 2.98-1.46 3.61-2.96C19.08 12.63 21 10.55 21 8V7c0-1.1-.9-2-2-2zM5 8V7h2v3.82C5.84 10.4 5 9.3 5 8zm14 0c0 1.3-.84 2.4-2 2.82V7h2v1z',
    clock: 'M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z',
    link: 'M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z',
    mic: 'M12 14c1.66 0 2.99-1.34 2.99-3L15 5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z',
    fire: 'M13.5.67s.74 2.65.74 4.8c0 2.06-1.35 3.73-3.41 3.73-2.07 0-3.63-1.67-3.63-3.73l.03-.36C5.21 7.51 4 10.62 4 14c0 4.42 3.58 8 8 8s8-3.58 8-8C20 8.61 17.41 3.8 13.5.67zM11.71 19c-1.78 0-3.22-1.4-3.22-3.14 0-1.62 1.05-2.76 2.81-3.12 1.77-.36 3.6-1.21 4.62-2.58.39 1.29.59 2.65.59 4.04 0 2.65-2.15 4.8-4.8 4.8z'
  };
  PC.ICON_NAMES = Object.keys(PC.ICONS);
  const pathCache = {};
  const iconPath = n => pathCache[n] || (pathCache[n] = new Path2D(PC.ICONS[n] || PC.ICONS.star));

  PC.FONTS = ['Poppins', 'Inter', 'Montserrat', 'Roboto Condensed', 'Oswald', 'Anton', 'Bebas Neue', 'Archivo Black', 'Playfair Display', 'Merriweather', 'Lora', 'Caveat', 'Noto Sans Bengali', 'Hind Siliguri', 'Arial', 'Georgia', 'Impact'];

  /* ---------- image cache ---------- */
  const imgs = new Map();
  PC.onAsset = () => { };
  PC.getImg = src => {
    if (!src) return null;
    let e = imgs.get(src);
    if (!e) {
      const im = new Image();
      if (/^https?:/.test(src)) im.crossOrigin = 'anonymous';
      e = { im, ok: false };
      im.onload = () => { e.ok = true; PC.onAsset(); };
      im.onerror = () => { e.err = true; };
      im.src = src;
      imgs.set(src, e);
    }
    return e.ok ? e.im : null;
  };

  /* ---------- text layout ---------- */
  const mc = document.createElement('canvas').getContext('2d');
  PC.fontStr = L => `${L.italic ? 'italic ' : ''}${L.weight || 400} ${L.size}px "${L.font}", "Noto Sans Bengali", sans-serif`;
  PC.layout = function (L, ctx) {
    ctx = ctx || mc;
    ctx.font = PC.fontStr(L);
    ctx.letterSpacing = (L.ls || 0) + 'px';
    const raw = L.text || '';
    let plain = '', flags = [], on = false;
    for (let i = 0; i < raw.length; i++) {
      if (raw[i] === '*' && raw[i + 1] === '*') { on = !on; i++; continue; }
      plain += raw[i]; flags.push(on);
    }
    if (L.caps) { const up = plain.toUpperCase(); if (up.length === plain.length) plain = up; }
    const low = plain.toLowerCase();
    if (L.hl && L.hl.words) {
      L.hl.words.split(',').map(s => s.trim().toLowerCase()).filter(Boolean).forEach(wd => {
        let i = -1; while ((i = low.indexOf(wd, i + 1)) > -1) for (let k = i; k < i + wd.length; k++) flags[k] = true;
      });
    }
    const pad = L.pill && L.pill.on ? (L.pill.pad || 0) : 0;
    const maxW = Math.max(20, L.w - 2 * pad);
    const lines = [];
    let off = 0;
    plain.split('\n').forEach(par => {
      const toks = [];
      const re = /\S+|\s+/g; let m;
      while ((m = re.exec(par))) toks.push({ s: m[0], hl: !!flags[off + m.index], ws: /^\s/.test(m[0]) });
      let cur = { toks: [], w: 0 };
      const push = () => {
        while (cur.toks.length && cur.toks[cur.toks.length - 1].ws) { cur.w -= cur.toks.pop().w; }
        lines.push(cur); cur = { toks: [], w: 0 };
      };
      toks.forEach(t => {
        t.w = ctx.measureText(t.s).width;
        if (t.ws) { if (cur.toks.length) { cur.toks.push(t); cur.w += t.w; } return; }
        if (cur.toks.length && cur.w + t.w > maxW) push();
        cur.toks.push(t); cur.w += t.w;
      });
      push();
      off += par.length + 1;
    });
    const lineH = L.size * (L.lh || 1.2);
    let maxLine = 0; lines.forEach(l => { if (l.w > maxLine) maxLine = l.w; });
    return { lines, lineH, height: lines.length * lineH, maxLine, pad };
  };

  const rrect = (ctx, x, y, w, h, r) => {
    r = Math.max(0, Math.min(r || 0, w / 2, h / 2));
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h);
  };
  const lgrad = (ctx, x, y, w, h, f) => {
    const a = (f.angle || 0) * Math.PI / 180, sx = Math.sin(a), sy = -Math.cos(a);
    const len = (Math.abs(w * sx) + Math.abs(h * sy)) / 2, cx = x + w / 2, cy = y + h / 2;
    const gr = ctx.createLinearGradient(cx - sx * len, cy - sy * len, cx + sx * len, cy + sy * len);
    gr.addColorStop(0, f.c1); gr.addColorStop(1, f.c2); return gr;
  };
  const fillStyle = (ctx, f, w, h) => (f && f.type === 'linear') ? lgrad(ctx, 0, 0, w, h, f) : (f && f.c1) || 'transparent';

  function drawText(ctx, L, o) {
    const lay = PC.layout(L, ctx);
    ctx.font = PC.fontStr(L); ctx.letterSpacing = (L.ls || 0) + 'px'; ctx.textBaseline = 'middle';
    const pad = lay.pad, pill = L.pill && L.pill.on ? L.pill : null;
    const hl = L.hl || {};
    let bx = 0, bw = L.w;
    if (pill && pill.fit !== 'box') {
      bw = lay.maxLine + 2 * pad;
      bx = L.align === 'center' ? (L.w - bw) / 2 : L.align === 'right' ? L.w - bw : 0;
    }
    if (pill) { ctx.fillStyle = pill.c; rrect(ctx, bx, 0, bw, lay.height + 2 * pad, pill.r || 0); ctx.fill(); }
    const inner0 = bx + pad, innerW = bw - 2 * pad;
    lay.lines.forEach((ln, i) => {
      const cy = pad + i * lay.lineH + lay.lineH / 2;
      let x = L.align === 'center' ? inner0 + (innerW - ln.w) / 2 : L.align === 'right' ? inner0 + innerW - ln.w : inner0;
      ln.toks.forEach(t => {
        let col = L.color;
        if (t.hl && hl.mode === 'marker') {
          const hp = hl.pad == null ? 8 : hl.pad;
          ctx.save(); ctx.shadowColor = 'transparent';
          ctx.fillStyle = hl.c; rrect(ctx, x - hp, cy - lay.lineH * 0.46, t.w + 2 * hp, lay.lineH * 0.92, hl.r == null ? 6 : hl.r); ctx.fill(); ctx.restore();
          col = hl.tc || '#111';
        } else if (t.hl && hl.mode === 'underline') {
          ctx.save(); ctx.shadowColor = 'transparent'; ctx.fillStyle = hl.c; ctx.fillRect(x, cy + L.size * 0.38, t.w, Math.max(3, L.size * 0.1)); ctx.restore();
        } else if (t.hl) col = hl.c || L.color;
        if (L.stroke && L.stroke.w > 0) { ctx.save(); ctx.lineWidth = L.stroke.w * 2; ctx.strokeStyle = L.stroke.c; ctx.lineJoin = 'round'; ctx.strokeText(t.s, x, cy); ctx.restore(); }
        if (L.shadow && L.shadow.on) { ctx.shadowColor = L.shadow.c; ctx.shadowBlur = L.shadow.blur; ctx.shadowOffsetX = L.shadow.x; ctx.shadowOffsetY = L.shadow.y; }
        ctx.fillStyle = col; ctx.fillText(t.s, x, cy);
        ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 0;
        x += t.w;
      });
    });
    L.h = lay.height + 2 * pad;
    ctx.letterSpacing = '0px';
  }

  /* ---------- sample "photo" used when a picture slot is empty ---------- */
  function sample(ctx, w, h, hue, label, o) {
    hue = hue == null ? 210 : hue;
    const g1 = ctx.createLinearGradient(0, 0, w, h);
    g1.addColorStop(0, `hsl(${hue},55%,34%)`); g1.addColorStop(1, `hsl(${(hue + 40) % 360},60%,16%)`);
    ctx.fillStyle = g1; ctx.fillRect(0, 0, w, h);
    const R = Math.max(w, h);
    [[.2, .25, .5, .18], [.8, .7, .55, .14], [.55, .15, .3, .1]].forEach(([a, b, c, al]) => {
      const rg = ctx.createRadialGradient(w * a, h * b, 0, w * a, h * b, R * c);
      rg.addColorStop(0, `hsla(${(hue + 30) % 360},80%,70%,${al})`); rg.addColorStop(1, 'transparent');
      ctx.fillStyle = rg; ctx.fillRect(0, 0, w, h);
    });
    if (o && o.editor && label) {
      ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.font = `600 ${Math.max(14, Math.min(w, h) / 14)}px Poppins, sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, w / 2, h / 2); ctx.textAlign = 'left';
    }
  }

  function drawMedia(ctx, L, o, src) {
    const w = L.w, h = L.h;
    const f = L.filter || {};
    const fl = `brightness(${f.br == null ? 1 : f.br}) contrast(${f.ct == null ? 1 : f.ct}) saturate(${f.sat == null ? 1 : f.sat}) blur(${(f.blur || 0) * (o.scale || 1)}px)`;
    const r = L.mask === 'circle' ? Math.min(w, h) / 2 : (L.radius || 0);
    if (L.shadow && L.shadow.on) {
      ctx.save(); ctx.shadowColor = L.shadow.c; ctx.shadowBlur = L.shadow.blur; ctx.shadowOffsetX = L.shadow.x; ctx.shadowOffsetY = L.shadow.y;
      ctx.fillStyle = '#000'; rrect(ctx, 0, 0, w, h, r); ctx.fill(); ctx.restore();
    }
    ctx.save();
    rrect(ctx, 0, 0, w, h, r); ctx.clip();
    if (!src) sample(ctx, w, h, L.hue, L.type === 'video' ? 'Add a video (Video tab)' : 'Replace image →', o);
    else {
      const sw = src.videoWidth || src.naturalWidth || src.width, sh = src.videoHeight || src.naturalHeight || src.height;
      const z = L.zoom || 1;
      let s = (L.fit === 'contain') ? Math.min(w / sw, h / sh) : Math.max(w / sw, h / sh);
      s *= z;
      const dw = sw * s, dh = sh * s;
      const fx = L.fx == null ? .5 : L.fx, fy = L.fy == null ? .5 : L.fy;
      const dx = (w - dw) * fx, dy = (h - dh) * fy;
      ctx.filter = fl;
      ctx.drawImage(src, dx, dy, dw, dh);
      ctx.filter = 'none';
    }
    ctx.restore();
    if (L.border && L.border.w > 0) { ctx.strokeStyle = L.border.c; ctx.lineWidth = L.border.w; rrect(ctx, L.border.w / 2, L.border.w / 2, w - L.border.w, h - L.border.w, r); ctx.stroke(); }
  }

  function drawShape(ctx, L) {
    const w = L.w, h = L.h;
    ctx.save();
    if (L.shadow && L.shadow.on) { ctx.shadowColor = L.shadow.c; ctx.shadowBlur = L.shadow.blur; ctx.shadowOffsetX = L.shadow.x; ctx.shadowOffsetY = L.shadow.y; }
    const fs = fillStyle(ctx, L.fill, w, h);
    const path = () => {
      ctx.beginPath();
      if (L.shape === 'ellipse') ctx.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
      else if (L.shape === 'triangle') { ctx.moveTo(w / 2, 0); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath(); }
      else if (L.shape === 'star') {
        for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? .4 : 1; const px = w / 2 + Math.cos(a) * w / 2 * rr, py = h / 2 + Math.sin(a) * h / 2 * rr; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
        ctx.closePath();
      } else if (L.shape === 'line') { ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2); }
      else rrect(ctx, 0, 0, w, h, L.radius || 0);
    };
    if (L.shape !== 'line') { path(); ctx.fillStyle = fs; ctx.fill(); }
    ctx.shadowColor = 'transparent';
    if (L.stroke && L.stroke.w > 0) { path(); ctx.lineWidth = L.stroke.w; ctx.strokeStyle = L.stroke.c; ctx.lineCap = 'round'; ctx.stroke(); }
    else if (L.shape === 'line') { path(); ctx.lineWidth = Math.max(2, h); ctx.strokeStyle = (L.fill && L.fill.c1) || '#fff'; ctx.lineCap = 'round'; ctx.stroke(); }
    ctx.restore();
  }

  function drawIcon(ctx, L) {
    const w = L.w, h = L.h;
    if (L.bg && L.bg.on) { ctx.fillStyle = L.bg.c; rrect(ctx, 0, 0, w, h, L.bg.r == null ? Math.min(w, h) / 2 : L.bg.r); ctx.fill(); }
    const pad = L.bg && L.bg.on ? Math.min(w, h) * .22 : 0;
    ctx.save(); ctx.translate(pad, pad); ctx.scale((w - 2 * pad) / 24, (h - 2 * pad) / 24);
    if (L.shadow && L.shadow.on) { ctx.shadowColor = L.shadow.c; ctx.shadowBlur = L.shadow.blur; ctx.shadowOffsetX = L.shadow.x; ctx.shadowOffsetY = L.shadow.y; }
    ctx.fillStyle = L.color; ctx.fill(iconPath(L.icon));
    ctx.restore();
  }

  function blurRegion(ctx, L, o) {
    const s = o.scale || 1, cv = ctx.canvas;
    ctx.save();
    ctx.translate(L.x + L.w / 2, L.y + L.h / 2); ctx.rotate((L.rot || 0) * Math.PI / 180); ctx.translate(-L.w / 2, -L.h / 2);
    ctx.beginPath();
    if (L.shape === 'ellipse') ctx.ellipse(L.w / 2, L.h / 2, L.w / 2, L.h / 2, 0, 0, Math.PI * 2); else rrect(ctx, 0, 0, L.w, L.h, L.radius || 0);
    ctx.clip();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (L.mode === 'pixel') {
      const k = Math.max(4, L.amount || 16) * s;
      const tw = Math.max(1, Math.ceil(cv.width / k)), th = Math.max(1, Math.ceil(cv.height / k));
      const t = PC._tmp || (PC._tmp = document.createElement('canvas')); t.width = tw; t.height = th;
      const tc = t.getContext('2d'); tc.imageSmoothingEnabled = true; tc.clearRect(0, 0, tw, th); tc.drawImage(cv, 0, 0, tw, th);
      ctx.imageSmoothingEnabled = false; ctx.drawImage(t, 0, 0, tw, th, 0, 0, tw * k, th * k); ctx.imageSmoothingEnabled = true;
    } else {
      ctx.filter = `blur(${(L.amount || 18) * s}px)`; ctx.drawImage(cv, 0, 0); ctx.filter = 'none';
    }
    ctx.restore();
  }

  /* ---------- animation ---------- */
  function animState(L, t) {
    const st = { a: 1, dx: 0, dy: 0, sc: 1 };
    const an = L.anim;
    if (!an || !an.type || an.type === 'none' || t == null) return st;
    const p = clamp((t - (an.delay || 0)) / (an.dur || .6));
    const e = 1 - Math.pow(1 - p, 3);
    if (an.type === 'fade') st.a = e;
    else if (an.type === 'slideUp') { st.a = e; st.dy = (1 - e) * 80; }
    else if (an.type === 'slideDown') { st.a = e; st.dy = -(1 - e) * 80; }
    else if (an.type === 'slideLeft') { st.a = e; st.dx = (1 - e) * 120; }
    else if (an.type === 'slideRight') { st.a = e; st.dx = -(1 - e) * 120; }
    else if (an.type === 'zoom') { st.a = e; st.sc = .8 + .2 * e; }
    else if (an.type === 'pop') { const c1 = 1.70158, c3 = c1 + 1; const b = 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2); st.a = clamp(p * 4); st.sc = Math.max(.01, b); }
    return st;
  }

  /* ---------- main draw ---------- */
  PC.drawLayer = function (ctx, L, o) {
    if (L.hidden) return;
    if (L.type === 'blur') {
      const st = animState(L, o.t); if (st.a <= 0) return;
      blurRegion(ctx, L, o); return;
    }
    const st = animState(L, o.t);
    if (st.a <= 0) return;
    ctx.save();
    if (L.type === 'text') { // measure first so the box height is right
      const lay = PC.layout(L, ctx); L.h = lay.height + 2 * lay.pad;
    }
    ctx.translate(L.x + L.w / 2 + st.dx, L.y + L.h / 2 + st.dy);
    ctx.rotate((L.rot || 0) * Math.PI / 180);
    ctx.scale(st.sc, st.sc);
    ctx.translate(-L.w / 2, -L.h / 2);
    ctx.globalAlpha *= (L.opacity == null ? 1 : L.opacity) * st.a;
    if (L.type === 'text') drawText(ctx, L, o);
    else if (L.type === 'image') drawMedia(ctx, L, o, PC.getImg(L.src));
    else if (L.type === 'video') { const v = o.video; drawMedia(ctx, L, o, v && v.readyState >= 2 ? v : null); }
    else if (L.type === 'shape') drawShape(ctx, L);
    else if (L.type === 'icon') drawIcon(ctx, L);
    ctx.restore();
  };

  PC.drawDoc = function (ctx, doc, o) {
    o = o || {};
    const s = o.scale || 1;
    ctx.setTransform(s, 0, 0, s, 0, 0);
    ctx.clearRect(0, 0, doc.w, doc.h);
    const bg = doc.bg || { type: 'solid', c1: '#111' };
    ctx.save();
    if (bg.type === 'image' && PC.getImg(bg.src)) {
      const im = PC.getImg(bg.src), k = Math.max(doc.w / im.naturalWidth, doc.h / im.naturalHeight);
      const dw = im.naturalWidth * k, dh = im.naturalHeight * k;
      ctx.drawImage(im, (doc.w - dw) / 2, (doc.h - dh) / 2, dw, dh);
    } else {
      ctx.fillStyle = bg.type === 'gradient' ? lgrad(ctx, 0, 0, doc.w, doc.h, bg) : (bg.c1 || '#111');
      ctx.fillRect(0, 0, doc.w, doc.h);
    }
    ctx.restore();
    doc.layers.forEach(L => PC.drawLayer(ctx, L, o));
    PC.finish(ctx, doc, o);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  };

  /* ---------- finishing: vignette, film grain, colour grade (applies to the whole card / every video frame) ---------- */
  let grainCv = null;
  PC.finish = function (ctx, doc, o) {
    const fx = doc.fx; if (!fx) return;
    const W = doc.w, H = doc.h;
    if (fx.vignette > 0) {
      const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .25, W / 2, H / 2, Math.hypot(W, H) * .55);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,' + Math.min(.95, fx.vignette) + ')');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
    if (fx.grain > 0) {
      if (!grainCv) {
        grainCv = document.createElement('canvas'); grainCv.width = grainCv.height = 256;
        const gc = grainCv.getContext('2d'), id = gc.createImageData(256, 256);
        for (let i = 0; i < id.data.length; i += 4) { const v = 128 + (Math.random() - .5) * 200; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
        gc.putImageData(id, 0, 0);
      }
      ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = Math.min(1, fx.grain);
      const ox = o && o.t != null ? Math.floor(Math.random() * 256) : 0, oy = o && o.t != null ? Math.floor(Math.random() * 256) : 0;
      ctx.translate(-ox, -oy); ctx.fillStyle = ctx.createPattern(grainCv, 'repeat'); ctx.fillRect(0, 0, W + 256, H + 256);
      ctx.restore();
    }
    if ((fx.br != null && fx.br !== 1) || (fx.ct != null && fx.ct !== 1) || (fx.sat != null && fx.sat !== 1)) {
      const cv = ctx.canvas, t = PC._grade || (PC._grade = document.createElement('canvas'));
      t.width = cv.width; t.height = cv.height; t.getContext('2d').drawImage(cv, 0, 0);
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.filter = 'brightness(' + (fx.br == null ? 1 : fx.br) + ') contrast(' + (fx.ct == null ? 1 : fx.ct) + ') saturate(' + (fx.sat == null ? 1 : fx.sat) + ')';
      ctx.drawImage(t, 0, 0); ctx.filter = 'none'; ctx.restore();
    }
  };

  /* ---------- hit testing (editor) ---------- */
  PC.toLocal = (L, x, y) => {
    const cx = L.x + L.w / 2, cy = L.y + L.h / 2, a = -(L.rot || 0) * Math.PI / 180;
    const dx = x - cx, dy = y - cy;
    return { x: dx * Math.cos(a) - dy * Math.sin(a) + L.w / 2, y: dx * Math.sin(a) + dy * Math.cos(a) + L.h / 2 };
  };
  PC.hit = (doc, x, y) => {
    for (let i = doc.layers.length - 1; i >= 0; i--) {
      const L = doc.layers[i]; if (L.hidden || L.locked) continue;
      const p = PC.toLocal(L, x, y), tol = L.shape === 'line' ? 14 : 0;
      if (p.x >= -tol && p.x <= L.w + tol && p.y >= -tol && p.y <= L.h + tol) return L;
    }
    return null;
  };

  /* ---------- metadata: build + embed (PNG/JPEG) + read ---------- */
  const te = new TextEncoder();
  let crcT;
  const crc32 = bytes => {
    if (!crcT) { crcT = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; crcT[n] = c >>> 0; } }
    let c = 0xFFFFFFFF; for (let i = 0; i < bytes.length; i++) c = crcT[(c ^ bytes[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0;
  };
  const cat = (...a) => { const n = a.reduce((s, x) => s + x.length, 0), o = new Uint8Array(n); let p = 0; a.forEach(x => { o.set(x, p); p += x.length; }); return o; };
  const pngChunk = (type, data) => {
    const t = te.encode(type), out = new Uint8Array(12 + data.length), dv = new DataView(out.buffer);
    dv.setUint32(0, data.length); out.set(t, 4); out.set(data, 8);
    dv.setUint32(8 + data.length, crc32(cat(t, data))); return out;
  };
  const esc = s => String(s == null ? '' : s).replace(/[<>&"']/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' }[c]));
  PC.metaFields = [
    ['title', 'Title'], ['description', 'Description'], ['author', 'Author / creator'], ['editor', 'Editor'], ['publisher', 'Publisher / page'],
    ['copyright', 'Copyright'], ['source', 'Source link'], ['keywords', 'Keywords (comma separated)'], ['language', 'Language'], ['location', 'Location'], ['software', 'Software']
  ];
  PC.buildXMP = m => {
    const kw = String(m.keywords || '').split(',').map(s => s.trim()).filter(Boolean);
    const alt = v => `<rdf:Alt><rdf:li xml:lang="x-default">${esc(v)}</rdf:li></rdf:Alt>`;
    const seq = v => `<rdf:Seq><rdf:li>${esc(v)}</rdf:li></rdf:Seq>`;
    const bag = a => `<rdf:Bag>${a.map(x => `<rdf:li>${esc(x)}</rdf:li>`).join('')}</rdf:Bag>`;
    return `<?xpacket begin="﻿" id="W5M0MpCehiHzreSzNTczkc9d"?><x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:xmp="http://ns.adobe.com/xap/1.0/" xmlns:photoshop="http://ns.adobe.com/photoshop/1.0/">` +
      (m.title ? `<dc:title>${alt(m.title)}</dc:title>` : '') + (m.description ? `<dc:description>${alt(m.description)}</dc:description>` : '') +
      (m.author ? `<dc:creator>${seq(m.author)}</dc:creator>` : '') + (m.editor ? `<dc:contributor>${bag([m.editor])}</dc:contributor>` : '') +
      (m.publisher ? `<dc:publisher>${bag([m.publisher])}</dc:publisher>` : '') + (m.copyright ? `<dc:rights>${alt(m.copyright)}</dc:rights>` : '') +
      (m.source ? `<dc:source>${esc(m.source)}</dc:source>` : '') + (m.language ? `<dc:language>${bag([m.language])}</dc:language>` : '') +
      (kw.length ? `<dc:subject>${bag(kw)}</dc:subject>` : '') + (m.location ? `<photoshop:City>${esc(m.location)}</photoshop:City>` : '') +
      `<xmp:CreatorTool>${esc(m.software || 'PhotoCard Studio')}</xmp:CreatorTool><xmp:CreateDate>${new Date().toISOString()}</xmp:CreateDate></rdf:Description></rdf:RDF></x:xmpmeta><?xpacket end="w"?>`;
  };
  PC.pngWithMeta = async (blob, m) => {
    const src = new Uint8Array(await blob.arrayBuffer());
    const map = [['Title', m.title], ['Author', m.author], ['Description', m.description], ['Copyright', m.copyright], ['Source', m.source], ['Keywords', m.keywords], ['Software', m.software || 'PhotoCard Studio'], ['Creation Time', new Date().toISOString()], ['Comment', m.editor ? 'Edited by ' + m.editor : ''], ['Publisher', m.publisher], ['Location', m.location]];
    const chunks = [];
    map.forEach(([k, v]) => {
      if (!v) return; v = String(v);
      if (/^[\x20-\x7e]*$/.test(v)) chunks.push(pngChunk('tEXt', cat(te.encode(k), new Uint8Array([0]), te.encode(v))));
      else chunks.push(pngChunk('iTXt', cat(te.encode(k), new Uint8Array([0, 0, 0, 0, 0]), te.encode(v))));
    });
    chunks.push(pngChunk('iTXt', cat(te.encode('XML:com.adobe.xmp'), new Uint8Array([0, 0, 0, 0, 0]), te.encode(PC.buildXMP(m)))));
    const cut = 8 + 25; // signature + IHDR
    return new Blob([src.slice(0, cut), ...chunks, src.slice(cut)], { type: 'image/png' });
  };
  PC.jpgWithMeta = async (blob, m) => {
    const src = new Uint8Array(await blob.arrayBuffer());
    if (src[0] !== 0xFF || src[1] !== 0xD8) return blob;
    const hdr = te.encode('http://ns.adobe.com/xap/1.0/\0'), xmp = te.encode(PC.buildXMP(m));
    const len = 2 + hdr.length + xmp.length;
    if (len > 65533) return blob;
    const seg = cat(new Uint8Array([0xFF, 0xE1, len >> 8, len & 255]), hdr, xmp);
    return new Blob([src.slice(0, 2), seg, src.slice(2)], { type: 'image/jpeg' });
  };

  PC.readMeta = async file => {
    const out = { 'File name': file.name, 'File size': (file.size / 1024).toFixed(1) + ' KB', 'File type': file.type || '(unknown)', 'Last modified': new Date(file.lastModified).toString() };
    const buf = new Uint8Array(await file.arrayBuffer()), dec = new TextDecoder('utf-8');
    try {
      const bm = await createImageBitmap(file); out['Dimensions'] = bm.width + ' x ' + bm.height + ' px'; bm.close && bm.close();
    } catch (e) { /* not an image */ }
    if (buf[0] === 0x89 && buf[1] === 0x50) { // PNG
      let p = 8; const dv = new DataView(buf.buffer);
      while (p < buf.length - 8) {
        const len = dv.getUint32(p), type = dec.decode(buf.slice(p + 4, p + 8)), d = buf.slice(p + 8, p + 8 + len);
        if (type === 'tEXt') { const z = d.indexOf(0); out['PNG ' + dec.decode(d.slice(0, z))] = dec.decode(d.slice(z + 1)); }
        else if (type === 'iTXt') { const z = d.indexOf(0); const k = dec.decode(d.slice(0, z)); const t = dec.decode(d.slice(z + 3)).replace(/^\0+/, ''); if (k === 'XML:com.adobe.xmp') { out['XMP'] = (t.match(/<dc:title>[\s\S]*?<rdf:li[^>]*>([^<]*)/) || [])[1] ? 'title: ' + (t.match(/<dc:title>[\s\S]*?<rdf:li[^>]*>([^<]*)/) || [])[1] : 'present (' + t.length + ' chars)'; const ks = [...t.matchAll(/<dc:subject>([\s\S]*?)<\/dc:subject>/g)].map(m => [...m[1].matchAll(/<rdf:li>([^<]*)/g)].map(x => x[1]).join(', ')).join(''); if (ks) out['XMP keywords'] = ks; } else out['PNG ' + k] = t.replace(/^[\0]+/, ''); }
        else if (type === 'tIME') out['PNG time'] = `${dv.getUint16(p + 8)}-${buf[p + 10]}-${buf[p + 11]}`;
        else if (type === 'IDAT') break;
        p += 12 + len;
      }
    } else if (buf[0] === 0xFF && buf[1] === 0xD8) { // JPEG
      let p = 2;
      while (p < buf.length - 4 && buf[p] === 0xFF) {
        const mk = buf[p + 1], len = (buf[p + 2] << 8) | buf[p + 3];
        if (mk === 0xDA) break;
        const d = buf.slice(p + 4, p + 2 + len);
        if (mk === 0xE1) {
          const head = dec.decode(d.slice(0, 29));
          if (head.startsWith('http://ns.adobe.com/xap/1.0/')) {
            const t = dec.decode(d.slice(29)); const ti = t.match(/<dc:title>[\s\S]*?<rdf:li[^>]*>([^<]*)/); if (ti) out['XMP title'] = ti[1];
            const cr = t.match(/<dc:creator>[\s\S]*?<rdf:li[^>]*>([^<]*)/); if (cr) out['XMP creator'] = cr[1];
            const ct = t.match(/<xmp:CreatorTool>([^<]*)/); if (ct) out['XMP tool'] = ct[1];
            const cd = t.match(/<xmp:CreateDate>([^<]*)/); if (cd) out['XMP created'] = cd[1];
            const ks = t.match(/<dc:subject>([\s\S]*?)<\/dc:subject>/); if (ks) out['XMP keywords'] = [...ks[1].matchAll(/<rdf:li>([^<]*)/g)].map(x => x[1]).join(', ');
          } else if (head.startsWith('Exif')) Object.assign(out, exifLite(d.slice(6)));
        }
        p += 2 + len;
      }
    }
    return out;
  };
  function exifLite(t) {
    const out = {}; if (t.length < 8) return out;
    const le = t[0] === 0x49, dv = new DataView(t.buffer, t.byteOffset, t.byteLength);
    const u16 = o => dv.getUint16(o, le), u32 = o => dv.getUint32(o, le);
    const names = { 0x010F: 'EXIF Make', 0x0110: 'EXIF Camera model', 0x0131: 'EXIF Software', 0x0132: 'EXIF Date', 0x013B: 'EXIF Artist', 0x8298: 'EXIF Copyright', 0x010E: 'EXIF Description', 0x9003: 'EXIF Date taken' };
    const readIfd = off => {
      if (off + 2 > t.length) return; const n = u16(off);
      for (let i = 0; i < n; i++) {
        const e = off + 2 + i * 12; if (e + 12 > t.length) break;
        const tag = u16(e), type = u16(e + 2), cnt = u32(e + 4);
        if (tag === 0x8769) readIfd(u32(e + 8));
        else if (names[tag] && type === 2) { const o = cnt > 4 ? u32(e + 8) : e + 8; out[names[tag]] = new TextDecoder().decode(t.slice(o, o + cnt - 1)); }
      }
    };
    try { readIfd(u32(4)); } catch (e) { /* ignore */ }
    return out;
  }

  PC.slug = s => String(s || 'card').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || 'card';
  g.PC = PC;
})(window);
