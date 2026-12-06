// Generates codebase/templates/TPL-xx-slug.html (one editor page per template) and codebase/index.html (gallery).
// usage: node codebase/build.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
const here = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const PCT = require('./assets/templates-data.js');

const FONTS = 'family=Poppins:wght@400;500;600;700;800;900&family=Inter:wght@400;500;600;700&family=Montserrat:wght@500;700;800&family=Roboto+Condensed:wght@400;700&family=Oswald:wght@500;700&family=Anton&family=Bebas+Neue&family=Archivo+Black&family=Playfair+Display:ital,wght@0,600;0,800;1,600&family=Merriweather:wght@400;700;900&family=Lora:wght@500;700&family=Caveat:wght@600&family=Noto+Sans+Bengali:wght@400;600;700;800&family=Hind+Siliguri:wght@400;600;700';
const fontLink = `<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?${FONTS}&display=swap" rel="stylesheet">`;

const page = (t) => `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${t.id} · ${t.name} · PhotoCard Studio</title>
${fontLink}
<link rel="stylesheet" href="../assets/editor.css">
</head><body>
<div class="app">
  <header class="top">
    <a href="../index.html"><button class="ghost" title="Back to the template gallery">← Gallery</button></a>
    <span class="id" id="tplId">${t.id}</span><span class="nm" id="tplName">${t.name}</span>
    <span class="sp"></span>
    <button id="undo" title="Undo (Ctrl+Z)">↶</button><button id="redo" title="Redo (Ctrl+Y)">↷</button>
    <button id="zout">−</button><span id="zpct" style="min-width:42px;text-align:center">100%</span><button id="zin">+</button><button id="zfit">Fit</button>
    <button class="pri" id="exportTop">Export</button>
  </header>
  <aside class="left">
    <div class="tabs" id="leftTabs"><button class="on" data-lt="pAdd">Add</button><button data-lt="pLayers">Layers</button></div>
    <div class="pane on" id="pAdd"></div><div class="pane" id="pLayers"></div>
  </aside>
  <main class="stagewrap" id="stagewrap"><div class="stagein"><div class="cv" id="cv"><canvas id="c"></canvas><div class="ov" id="ov"></div></div></div></main>
  <aside class="right">
    <div class="tabs" id="rightTabs"><button class="on" data-rt="pProps">Design</button><button data-rt="pBg">Background</button><button data-rt="pMeta">Metadata</button><button data-rt="pMedia">Video &amp; music</button><button data-rt="pExport">Export</button></div>
    <div class="pane on" id="pProps"></div><div class="pane" id="pBg"></div><div class="pane" id="pMeta"></div><div class="pane" id="pMedia"></div><div class="pane" id="pExport"></div>
  </aside>
  <footer class="tl"><button id="tPlay" title="Play / pause preview (Space)">▶</button><button id="tStop" title="Back to edit view">⏹</button><input type="range" id="tScrub" min="0" max="8" step="0.01" value="0"><span class="tm" id="tTime">0.0 / 8.0 s</span></footer>
</div>
<div class="toast" id="toast"></div>
<script>window.TPL_ID='${t.id}';</script>
<script src="../assets/engine.js"></script>
<script src="../assets/templates-data.js"></script>
<script src="../assets/editor.js"></script>
</body></html>
`;

const outDir = path.join(here, 'templates');
fs.mkdirSync(outDir, { recursive: true });
fs.readdirSync(outDir).filter(f => f.endsWith('.html')).forEach(f => fs.unlinkSync(path.join(outDir, f)));
const manifest = [];
PCT.LIB.forEach(t => {
  const file = PCT.file(t);
  fs.writeFileSync(path.join(here, file), page(t));
  manifest.push({ id: t.id, name: t.name, file, type: t.type, size: t.size, palettes: t.palettes.map(p => p.name), colors: [...new Set(t.palettes.map(p => p.color))], pages: t.pages, tags: t.tags });
});
fs.writeFileSync(path.join(here, 'manifest.json'), JSON.stringify(manifest, null, 2));
console.log('wrote', manifest.length, 'template pages + manifest.json');
