/*
 * PhotoCard core engine. Every template page calls PhotoCard.init({...}).
 *
 * Markup bindings inside #card:
 *   data-bind="key"        -> textContent = value   (add data-hl="hlKey" to wrap highlight words in <mark>)
 *   data-src="key"         -> <img src>; element hidden when empty
 *   data-bg="key"          -> background-image
 *   data-show="key"        -> hidden unless value is non-empty / checked
 *   data-hide="key"        -> hidden when value is non-empty / checked
 * Field kinds: text, area, image, color, select, check, range
 *   color  -> CSS variable --key on #card
 *   select -> data-key attribute on #card (style variants with .card[data-key="x"])
 *   check  -> data-key="on|off" on #card
 *   range  -> CSS variable --key (with optional unit)
 * Query string prefill (one click):  ?title=Hello&image_url=https://...&dl=1   (dl=1 downloads PNG automatically)
 */
(function () {
  const FONTS = 'https://fonts.googleapis.com/css2?family=Anton&family=Hind+Siliguri:wght@400;600;700&family=Merriweather:wght@400;700;900&family=Noto+Sans+Bengali:wght@400;600;700;800&family=Poppins:wght@400;500;600;700;800&family=Roboto+Condensed:wght@400;700&display=swap';
  const link = document.createElement('link'); link.rel = 'stylesheet'; link.href = FONTS; document.head.appendChild(link);

  const FONT_OPTIONS = [
    ['Poppins', "'Poppins','Noto Sans Bengali',sans-serif"],
    ['Merriweather (serif)', "'Merriweather','Noto Sans Bengali',serif"],
    ['Noto Sans Bengali', "'Noto Sans Bengali','Poppins',sans-serif"],
    ['Hind Siliguri', "'Hind Siliguri','Poppins',sans-serif"],
    ['Anton (condensed)', "'Anton','Noto Sans Bengali',sans-serif"],
    ['Roboto Condensed', "'Roboto Condensed','Noto Sans Bengali',sans-serif"]
  ];

  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  function placeholder(label, c1, c2) {
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='800' height='800'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='${c1 || '#5b6b8c'}'/><stop offset='1' stop-color='${c2 || '#2b3550'}'/></linearGradient></defs><rect width='800' height='800' fill='url(#g)'/><circle cx='400' cy='330' r='120' fill='rgba(255,255,255,.25)'/><rect x='200' y='480' width='400' height='260' rx='130' fill='rgba(255,255,255,.25)'/><text x='400' y='780' font-family='sans-serif' font-size='34' text-anchor='middle' fill='rgba(255,255,255,.7)'>${label || 'IMAGE'}</text></svg>`;
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }
  function logoPlaceholder(text, color) {
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='400' height='120'><text x='0' y='80' font-family='Poppins,Arial' font-weight='800' font-size='72' fill='${color || '#ffffff'}'>${text || 'LOGO'}</text></svg>`;
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }

  function init(cfg) {
    const card = document.getElementById('card');
    const form = document.getElementById('form');
    const scale = document.getElementById('scale');
    const [W, H] = cfg.size || [540, 675];
    card.style.width = W + 'px'; card.style.height = H + 'px';
    document.title = cfg.id + ' · ' + cfg.name;
    document.getElementById('tplId').textContent = cfg.id;
    document.getElementById('tplName').textContent = cfg.name;
    document.getElementById('tplRefs').textContent = (cfg.refs || []).join(', ') || '-';
    const state = {};

    let lastGroup = null;
    const fields = [{ key: 'font', label: 'Headline font', kind: 'select', options: FONT_OPTIONS.map(o => o[0]), default: cfg.font || FONT_OPTIONS[0][0], group: 'Style' }].concat(cfg.fields);
    fields.forEach(f => {
      if (f.group && f.group !== lastGroup) { const g = document.createElement('div'); g.className = 'grp'; g.textContent = f.group; form.appendChild(g); lastGroup = f.group; }
      const wrap = document.createElement('div'); wrap.className = 'f' + (f.kind === 'check' ? ' row' : '');
      const id = 'f_' + f.key;
      const lab = document.createElement('label'); lab.htmlFor = id; lab.textContent = f.label;
      let input;
      const def = f.default !== undefined ? f.default : '';
      if (f.kind === 'area') { input = document.createElement('textarea'); input.value = def; }
      else if (f.kind === 'color') { input = document.createElement('input'); input.type = 'color'; input.value = def || '#000000'; }
      else if (f.kind === 'check') { input = document.createElement('input'); input.type = 'checkbox'; input.checked = !!def; }
      else if (f.kind === 'range') { input = document.createElement('input'); input.type = 'range'; input.min = f.min; input.max = f.max; input.step = f.step || 1; input.value = def; }
      else if (f.kind === 'select') { input = document.createElement('select'); (f.options || []).forEach(o => { const op = document.createElement('option'); const [v, t] = Array.isArray(o) ? o : [o, o]; op.value = v; op.textContent = t; input.appendChild(op); }); input.value = def; }
      else if (f.kind === 'image') {
        input = document.createElement('input'); input.type = 'text'; input.placeholder = 'https://… image URL (or upload)';
        input.value = def === '__ph__' ? '' : def;
        const row = document.createElement('div'); row.className = 'imgrow';
        const up = document.createElement('label'); up.className = 'up'; up.textContent = 'Upload';
        const file = document.createElement('input'); file.type = 'file'; file.accept = 'image/*';
        file.addEventListener('change', () => { const fr = new FileReader(); fr.onload = () => { input.value = fr.result; read(); }; if (file.files[0]) fr.readAsDataURL(file.files[0]); });
        up.appendChild(file); row.appendChild(input); row.appendChild(up);
        input.id = id; wrap.appendChild(lab); wrap.appendChild(row); form.appendChild(wrap); f._input = input;
        input.addEventListener('input', read);
        return;
      } else { input = document.createElement('input'); input.type = 'text'; input.value = def; }
      input.id = id; f._input = input;
      input.addEventListener('input', read); input.addEventListener('change', read);
      if (f.kind === 'check') { wrap.appendChild(input); wrap.appendChild(lab); } else { wrap.appendChild(lab); wrap.appendChild(input); }
      form.appendChild(wrap);
    });

    // query-string prefill
    const q = new URLSearchParams(location.search);
    if (q.has('embed')) document.body.classList.add('embed');
    fields.forEach(f => { if (q.has(f.key)) { const v = q.get(f.key); if (f.kind === 'check') f._input.checked = v === '1' || v === 'true'; else f._input.value = v; } });

    let exporting = false; // placeholders are for the editor only, never baked into the PNG
    function read() {
      fields.forEach(f => {
        let v = f.kind === 'check' ? f._input.checked : f._input.value;
        if (f.kind === 'image' && !v) v = f.default === '__ph__' ? (exporting ? '' : placeholder(f.label, f.c1, f.c2)) : (f.fallback || '');
        state[f.key] = v;
      });
      apply();
    }

    function apply() {
      fields.forEach(f => {
        const v = state[f.key];
        if (f.kind === 'color') card.style.setProperty('--' + f.key, v);
        else if (f.kind === 'range') card.style.setProperty('--' + f.key, v + (f.unit || ''));
        else if (f.kind === 'select') card.dataset[f.key] = v;
        else if (f.kind === 'check') card.dataset[f.key] = v ? 'on' : 'off';
      });
      const fo = FONT_OPTIONS.find(o => o[0] === state.font); if (fo) card.style.setProperty('--font', fo[1]);
      card.querySelectorAll('[data-bind]').forEach(el => {
        const txt = state[el.dataset.bind] || '';
        const hl = el.dataset.hl ? (state[el.dataset.hl] || '').split(',').map(s => s.trim()).filter(Boolean) : [];
        let html = esc(txt);
        hl.sort((a, b) => b.length - a.length).forEach(w => { html = html.replace(new RegExp(reEsc(esc(w)), 'g'), m => '<mark>' + m + '</mark>'); });
        el.innerHTML = html;
        if (el.dataset.empty !== 'keep') el.hidden = !txt;
      });
      card.querySelectorAll('[data-src]').forEach(el => { const v = state[el.dataset.src]; if (v) { el.crossOrigin = 'anonymous'; el.src = v; el.hidden = false; } else el.hidden = true; });
      card.querySelectorAll('[data-bg]').forEach(el => { const v = state[el.dataset.bg]; el.style.backgroundImage = v ? 'url("' + v + '")' : 'none'; });
      card.querySelectorAll('[data-show]').forEach(el => { el.hidden = !state[el.dataset.show]; });
      card.querySelectorAll('[data-hide]').forEach(el => { el.hidden = !!state[el.dataset.hide]; });
      if (cfg.after) cfg.after(state, card);
    }

    // preview scaling
    function fit() {
      const avail = scale.parentElement.clientWidth - (document.body.classList.contains('embed') ? 0 : 48);
      const s = Math.min(1, avail / W);
      scale.style.width = (W * s) + 'px'; scale.style.height = (H * s) + 'px';
      card.style.transformOrigin = 'top left'; card.style.transform = 'scale(' + s + ')';
    }
    window.addEventListener('resize', fit);

    function loadH2C() {
      return new Promise((res, rej) => {
        if (window.html2canvas) return res();
        const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';
        s.onload = res; s.onerror = () => rej(new Error('Could not load html2canvas (needs internet).')); document.head.appendChild(s);
      });
    }
    async function download() {
      await loadH2C();
      const inner = card; const prev = inner.style.transform; inner.style.transform = 'none'; exporting = true; read();
      try {
        if (document.fonts && document.fonts.ready) await document.fonts.ready;
        const canvas = await html2canvas(card, { scale: 1080 / W, useCORS: true, backgroundColor: null, logging: false });
        const a = document.createElement('a'); a.download = cfg.id + '-' + Date.now() + '.png'; a.href = canvas.toDataURL('image/png'); a.click();
      } catch (e) { alert('Export failed: ' + e.message + '\nIf you used an image URL from another site, upload the file instead (browser CORS).'); }
      inner.style.transform = prev; exporting = false; read();
    }
    function json() { const o = {}; fields.forEach(f => { if (f.kind !== 'image' || !String(f._input.value).startsWith('data:')) o[f.key] = f.kind === 'check' ? f._input.checked : f._input.value; }); return o; }

    document.getElementById('btnDl').onclick = download;
    document.getElementById('btnCopy').onclick = () => { navigator.clipboard.writeText(JSON.stringify(json(), null, 1)); alert('Settings copied as JSON'); };
    document.getElementById('btnLoad').onclick = () => { const t = prompt('Paste settings JSON'); if (!t) return; try { const o = JSON.parse(t); fields.forEach(f => { if (f.key in o) { if (f.kind === 'check') f._input.checked = !!o[f.key]; else f._input.value = o[f.key]; } }); read(); } catch (e) { alert('Invalid JSON'); } };

    if (cfg.presets) {
      const wrap = document.createElement('div'); wrap.className = 'f';
      const lab = document.createElement('label'); lab.textContent = 'Brand preset (one-click style)';
      const sel = document.createElement('select');
      sel.innerHTML = '<option value="">— custom —</option>' + Object.keys(cfg.presets).map(n => '<option>' + esc(n) + '</option>').join('');
      sel.addEventListener('change', () => {
        const p = cfg.presets[sel.value]; if (!p) return;
        fields.forEach(f => { if (f.key in p) { if (f.kind === 'check') f._input.checked = !!p[f.key]; else f._input.value = p[f.key]; } });
        read();
      });
      wrap.appendChild(lab); wrap.appendChild(sel); form.insertBefore(wrap, form.firstChild);
      if (q.has('preset')) { sel.value = q.get('preset'); sel.dispatchEvent(new Event('change')); }
    }
    read(); fit();
    window.PhotoCard.state = state;
    if (q.get('dl') === '1') setTimeout(download, 1200);
  }

  window.PhotoCard = { init, placeholder, logoPlaceholder };
})();
