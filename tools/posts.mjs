// Tiny tracker for the Facebook post queue: node tools/posts.mjs add|list|set ...
import fs from 'fs';
const F = new URL('../social/posts.csv', import.meta.url);
const LOG = new URL('../social/post-log.md', import.meta.url);
const COLS = ['id','status','template','preset','title','caption','image_file','scheduled_for','posted_at','post_url','notes'];
const q = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
function read() {
  const lines = fs.readFileSync(F, 'utf8').trim().split(/\r?\n/).slice(1).filter(Boolean);
  return lines.map(l => { const o = {}; const m = l.match(/("([^"]|"")*"|[^,]*)(,|$)/g) || []; COLS.forEach((c, i) => { o[c] = (m[i] || '').replace(/,$/, '').replace(/^"|"$/g, '').replace(/""/g, '"'); }); return o; });
}
function write(rows) { fs.writeFileSync(F, COLS.join(',') + '\n' + rows.map(r => COLS.map(c => q(r[c])).join(',')).join('\n') + (rows.length ? '\n' : '')); }
function log(t) { fs.appendFileSync(LOG, `- ${new Date().toISOString()}  ${t}\n`); }
const [cmd, ...a] = process.argv.slice(2);
const kv = Object.fromEntries(a.map(x => { const i = x.indexOf('='); return [x.slice(0, i), x.slice(i + 1)]; }));
const rows = read();
if (cmd === 'add') {
  const id = 'POST-' + String(rows.length + 1).padStart(3, '0');
  rows.push({ id, status: 'draft', ...kv }); write(rows); log(`${id} added (draft): ${kv.title || ''}`); console.log(id);
} else if (cmd === 'set') {
  const r = rows.find(x => x.id === kv.id); if (!r) throw new Error('no such id'); Object.assign(r, kv); delete r.id; r.id = kv.id; write(rows); log(`${kv.id} updated: ${Object.keys(kv).filter(k => k !== 'id').map(k => k + '=' + kv[k]).join(' ')}`);
} else if (cmd === 'list') { rows.forEach(r => console.log(r.id, r.status.padEnd(10), r.template, r.title)); }
else console.log('usage: node tools/posts.mjs add title=... caption=... template=TPL-02 preset=... image_file=... | set id=POST-001 status=approved | list');
