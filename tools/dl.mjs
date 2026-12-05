import fs from 'fs'; import path from 'path';
const [src, outdir, pg] = process.argv.slice(2);
// The saved tool result may wrap the data and add trailing text, so cut out the outermost [...] array.
let t = fs.readFileSync(src, 'utf8');
t = JSON.parse(t.slice(t.indexOf('['), t.lastIndexOf(']') + 1))[0].text; // wrapper: [{type, text}]
t = t.split('\n\n(captured')[0];
t = JSON.parse(t);                       // string literal
if (typeof t === 'string') t = JSON.parse(t); // the actual item array
if (!Array.isArray(t)) t = t.d;               // {d:[...], pad:'xxx'} form (pad forces the harness to save to a file)
const CAP = Number(process.argv[5] || 150);
t = t.slice(0, CAP);
const items = t;
fs.mkdirSync(outdir, { recursive: true });
const idx = [];
let i = 0;
for (const it of items) {
  i++; const id = `${pg}-P${String(i).padStart(3, '0')}`;
  const fn = id + (it.k.includes('.png') ? '.png' : '.jpg');
  try {
    const r = await fetch(it.s, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const buf = Buffer.from(await r.arrayBuffer());
    fs.writeFileSync(path.join(outdir, fn), buf);
    idx.push({ id, file: fn, w: it.w, h: it.h, post: it.l, bytes: buf.length });
  } catch (e) { idx.push({ id, error: String(e.message).slice(0, 80) }); }
}
fs.writeFileSync(path.join(outdir, '_index.json'), JSON.stringify(idx, null, 1));
console.log(items.length, 'items;', idx.filter(x => x.file).length, 'downloaded');
