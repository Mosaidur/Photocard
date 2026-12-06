// Generates templates/TPL-xx-*.html, templates/templates.json and index.html
// Run:  node tools/build-templates.mjs
import fs from 'fs'; import path from 'path';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const OUT = path.join(ROOT, 'templates');
fs.mkdirSync(OUT, { recursive: true });

// field helpers
const T = (key, label, def, group = 'Content') => ({ key, label, kind: 'text', default: def, group });
const A = (key, label, def, group = 'Content') => ({ key, label, kind: 'area', default: def, group });
const I = (key, label, group = 'Images', c1, c2, def = '__ph__') => ({ key, label, kind: 'image', default: def, group, c1, c2 });
const C = (key, label, def, group = 'Colors') => ({ key, label, kind: 'color', default: def, group });
const S = (key, label, options, def, group = 'Style') => ({ key, label, kind: 'select', options, default: def, group });
const K = (key, label, def, group = 'Style') => ({ key, label, kind: 'check', default: def, group });
const R = (key, label, min, max, def, unit = '', step = 1, group = 'Style') => ({ key, label, kind: 'range', min, max, step, default: def, unit, group });
const LOGO = (c) => ({ key: 'logo_url', label: 'Logo image URL (blank = use brand text)', kind: 'image', default: '', group: 'Brand', fallback: '' });

const TEMPLATES = [];
// photo focus / zoom controls (generated per template, see FOCUSMAP)
const FOCUS = (k, label, zoom = true, g = 'Photo position') => [R(k + '_x', label + ' – horizontal focus', 0, 100, 50, '%', 1, g), R(k + '_y', label + ' – vertical focus', 0, 100, 50, '%', 1, g)].concat(zoom ? [R(k + '_zoom', label + ' – zoom', 1, 2.5, 1, '', 0.05, g)] : []);
const FOCUSMAP = {
  'TPL-01': ['image_url', '.bg', true], 'TPL-02': ['image_url', '.p1', true], 'TPL-03': ['image_url', 'img.main', false],
  'TPL-05': ['image_url', '.photo img', true], 'TPL-06': ['image_url', '.p1', true], 'TPL-08': ['image_url', '.bg', true]
};
// one-click brand skins: values applied to the fields of the template
const PRESETS = {
  'TPL-01': {
    'Bongo Wiki (yellow highlight, sponsor bar)': { brand: 'BONGO WIKI', accent: '#ffd400', text_color: '#ffffff', caps: true, align: 'center', category: 'World', show_sponsor: true, spons_bg: '#ffd400', spons_fg: '#111111', sponsor_text: 'জেনে রাখা ভালো   |   Powered by your sponsor', shade: 0.85, font: 'Poppins', fs: 42, title: "'I WANT TO KEEP THAT': TRUMP TAKES GOLDEN SHOVEL AFTER LIKING IT AT EVENT", highlight: 'TAKES GOLDEN,SHOVEL AFTER LIKING' },
    'Fact Buddy (red/white, black fade)': { brand: 'FACT BUDDY', accent: '#ef2b2d', text_color: '#ffffff', caps: true, align: 'center', category: '', show_sponsor: false, shade: 1, font: 'Roboto Condensed', fs: 40, date: '04 DECEMBER 2026', source: 'SOURCE : TBS' },
    'Cablgram (red/white, logo top)': { brand: 'CABLGRAM', accent: '#ef2b2d', text_color: '#ffffff', caps: true, align: 'left', category: '', show_sponsor: false, shade: 0.9, font: 'Anton (condensed)', fs: 42, date: '', source: '' },
    'Infogram (yellow words, dark fade)': { brand: 'infogram', accent: '#ffd400', text_color: '#ffffff', caps: true, align: 'left', category: '', show_sponsor: false, shade: 0.95, font: 'Roboto Condensed', fs: 38, date: '', source: '' },
    'AI Varsity (dark green, Bangla)': { brand: 'AI VARSITY', accent: '#22c55e', text_color: '#ffffff', caps: false, align: 'center', category: '', show_sponsor: false, shade: 0.95, font: 'Noto Sans Bengali', fs: 36, date: '', source: '' },
    'Biggan Projukti (dark, gold words)': { brand: 'বিজ্ঞান প্রযুক্তি', accent: '#f5c518', text_color: '#ffffff', caps: false, align: 'center', category: '', show_sponsor: false, shade: 0.95, font: 'Noto Sans Bengali', fs: 38, date: '', source: '' },
    'The Delta Lens (Bangla, orange)': { brand: 'DELTA LENS', accent: '#f4a100', text_color: '#ffffff', caps: false, align: 'center', category: '', show_sponsor: false, shade: 0.85, font: 'Noto Sans Bengali', fs: 34, date: '০৫ ডিসেম্বর, ২০২৬', source: '', title: 'আইসিজের গণহত্যার রায়ের পর রোহিঙ্গা নিয়ে সোমবার বিশেষ অধিবেশনে বসছে জাতিসংঘ মানবাধিকার পরিষদ', highlight: 'রোহিঙ্গা নিয়ে সোমবার বিশেষ অধিবেশনে' }
  },
  'TPL-02': {
    'KBKH Science (Bangla, red words)': { brand: 'KBKH', panel_bg: '#f4f1ea', text_color: '#111111', hl_style: 'color', hl_bg: '#d62828', align: 'left', logo_pos: 'left', layout: 'single', sub_pos: 'top', panel_h: 30, show_bar: false, show_footer: false, font: 'Noto Sans Bengali', fs: 26, category: '', subtitle: '', date: '', credit: '' },
    'The Newsly (red marker headline)': { brand: 'THE NEWSLY', panel_bg: '#ffffff', text_color: '#111111', hl_style: 'marker', hl_bg: '#c8102e', hl_color: '#ffffff', align: 'left', logo_pos: 'left', layout: 'single', sub_pos: 'top', panel_h: 22, show_bar: false, show_footer: false, font: 'Roboto Condensed', fs: 28, category: '', subtitle: '', date: '', credit: '' },
    'Life on DIU (blue, caption band)': { brand: 'Life on DIU', panel_bg: '#0b3fa8', text_color: '#ffffff', hl_style: 'color', hl_bg: '#ffd400', align: 'center', logo_pos: 'left', layout: 'single', sub_pos: 'bottom', panel_h: 12, show_bar: false, show_footer: false, font: 'Poppins', fs: 20, body_bg: '#0b3fa8', body_color: '#ffffff', category: '', subtitle: '', date: '', credit: '' },
    'The Daily Corporate (dark, red bar)': { brand: 'The Daily Corporate', panel_bg: '#111111', text_color: '#ffffff', hl_style: 'marker', hl_bg: '#d62828', hl_color: '#ffffff', align: 'left', logo_pos: 'left', layout: 'single', sub_pos: 'top', panel_h: 26, show_bar: false, show_footer: false, font: 'Poppins', fs: 22, category: '', subtitle: '', date: '', credit: '' },
    'TBS Graduates (serif, orange bar)': { brand: 'TBS GRADUATES', panel_bg: '#ffffff', text_color: '#111111', hl_style: 'color', hl_bg: '#1e3a8a', align: 'center', logo_pos: 'left', layout: 'single', sub_pos: 'top', panel_h: 46, show_bar: true, bar_color: '#f59e0b', show_footer: false, font: 'Merriweather (serif)', fs: 29, category: '' },
    'The Headline (yellow marker, ad bar)': { title: 'Bangladesh asks India to set firm deadline for removing illegal border fencing in Khagrachhari', highlight: 'deadline for removing illegal border fencing', brand: '', panel_bg: '#f1f1f1', text_color: '#111111', hl_style: 'marker', hl_bg: '#f5c518', hl_color: '#111111', align: 'left', logo_pos: 'left', layout: 'single', sub_pos: 'top', panel_h: 24, show_bar: false, show_footer: true, footer_text: 'O LEVEL | A LEVEL | STD 7-8', footer_bg: '#f5c518', font: 'Poppins', fs: 32, subtitle: '', category: '', date: '', credit: '' },
    'Teez Feed (white, red bands)': { brand: 'tezz feed', panel_bg: '#ffffff', text_color: '#111111', hl_style: 'marker', hl_bg: '#e11d2e', hl_color: '#ffffff', align: 'center', logo_pos: 'left', layout: 'single', sub_pos: 'top', panel_h: 32, show_bar: false, show_footer: false, font: 'Poppins', fs: 24, subtitle: '', category: '', date: '', credit: '' },
    'The Noiseless News (dark, purple)': { brand: 'N', panel_bg: '#111111', text_color: '#ffffff', hl_style: 'marker', hl_bg: '#6d3cff', hl_color: '#ffffff', align: 'left', logo_pos: 'left', layout: 'single', sub_pos: 'top', panel_h: 31, show_bar: false, show_footer: false, font: 'Poppins', fs: 25, category: 'National   International', date: '', credit: '' },
    'Bongo Graph (black, 4 photos, Bangla)': { brand: 'Bongo graph', panel_bg: '#000000', text_color: '#ffffff', hl_style: 'color', hl_bg: '#ffd400', align: 'center', logo_pos: 'left', layout: 'quad', sub_pos: 'top', panel_h: 31, show_bar: false, show_footer: false, font: 'Noto Sans Bengali', fs: 24, category: 'মানুষ ও জীবন', subtitle: '', credit: 'SOURCE : PROTHOM ALO' },
    'Inspiring Lives (yellow title, 2 photos, caption)': { brand: '', panel_bg: '#ffe600', text_color: '#111111', hl_style: 'color', hl_bg: '#ff3b30', body_hl: 'blood groups,kidney', align: 'center', logo_pos: 'left', layout: 'dual', sub_pos: 'bottom', panel_h: 13, show_bar: false, show_footer: false, font: 'Poppins', fs: 21, body_bg: '#050505', body_color: '#ffffff', category: '', date: '', credit: '', title: 'She Prayed for His Long Life, He Gave Her a New One', highlight: '' }
  },
  'TPL-03': {
    'TBS Editorial (gradient, band)': { bg1: '#fff9e0', bg2: '#ffd84a', text_color: '#111111', hl_style: 'band', hl_color: '#e11d48', frame_w: 0, radius: 0, show_spons: false, show_bar: true, category: 'Writeup', font: 'Merriweather (serif)', fs: 32 },
    'Science Galaxy (white, blue words)': { bg1: '#ffffff', bg2: '#eef1f7', text_color: '#111111', hl_style: 'color', hl_color: '#1d4ed8', frame_w: 0, radius: 0, show_spons: true, spons_text: 'Your sponsor message', spons_bg: '#111111', spons_fg: '#ffffff', show_bar: false, category: '', font: 'Noto Sans Bengali', fs: 26, credit: '' },
    'Biggan Priyo (blue, framed image)': { bg1: '#0a2fe0', bg2: '#06127a', text_color: '#ffffff', hl_style: 'color', hl_color: '#ffe600', frame: '#ffffff', frame_w: 4, radius: 0, show_spons: true, spons_text: 'A High-Quality English Medium Education Center', spons_bg: '#ffffff', spons_fg: '#111111', show_bar: false, category: 'Incidents', font: 'Noto Sans Bengali', fs: 34, credit: '', brand: '', title: 'ফরিদপুরে নিজের বানানো বিমানে উড়তে গিয়ে বিদ্যুতের তারে আটকে গেলেন যুবক', highlight: 'বিদ্যুতের তারে আটকে গেলেন', subtitle: '৬ হাজার ৩৫০ ভোল্টের সিঙ্গেল ফেজ বিদ্যুৎ লাইনে বিমান বিধ্বস্ত হলেও প্রাণে বেঁচে যান যুবক' }
  },
  'TPL-09': {
    'Amberstudent (pink document)': { variant: 'doc', accent: '#e11d63', title: 'Fully Funded Scholarships Closing in January 2027', subtitle: 'Study Abroad Guide', h1_label: 'Top picks', block1: '• Scholarship name | Country | Deadline\n• Scholarship name | Country | Deadline\n• Scholarship name | Country | Deadline', h2_label: 'How to apply', block2: 'Apply on the official website before the deadline.', footer: 'amberstudent.com' },
    'Commonwealth document (navy, one column)': { variant: 'doc', accent: '#1b2a6b', title: 'Commonwealth Shared Scholarship 2027 in the UK (Fully Funded)', subtitle: 'Details About the Program', h1_label: 'Financial Benefits', block1: '• Study Country: UK\n• Host Universities: Approved UK Universities\n• Duration: 12 Months\n• Deadline: 8th December 2026', h2_label: 'How to Apply?', block2: 'Visit the official website. The link is in the description.', footer: 'www.opportunitiescorners.com' }
  },
  'TPL-10': {
    'The CV Guy (dark blue)': { variant: 'dark', bg: '#1d4ed8', hl: '#fde047' },
    'Light (white, blue words)': { variant: 'light', bg: '#ffffff', hl: '#1d4ed8' }
  }
};


/* ---------------------------------------------------------------- TPL-01 */
TEMPLATES.push({
  id: 'TPL-01', slug: 'full-bleed-news', name: 'Full-bleed photo news card',
  desc: 'Photo fills the whole card, dark gradient on top, uppercase headline with highlighted words, optional sponsor bar.',
  pages: ['PG-07 Bongo Wiki', 'PG-09 The Delta Lens', 'PG-20 Fact Buddy', 'PG-24 Infogram', 'PG-27 Cablgram', 'PG-28 AI Varsity Bangla', 'PG-29 Biggan Projukti'], refPages: ['PG-07', 'PG-09', 'PG-20', 'PG-24', 'PG-27', 'PG-28', 'PG-29'],
  size: [540, 675], font: 'Poppins',
  css: `
.bg{position:absolute;inset:0;background-size:cover;background-position:center 75%}
.shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,var(--shade)) 0%,rgba(0,0,0,calc(var(--shade)*.85)) 38%,rgba(0,0,0,0) 62%)}
.top{position:absolute;left:24px;right:24px;top:20px;display:flex;justify-content:space-between;align-items:flex-start;color:var(--text_color)}
.logo{height:34px;width:auto}.brandtxt{font-weight:800;font-size:22px;letter-spacing:.02em}
.srcbox{text-align:right;font-size:12px;line-height:1.35;opacity:.92}
.head{position:absolute;left:24px;right:24px;top:84px;text-align:var(--align)}
.card[data-align=center] .head{text-align:center}.card[data-align=left] .head{text-align:left}
.pill{display:inline-block;border:2px solid var(--accent);color:var(--text_color);border-radius:8px;padding:3px 14px;font-weight:700;font-size:15px;margin-bottom:12px;text-transform:uppercase;background:rgba(0,0,0,.35)}
h1{margin:0;font-weight:800;font-size:var(--fs);line-height:1.12;color:var(--text_color);letter-spacing:-.01em}
.card[data-caps=on] h1{text-transform:uppercase}
.card h1 mark{color:var(--accent)}
.spons{position:absolute;left:0;right:0;bottom:0;height:46px;background:var(--spons_bg);color:var(--spons_fg);display:flex;align-items:center;justify-content:center;font-weight:700;font-size:15px;padding:0 16px;text-align:center}`,
  html: `<div class="bg" data-bg="image_url"></div><div class="shade"></div>
<div class="top"><div><img class="logo" data-src="logo_url" alt=""><span class="brandtxt" data-bind="brand" data-hide="logo_url"></span></div><div class="srcbox"><div data-bind="source"></div><div data-bind="date"></div></div></div>
<div class="head"><span class="pill" data-bind="category"></span><h1 class="pre" data-bind="title" data-hl="highlight"></h1></div>
<div class="spons" data-show="show_sponsor"><span data-bind="sponsor_text"></span></div>`,
  fields: [
    I('image_url', 'Background / main photo', 'Images', '#7a5a3a', '#24303f'),
    { key: 'logo_url', label: 'Logo image URL (blank = brand text)', kind: 'image', default: '', group: 'Brand' },
    T('brand', 'Brand text (used when no logo)', 'BONGO WIKI', 'Brand'),
    T('source', 'Source / credit', 'Via | Fox News', 'Brand'), T('date', 'Date', '05 DECEMBER | 2026', 'Brand'),
    T('category', 'Category pill', 'World'),
    A('title', 'Headline', "'I WANT TO KEEP THAT': TRUMP TAKES GOLDEN SHOVEL AFTER LIKING IT AT EVENT"),
    T('highlight', 'Highlight words (comma separated)', 'TAKES GOLDEN,SHOVEL,LIKING'),
    K('show_sponsor', 'Show sponsor bar', true, 'Sponsor bar'), T('sponsor_text', 'Sponsor text', 'Your sponsor message here', 'Sponsor bar'),
    C('spons_bg', 'Sponsor background', '#f4c20d', 'Sponsor bar'), C('spons_fg', 'Sponsor text color', '#111111', 'Sponsor bar'),
    C('accent', 'Highlight / accent color', '#ffd400'), C('text_color', 'Text color', '#ffffff'),
    R('shade', 'Top shade strength', 0, 1, 0.75, '', 0.05), R('fs', 'Headline size', 24, 56, 38, 'px'),
    S('align', 'Headline align', ['center', 'left'], 'center'), K('caps', 'UPPERCASE headline', true)
  ]
});

/* ---------------------------------------------------------------- TPL-02 */
TEMPLATES.push({
  id: 'TPL-02', slug: 'split-news', name: 'Split news card (headline panel + photo)',
  desc: 'Headline panel on top (solid colour, highlight band or coloured words) with 1, 2 or 4 photos below. Caption can sit under the title or in a body block under the photos. Optional footer ad bar and colour bar.',
  pages: ['PG-01 TBS Graduates (news)', 'PG-14 The Headline', 'PG-18 Teez Feed', 'PG-19 Inspiring Lives', 'PG-23 The Noiseless News', 'PG-30 Bongo Graph', 'PG-10 KBKH Science', 'PG-11 Life on DIU', 'PG-12 The Newsly', 'PG-25 The Daily Corporate'], refPages: ['PG-01', 'PG-14', 'PG-18', 'PG-19', 'PG-23', 'PG-30', 'PG-10', 'PG-11', 'PG-12', 'PG-25'],
  size: [540, 675], font: 'Merriweather (serif)',
  css: `
.card{display:flex;flex-direction:column}
.panel{flex:0 0 var(--panel_h);background:var(--panel_bg);color:var(--text_color);padding:18px 24px 12px;display:flex;flex-direction:column;text-align:var(--align)}
.card[data-align=center] .panel{text-align:center}.card[data-align=left] .panel{text-align:left}
.row{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:10px}
.card[data-logo_pos=center] .row{flex-direction:column;align-items:center}
.logo{height:30px;width:auto}.brandtxt{font-weight:800;font-size:19px}
.meta{text-align:right;font-size:10.5px;line-height:1.35;opacity:.9}
.card[data-logo_pos=center] .meta{text-align:center}
.pill{align-self:center;border:1.4px solid currentColor;border-radius:99px;padding:1px 12px;font-size:11px;margin:4px 0 8px}
h1{margin:6px 0 6px;font-weight:800;font-size:var(--fs);line-height:1.25}
.card[data-hl_style=marker] h1 mark{background:var(--hl_bg);color:var(--hl_color);padding:0 .18em;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.card[data-hl_style=color] h1 mark{color:var(--hl_bg)}
.sub{margin:4px 0 0;font-size:13px;line-height:1.35}
.photos{flex:1;display:grid;gap:3px;min-height:0;position:relative;background:#222}
.card[data-layout=single] .photos{grid-template-columns:1fr}
.card[data-layout=dual] .photos{grid-template-columns:1fr 1fr}
.card[data-layout=quad] .photos{grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr}
.photos img{width:100%;height:100%;object-fit:cover;min-height:0}
.card[data-layout=single] .p2,.card[data-layout=single] .p3,.card[data-layout=single] .p4,.card[data-layout=dual] .p3,.card[data-layout=dual] .p4{display:none}
.body{background:var(--body_bg);color:var(--body_color);padding:12px 22px 14px;font-size:15px;line-height:1.35;text-align:center;font-weight:600}
.card .body mark{color:var(--hl_bg)}
.card[data-sub_pos=top] .body{display:none}.card[data-sub_pos=bottom] .sub{display:none}
.footer{background:var(--footer_bg);color:var(--footer_fg);padding:7px 14px;font-weight:700;font-size:12.5px;text-align:center}
.bar{height:9px;background:var(--bar_color)}
.cred{position:absolute;right:6px;bottom:4px;font-size:9px;color:#fff;opacity:.85;text-shadow:0 0 3px #000}`,
  html: `<div class="panel"><div class="row"><div><img class="logo" data-src="logo_url" alt=""><span class="brandtxt" data-bind="brand" data-hide="logo_url"></span></div><div class="meta"><div data-bind="date"></div><div data-bind="credit"></div></div></div>
<span class="pill" data-bind="category"></span><h1 class="pre" data-bind="title" data-hl="highlight"></h1><p class="sub pre" data-bind="subtitle"></p></div>
<div class="photos"><img class="p1" data-src="image_url" alt=""><img class="p2" data-src="image2_url" alt=""><img class="p3" data-src="image3_url" alt=""><img class="p4" data-src="image4_url" alt=""><span class="cred" data-bind="photo_credit"></span></div>
<div class="body pre" data-bind="subtitle" data-hl="body_hl"></div>
<div class="footer" data-show="show_footer"><span data-bind="footer_text"></span></div><div class="bar" data-show="show_bar"></div>`,
  fields: [
    I('image_url', 'Photo 1 (main)', 'Images', '#7d8fa8', '#33415c'), I('image2_url', 'Photo 2 (dual / quad)', 'Images', '#a07a5a', '#4a3322'),
    I('image3_url', 'Photo 3 (quad)', 'Images', '#5a8a6a', '#223c2c'), I('image4_url', 'Photo 4 (quad)', 'Images', '#8a5a8a', '#3c223c'),
    { key: 'logo_url', label: 'Logo image URL (blank = brand text)', kind: 'image', default: '', group: 'Brand' },
    T('brand', 'Brand text (no logo)', 'TBS GRADUATES', 'Brand'), T('date', 'Date', '02 DECEMBER | 2026', 'Brand'), T('credit', 'Credit line', 'Photo: Courtesy', 'Brand'),
    T('category', 'Category pill (optional)', ''),
    A('title', 'Headline', 'AIUB organises Information Fair 2026 to raise awareness of RTI law'), T('highlight', 'Highlight words (comma separated)', 'Information Fair 2026'),
    A('subtitle', 'Caption / sub-title', 'American International University-Bangladesh (AIUB) held a seminar and information fair on 1 December to raise awareness of the Right to Information Act 2009.'),
    T('body_hl', 'Highlight words in body caption', ''), T('photo_credit', 'Small credit on photo', ''),
    S('layout', 'Photo layout', ['single', 'dual', 'quad'], 'single'), S('sub_pos', 'Caption position', [['top', 'Under headline'], ['bottom', 'Below photos']], 'top'),
    S('align', 'Panel text align', ['center', 'left'], 'center'), S('logo_pos', 'Logo position', [['left', 'Left (date right)'], ['center', 'Centered']], 'left'),
    S('hl_style', 'Highlight style', [['color', 'Coloured words'], ['marker', 'Marker band']], 'color'),
    R('panel_h', 'Panel height', 10, 62, 46, '%'), R('fs', 'Headline size', 20, 40, 29, 'px'),
    C('panel_bg', 'Panel background', '#ffffff'), C('text_color', 'Panel text', '#111111'), C('hl_bg', 'Highlight color / band', '#1e3a8a'), C('hl_color', 'Highlight text (marker)', '#ffffff'),
    C('body_bg', 'Body block background', '#111111'), C('body_color', 'Body block text', '#ffffff'),
    K('show_footer', 'Footer ad bar', false, 'Footer'), T('footer_text', 'Footer text', 'Enroll now! 01XXX-XXXXXX', 'Footer'), C('footer_bg', 'Footer background', '#facc15', 'Footer'), C('footer_fg', 'Footer text color', '#111111', 'Footer'),
    K('show_bar', 'Bottom colour bar', true, 'Footer'), C('bar_color', 'Bar color', '#f59e0b', 'Footer')
  ]
});

/* ---------------------------------------------------------------- TPL-03 */
TEMPLATES.push({
  id: 'TPL-03', slug: 'editorial-explainer', name: 'Editorial explainer (centered headline + framed image)',
  desc: 'Category pill, centered headline with highlight, sub-title, large framed or full-width image with optional map/icon overlay and sponsor bar. Soft gradient or solid background.',
  pages: ['PG-01 TBS Graduates (Review / Writeup)', 'PG-21 Science Galaxy', 'PG-22 Biggan Priyo'], refPages: ['PG-01', 'PG-21', 'PG-22'],
  size: [540, 675], font: 'Merriweather (serif)',
  css: `
.card{background:linear-gradient(180deg,var(--bg1),var(--bg2));display:flex;flex-direction:column;color:var(--text_color)}
.top{display:flex;justify-content:space-between;align-items:flex-start;padding:18px 24px 0}
.logo{height:30px;width:auto}.brandtxt{font-weight:800;font-size:19px}
.credit{font-size:11px;opacity:.9;text-align:right}
.mid{padding:6px 28px 0;text-align:center}
.pill{display:inline-block;border:1.5px solid currentColor;border-radius:99px;padding:2px 16px;font-size:14px;margin:8px 0 12px}
h1{margin:0;font-weight:800;font-size:var(--fs);line-height:1.22}
.card h1 mark{color:var(--hl_color)}
.card[data-hl_style=band] h1 mark{background:var(--hl_color);color:#fff;padding:0 .2em;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.sub{margin:10px 6px 0;font-size:13.5px;line-height:1.4}
.imgwrap{flex:1;position:relative;margin:14px 24px 0;min-height:0;border:var(--frame_w) solid var(--frame);border-radius:var(--radius)}
.imgwrap img.main{width:100%;height:100%;object-fit:cover;border-radius:calc(var(--radius) - 2px)}
.icon{position:absolute;left:-10px;bottom:-10px;height:46%;width:auto;filter:drop-shadow(0 4px 8px rgba(0,0,0,.25))}
.spons{margin-top:14px;background:var(--spons_bg);color:var(--spons_fg);padding:8px 14px;text-align:center;font-weight:700;font-size:13px}
.bar{height:9px;background:var(--bar_color);margin-top:0}
.card:not([data-show_spons=on]) .imgwrap{margin-bottom:14px}`,
  html: `<div class="top"><div><img class="logo" data-src="logo_url" alt=""><span class="brandtxt" data-bind="brand" data-hide="logo_url"></span></div><div class="credit" data-bind="credit"></div></div>
<div class="mid"><span class="pill" data-bind="category"></span><h1 class="pre" data-bind="title" data-hl="highlight"></h1><p class="sub pre" data-bind="subtitle"></p></div>
<div class="imgwrap"><img class="main" data-src="image_url" alt=""><img class="icon" data-src="icon_url" alt=""></div>
<div class="spons" data-show="show_spons"><span data-bind="spons_text"></span></div><div class="bar" data-show="show_bar"></div>`,
  fields: [
    I('image_url', 'Main image', 'Images', '#d9a441', '#6b4a14'), { key: 'icon_url', label: 'Icon / map overlay (PNG, optional)', kind: 'image', default: '', group: 'Images' },
    { key: 'logo_url', label: 'Logo image URL (blank = brand text)', kind: 'image', default: '', group: 'Brand' },
    T('brand', 'Brand text (no logo)', 'TBS GRADUATES', 'Brand'), T('credit', 'Credit line', 'Illustration: TBS', 'Brand'),
    T('category', 'Category pill', 'Writeup'), A('title', 'Headline', 'Why is stealing so easy in this country?'), T('highlight', 'Highlight words', 'in this country?'),
    A('subtitle', 'Sub-title', 'One explanation is our increasingly casual understanding of ownership in the digital age.'),
    K('show_spons', 'Sponsor bar', false, 'Footer'), T('spons_text', 'Sponsor text', 'A High-Quality English Medium Education Center', 'Footer'), C('spons_bg', 'Sponsor background', '#facc15', 'Footer'), C('spons_fg', 'Sponsor text', '#111111', 'Footer'),
    K('show_bar', 'Bottom colour bar', true, 'Footer'), C('bar_color', 'Bar color', '#f59e0b', 'Footer'),
    C('bg1', 'Background top', '#fff9e0'), C('bg2', 'Background bottom', '#ffd84a'), C('text_color', 'Text color', '#111111'), C('hl_color', 'Highlight color / band', '#e11d48'), C('frame', 'Image frame color', '#ffffff'),
    S('hl_style', 'Highlight style', [['band', 'Band'], ['color', 'Coloured words']], 'band'), R('fs', 'Headline size', 22, 42, 32, 'px'),
    R('frame_w', 'Frame width', 0, 8, 0, 'px'), R('radius', 'Corner radius', 0, 30, 0, 'px')
  ]
});

/* ---------------------------------------------------------------- TPL-04 */
TEMPLATES.push({
  id: 'TPL-04', slug: 'quote-card', name: 'Quote card with portrait',
  desc: 'Big quote mark, large quote text with coloured words, name and role, portrait cut-out bottom right over a coloured photo band, date tag.',
  pages: ['PG-08 Radio Amar'], refPages: ['PG-08'],
  size: [540, 600], font: 'Noto Sans Bengali',
  css: `
.card{background:#fff}
.logo{position:absolute;right:20px;top:14px;height:50px;width:auto}.brandtxt{position:absolute;right:20px;top:18px;font-weight:800;font-size:20px;color:var(--accent)}
.qm{position:absolute;left:28px;top:24px;font-size:110px;line-height:.8;font-weight:800;color:var(--accent);font-family:Georgia,serif}
.q{position:absolute;left:28px;right:28px;top:128px;font-weight:700;font-size:var(--fs);line-height:1.28;color:#111}
.card .q mark{color:var(--accent)}
.who{position:absolute;left:28px;top:var(--who_top)}
.who b{display:block;font-size:14px;color:#111}.who span{font-size:12px;color:#444}
.band{position:absolute;left:0;right:0;bottom:0;height:var(--band_h);background-size:cover;background-position:center;background-color:var(--accent)}
.band::after{content:'';position:absolute;inset:0;background:var(--accent);opacity:var(--tint);mix-blend-mode:multiply}
.portrait{position:absolute;right:10px;bottom:0;height:calc(var(--band_h) + 90px);width:auto;z-index:2}
.date{position:absolute;left:0;bottom:12px;background:var(--date_bg);color:var(--date_fg);padding:5px 12px;font-size:12px;font-weight:700;z-index:3}`,
  html: `<img class="logo" data-src="logo_url" alt=""><span class="brandtxt" data-bind="brand" data-hide="logo_url"></span>
<div class="qm">&ldquo;</div><div class="q pre" data-bind="quote" data-hl="highlight"></div>
<div class="who"><b data-bind="name"></b><span data-bind="role"></span></div>
<div class="band" data-bg="bg_url"></div><img class="portrait" data-src="portrait_url" alt=""><div class="date" data-bind="date"></div>`,
  fields: [
    I('portrait_url', 'Portrait (cut-out PNG works best)', 'Images', '#c9a58a', '#6b4a3a'), I('bg_url', 'Band background photo (optional)', 'Images', '#7a1e1e', '#3a0d0d'),
    { key: 'logo_url', label: 'Logo image URL (blank = brand text)', kind: 'image', default: '', group: 'Brand' }, T('brand', 'Brand text (no logo)', 'Radio aamar 88.4FM', 'Brand'),
    A('quote', 'Quote', 'চার জনের পরিবর্তে ৪০০ জন সন্ত্রাসী কেএনএফ না মেরে বিজিবি যেন আজ ব্যারাকে না ফেরে। প্রশ্ন যখন দেশ নিয়ে, তখন কোনো আপস নয়'),
    T('highlight', 'Highlight words', '৪০০ জন সন্ত্রাসী,আজ ব্যারাকে না ফেরে'), T('name', 'Name', '— রুকাইয়া জাহান চমক'), T('role', 'Role / title', 'অভিনেত্রী ও মডেল'), T('date', 'Date tag', '৪ ডিসেম্বর ২০২৬'),
    C('accent', 'Accent color', '#e11d1d'), C('date_bg', 'Date tag background', '#fde047'), C('date_fg', 'Date tag text', '#111111'),
    R('fs', 'Quote size', 20, 44, 33, 'px'), R('who_top', 'Name position (from top)', 240, 400, 310, 'px'), R('band_h', 'Photo band height', 140, 320, 265, 'px'), R('tint', 'Band color tint', 0, 1, 0.55, '', 0.05)
  ]
});

/* ---------------------------------------------------------------- TPL-05 */
TEMPLATES.push({
  id: 'TPL-05', slug: 'web-header-news', name: 'Web-style news card (header bar + photo)',
  desc: 'App/website look: coloured header bar with logo and three icon buttons, date, bold headline with coloured words, handle/source line, summary and a large photo. Light or dark theme.',
  pages: ['PG-15 The Front Page'], refPages: ['PG-15'],
  size: [540, 675], font: 'Poppins',
  css: `
.card{display:flex;flex-direction:column;background:var(--bg);color:var(--fg)}
.card[data-theme=dark]{--bg:#0d0d0f;--fg:#ffffff}.card[data-theme=light]{--bg:#ffffff;--fg:#111111}
.hdr{background:var(--bar);height:68px;display:flex;align-items:center;justify-content:space-between;padding:0 20px;color:#fff}
.brand{display:flex;align-items:center;gap:12px;font-family:'Merriweather',serif;font-weight:900;font-size:28px}
.burger{font-size:26px;font-family:sans-serif}.logo{height:34px;width:auto}
.btns2{display:flex;gap:8px}.btns2 i{display:grid;place-items:center;width:42px;height:34px;border-radius:9px;background:#fff;color:#111;font-style:normal;font-weight:800;font-size:15px}
.body{padding:16px 22px 0}
.date{font-weight:700;font-size:12px;margin-bottom:10px;opacity:.85}
h1{margin:0 0 12px;font-weight:700;font-family:Arial,'Helvetica Neue',sans-serif;font-size:var(--fs);line-height:1.22}
.card h1 mark{color:var(--hl)}
.handle{font-size:11px;opacity:.7;margin-bottom:10px}
.sum{font-size:12.5px;line-height:1.35;opacity:.9;margin-bottom:12px}
.photo{flex:1;min-height:0;margin-top:auto}.photo img{width:100%;height:100%;object-fit:cover}`,
  html: `<div class="hdr"><div class="brand"><span class="burger">&#9776;</span><img class="logo" data-src="logo_url" alt=""><span data-bind="brand" data-hide="logo_url"></span></div><div class="btns2"><i>&#9835;</i><i>i</i><i>&#8981;</i></div></div>
<div class="body"><div class="date" data-bind="date"></div><h1 class="pre" data-bind="title" data-hl="highlight"></h1><div class="handle" data-bind="handle"></div><div class="sum pre" data-bind="summary"></div></div>
<div class="photo"><img data-src="image_url" alt=""></div>`,
  fields: [
    I('image_url', 'Photo', 'Images', '#2f6b4a', '#0f2a1c'), { key: 'logo_url', label: 'Logo image URL (blank = brand text)', kind: 'image', default: '', group: 'Brand' }, T('brand', 'Brand text (no logo)', 'The Front Page', 'Brand'),
    T('date', 'Date', 'December 04, 2026'), A('title', 'Headline', 'IHSB to host inter-school business carnival ‘IBC ’26’ on December 10, 12, 13'), T('highlight', 'Highlight words', 'inter-school business carnival ‘IBC ’26’'),
    T('handle', 'Handle / source line', '@thefrontpagebd | Source: IHSB Business Club | Image: IHSB Business Club'), A('summary', 'Summary', 'The event features three flagship competitions: Marketing Mania 3.0, Venture Vision, and Keynes Consensus.'),
    S('theme', 'Theme', ['light', 'dark'], 'light'), C('bar', 'Header bar color', '#7a0f14'), C('hl', 'Highlight color', '#1d1dcc'), R('fs', 'Headline size', 22, 40, 31, 'px')
  ]
});

/* ---------------------------------------------------------------- TPL-06 */
TEMPLATES.push({
  id: 'TPL-06', slug: 'label-headline-bottom', name: 'Label + headline-at-bottom card',
  desc: 'Photo(s) on top (one or two side by side), coloured label tag (DEAL / TRENDING / REPORT), bold headline below with coloured words, brand badge and "article in comments" tag.',
  pages: ['PG-16 604 Now'], refPages: ['PG-16'],
  size: [540, 675], font: 'Poppins',
  css: `
.card{background:#fff;display:flex;flex-direction:column}
.photos{flex:0 0 var(--photo_h);display:grid;gap:4px;position:relative}
.card[data-layout=single] .photos{grid-template-columns:1fr}.card[data-layout=dual] .photos{grid-template-columns:1fr 1fr}
.card[data-layout=single] .p2{display:none}
.photos img{width:100%;height:100%;object-fit:cover;min-height:0}
.label{position:relative;margin:-26px 0 0 24px;align-self:flex-start;background:#fff;color:var(--label_color);font-weight:800;font-size:40px;letter-spacing:-.01em;padding:2px 12px 0 0;z-index:2;text-transform:uppercase}
.vert{position:absolute;top:8px;right:4px;writing-mode:vertical-rl;font-size:8.5px;color:#fff;opacity:.85;text-shadow:0 0 3px #000}
h1{margin:10px 24px 0;font-weight:900;font-size:var(--fs);line-height:1.18;color:#111}
.card h1 mark{color:var(--hl)}
.foot{margin-top:auto;display:flex;justify-content:space-between;align-items:flex-end}
.badge{background:var(--badge_bg);color:#fff;font-style:italic;font-weight:800;font-size:24px;padding:6px 14px;margin:0 0 14px 24px;display:flex;align-items:center}
.badge img{height:28px;width:auto}
.tag{background:#111;color:#fff;font-weight:800;font-size:13px;padding:7px 12px;letter-spacing:.02em;text-transform:uppercase}`,
  html: `<div class="photos"><img class="p1" data-src="image_url" alt=""><img class="p2" data-src="image2_url" alt=""><span class="vert" data-bind="photo_credit"></span></div>
<div class="label" data-bind="label"></div><h1 class="pre" data-bind="title" data-hl="highlight"></h1>
<div class="foot"><div class="badge"><img data-src="logo_url" alt=""><span data-bind="brand" data-hide="logo_url"></span></div><div class="tag" data-bind="tag"></div></div>`,
  fields: [
    I('image_url', 'Photo 1', 'Images', '#4a7ab0', '#1d3557'), I('image2_url', 'Photo 2 (dual)', 'Images', '#3f9a7a', '#164a3a'),
    { key: 'logo_url', label: 'Badge logo URL (blank = brand text)', kind: 'image', default: '', group: 'Brand' }, T('brand', 'Brand badge text', '604 NOW', 'Brand'), T('tag', 'Bottom-right tag', 'Article in comments', 'Brand'),
    T('label', 'Label', 'Deal'), A('title', 'Headline', 'Roundtrip flights from Vancouver to the Philippines are $900 cheaper than usual right now'), T('highlight', 'Highlight words', '$900 cheaper than usual right now'), T('photo_credit', 'Photo credit (vertical)', 'Photo: Getty Images'),
    S('layout', 'Photo layout', ['single', 'dual'], 'dual'), R('photo_h', 'Photo area height', 260, 460, 385, 'px'), R('fs', 'Headline size', 22, 42, 32, 'px'),
    C('label_color', 'Label color', '#e11d1d'), C('hl', 'Highlight color', '#e11d1d'), C('badge_bg', 'Badge background', '#d3121b')
  ]
});

/* ---------------------------------------------------------------- TPL-07 */
TEMPLATES.push({
  id: 'TPL-07', slug: 'infographic-data', name: 'Infographic / data card',
  desc: 'White card with logo corner, tag, condensed uppercase title (one bold phrase), sub-title, big content image (chart / cut-out) and an optional quote-callout box.',
  pages: ['PG-04 Fintech News'], refPages: ['PG-04'],
  size: [540, 675], font: 'Roboto Condensed',
  css: `
.card{background:#fff}
.logo{position:absolute;right:22px;top:14px;height:40px;width:auto}.brandtxt{position:absolute;right:22px;top:20px;font-weight:800;font-size:18px;color:#222}
.tag{position:absolute;left:24px;top:24px;background:var(--tag_bg);color:#fff;font-size:11px;font-weight:700;padding:2px 10px;border-radius:3px;text-transform:uppercase}
h1{position:absolute;left:24px;right:24px;top:58px;margin:0;font-weight:700;font-size:var(--fs);line-height:1.1;color:var(--title_color);text-transform:uppercase;letter-spacing:-.01em}
.card h1 mark{color:#111}
.sub{position:absolute;left:24px;right:24px;top:var(--sub_top);font-family:Poppins,'Noto Sans Bengali',sans-serif;font-size:13px;color:#444;line-height:1.35}
.content{position:absolute;left:0;right:0;bottom:0;top:var(--content_top)}
.content img{width:100%;height:100%;object-fit:var(--fit)}
.callout{position:absolute;right:20px;top:var(--callout_top);width:58%;background:#f1f2f4;border-radius:10px;padding:14px 16px 14px 20px;border-left:3px solid #222;font-family:Poppins,'Noto Sans Bengali',sans-serif}
.callout p{margin:0;font-size:14px;line-height:1.35;color:#222}.callout p mark{font-weight:700;color:#111}.callout b{display:block;margin-top:8px;font-size:12px;font-weight:500;color:#444}`,
  html: `<img class="logo" data-src="logo_url" alt=""><span class="brandtxt" data-bind="brand" data-hide="logo_url"></span><span class="tag" data-bind="tag"></span>
<h1 class="pre" data-bind="title" data-hl="highlight"></h1><div class="sub pre" data-bind="subtitle"></div>
<div class="content"><img data-src="image_url" alt=""></div>
<div class="callout" data-show="show_callout"><p class="pre" data-bind="callout" data-hl="callout_hl"></p><b data-bind="callout_by"></b></div>`,
  fields: [
    I('image_url', 'Content image (chart / cut-out)', 'Images', '#9aa5b5', '#566074'), { key: 'logo_url', label: 'Logo image URL (blank = brand text)', kind: 'image', default: '', group: 'Brand' }, T('brand', 'Brand text (no logo)', 'FINTECH newsbd', 'Brand'),
    T('tag', 'Tag (optional)', ''), A('title', 'Title', 'THE WORLD LOSES WARREN BUFFET, WHO MADE PATIENCE A FORTUNE'), T('highlight', 'Bold phrase', 'WARREN BUFFET,'),
    A('subtitle', 'Sub-title', 'Legendary Investor & Berkshire Hathaway Chairman | Aged 96 | 1930–2026'),
    K('show_callout', 'Quote callout box', true, 'Callout'), A('callout', 'Callout text', '“Do not save what is left after spending, but spend what is left after saving”', 'Callout'), T('callout_hl', 'Callout bold words', 'left,after spending,left after saving', 'Callout'), T('callout_by', 'Callout author', '- Warren Buffett', 'Callout'),
    C('title_color', 'Title color', '#444a55'), C('tag_bg', 'Tag color', '#e11d48'), R('fs', 'Title size', 24, 46, 34, 'px'), R('sub_top', 'Sub-title position', 120, 220, 168, 'px'),
    R('content_top', 'Content area top', 180, 300, 220, 'px'), R('callout_top', 'Callout position', 280, 460, 360, 'px'), S('fit', 'Image fit', ['contain', 'cover'], 'contain')
  ]
});

/* ---------------------------------------------------------------- TPL-08 */
TEMPLATES.push({
  id: 'TPL-08', slug: 'scholarship-band', name: 'Scholarship photo + highlighted text lines',
  desc: 'Full photo with dark gradient at the bottom, a centred brand line, and stacked highlighted lines: title, deadline, level, country and a call-to-action.',
  pages: ['PG-03 Scholars Roar'], refPages: ['PG-03'],
  size: [540, 540], font: 'Poppins',
  css: `
.bg{position:absolute;inset:0;background-size:cover;background-position:center}
.grad{position:absolute;left:0;right:0;bottom:0;height:62%;background:linear-gradient(180deg,rgba(0,0,0,0),rgba(0,0,0,.92) 60%)}
.wrap{position:absolute;left:18px;right:18px;bottom:22px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:7px}
.brand{display:flex;align-items:center;gap:10px;width:100%;color:#fff;font-size:13px;margin-bottom:2px}.brand::before,.brand::after{content:'';flex:1;height:2px;background:#fff;opacity:.85}
.brand img{height:26px;width:auto}
.hl{background:var(--accent);color:#111;font-weight:700;padding:4px 14px;line-height:1.2}
.l1{font-size:var(--fs);}.l2{font-size:calc(var(--fs) + 1px)}.l4{font-size:calc(var(--fs) - 3px)}
.l3{color:#fff;font-weight:700;font-size:var(--fs)}
.cta{color:var(--accent);font-weight:700;font-size:calc(var(--fs) - 4px)}.cta mark{color:#fff}`,
  html: `<div class="bg" data-bg="image_url"></div><div class="grad"></div>
<div class="wrap"><div class="brand"><img data-src="logo_url" alt=""><span data-bind="brand" data-hide="logo_url"></span></div>
<div class="hl l1" data-bind="title"></div><div class="hl l2" data-bind="deadline"></div><div class="l3" data-bind="level"></div><div class="hl l4" data-bind="country"></div><div class="cta" data-bind="cta"></div></div>`,
  fields: [
    I('image_url', 'Background photo', 'Images', '#e7a53c', '#2a1a0a'), { key: 'logo_url', label: 'Brand logo URL (blank = brand text)', kind: 'image', default: '', group: 'Brand' }, T('brand', 'Brand text', 'Scholarship Roar', 'Brand'),
    T('title', 'Line 1 – scholarship title', 'Charles Darwin University Scholarships'), T('deadline', 'Line 2 – deadline', 'Deadline: 31 January 2027'), T('level', 'Line 3 – level', 'Undergraduate / Master’s/ PhD'),
    T('country', 'Line 4 – country', 'Study in Australia'), T('cta', 'Call to action', 'Check “First Comment” for the complete guide.'), C('accent', 'Accent color', '#fbbf24'), R('fs', 'Text size', 16, 34, 23, 'px')
  ]
});

/* ---------------------------------------------------------------- TPL-09 */
TEMPLATES.push({
  id: 'TPL-09', slug: 'opportunity-flyer', name: 'Opportunity text flyer',
  desc: 'White flyer: logo + flag header, "fully funded" badge, coloured title, text blocks (benefits, how to apply) and a footer bar with website.',
  pages: ['PG-05 Opportunity Corners', 'PG-06 Scholars PhD (scholarship posts)', 'PG-26 Amberstudent (tables)'], refPages: ['PG-05', 'PG-06', 'PG-26'],
  size: [540, 540], font: 'Poppins',
  css: `
.card{background:#fff;color:#111;display:flex;flex-direction:column}
.hdr{display:flex;justify-content:space-between;align-items:center;padding:14px 22px 0}
.logo{height:34px;width:auto}.brandtxt{font-weight:800;font-size:15px;color:var(--accent)}
.flag{height:30px;width:auto;border:1px solid #ddd}
.badge{align-self:flex-start;margin:10px 22px 0;background:var(--accent);color:#fff;font-weight:800;font-size:13px;padding:3px 12px;border-radius:4px;text-transform:uppercase}
h1{margin:8px 22px 4px;font-size:var(--fs);line-height:1.18;font-weight:800;color:var(--accent)}
.sub{margin:0 22px 8px;font-size:12.5px;font-weight:600;color:#333}
.cols{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:4px 22px;flex:1;font-size:11.5px;line-height:1.45}
.cols h3{margin:0 0 3px;font-size:13px;color:var(--accent)}
.foot{background:var(--accent);color:#fff;text-align:center;font-weight:700;font-size:13px;padding:8px 10px}
.card[data-variant=doc] .badge,.card[data-variant=doc] .flag{display:none}
.card[data-variant=doc] .hdr{display:none}
.card[data-variant=doc] h1{text-align:center;text-transform:uppercase;color:#1b2a6b;margin-top:16px;font-size:calc(var(--fs) - 6px)}
.card[data-variant=doc] .sub{text-align:center;color:#1b2a6b;font-weight:800;font-size:15px}
.card[data-variant=doc] .cols{grid-template-columns:1fr;font-size:13.5px;line-height:1.5;gap:6px}
.card[data-variant=doc] .cols h3{color:#1b2a6b;font-size:14px;margin-top:4px}
.card[data-variant=doc] .foot{background:#fff;color:#111;text-align:left;font-weight:700;border-top:0}`,
  html: `<div class="hdr"><div><img class="logo" data-src="logo_url" alt=""><span class="brandtxt" data-bind="brand" data-hide="logo_url"></span></div><img class="flag" data-src="flag_url" alt=""></div>
<div class="badge" data-bind="badge"></div><h1 class="pre" data-bind="title"></h1><p class="sub pre" data-bind="subtitle"></p>
<div class="cols"><div><h3 data-bind="h1_label"></h3><div class="pre" data-bind="block1"></div></div><div><h3 data-bind="h2_label"></h3><div class="pre" data-bind="block2"></div></div></div>
<div class="foot" data-bind="footer"></div>`,
  fields: [
    { key: 'logo_url', label: 'Logo image URL (blank = brand text)', kind: 'image', default: '', group: 'Brand' }, T('brand', 'Brand text', 'OpportunitiesCorners', 'Brand'), { key: 'flag_url', label: 'Flag / country image (optional)', kind: 'image', default: '', group: 'Images' },
    T('badge', 'Badge', 'Fully funded'), A('title', 'Title', 'ETH Summer Fellowship 2027 in Switzerland'), A('subtitle', 'Sub-title', 'Open to all nationalities | Deadline: 25 January 2027'),
    T('h1_label', 'Left block heading', 'Benefits'), A('block1', 'Left block text', '• Round-trip flights\n• Accommodation and meals\n• Visa support\n• Monthly stipend'),
    T('h2_label', 'Right block heading', 'How to apply'), A('block2', 'Right block text', '• Prepare CV and motivation letter\n• Submit the online form\n• Upload transcripts\n• Wait for the result email'),
    T('footer', 'Footer / website', 'www.opportunitiescorners.com'), C('accent', 'Accent color', '#d62828'), R('fs', 'Title size', 20, 36, 28, 'px'), S('variant', 'Layout', [['flyer', 'Flyer (badge, two columns)'], ['doc', 'Document (centered title, one column)']], 'flyer')
  ]
});

/* ---------------------------------------------------------------- TPL-10 */
TEMPLATES.push({
  id: 'TPL-10', slug: 'brand-tip-square', name: 'Brand tip / meme square card',
  desc: 'Square brand-colour card: small logo, big title with highlighted words, illustration or meme image and a footer handle. Dark or light variants.',
  pages: ['PG-02 The CV Guys', 'PG-06 Scholars PhD (memes)'], refPages: ['PG-02', 'PG-06'],
  size: [540, 540], font: 'Poppins',
  css: `
.card{background:var(--bg);color:var(--fg);display:flex;flex-direction:column;align-items:center;text-align:center}
.card[data-variant=dark]{--fg:#fff}.card[data-variant=light]{--fg:#0b2a6b}
.logo{height:26px;width:auto;margin-top:18px}.brandtxt{margin-top:18px;font-weight:800;font-size:16px}
h1{margin:12px 28px 0;font-weight:800;font-size:var(--fs);line-height:1.18}
.card h1 mark{color:var(--hl)}
.img{flex:1;min-height:0;margin:14px 28px 0;width:calc(100% - 56px);display:flex;justify-content:center}
.img img{max-width:100%;max-height:100%;object-fit:contain;border-radius:var(--radius)}
.foot{margin:10px 0 14px;font-size:12px;font-weight:600;opacity:.9}`,
  html: `<img class="logo" data-src="logo_url" alt=""><span class="brandtxt" data-bind="brand" data-hide="logo_url"></span>
<h1 class="pre" data-bind="title" data-hl="highlight"></h1><div class="img"><img data-src="image_url" alt=""></div><div class="foot" data-bind="footer"></div>`,
  fields: [
    I('image_url', 'Illustration / meme image', 'Images', '#7fb2ff', '#1b46b4'), { key: 'logo_url', label: 'Logo image URL (blank = brand text)', kind: 'image', default: '', group: 'Brand' }, T('brand', 'Brand text', 'The CV Guy', 'Brand'),
    A('title', 'Title', '10 Companies on Your Target List'), T('highlight', 'Highlight words', 'Target List'), T('footer', 'Footer', 'thecvguy.net'),
    S('variant', 'Variant', ['dark', 'light'], 'dark'), C('bg', 'Background', '#1d4ed8'), C('hl', 'Highlight color', '#fde047'), R('fs', 'Title size', 20, 40, 30, 'px'), R('radius', 'Image corner radius', 0, 30, 12, 'px')
  ]
});

/* ---------------------------------------------------------------- TPL-11 */
TEMPLATES.push({
  id: 'TPL-11', slug: 'announcement-poster', name: 'Announcement / countdown poster',
  desc: 'Dark gradient poster: logo, small label, one huge word or number, supporting lines and a call-to-action button. Used for event, deadline and winner announcements.',
  pages: ['PG-31 Youth and Event (nextECA)'], refPages: ['PG-31'],
  size: [540, 675], font: 'Anton (condensed)',
  css: `
.card{background:linear-gradient(160deg,var(--bg1),var(--bg2));color:#fff;display:flex;flex-direction:column;align-items:center;text-align:center;padding:26px 28px}
.bgimg{position:absolute;inset:0;background-size:cover;background-position:center;opacity:var(--bgop)}
.card>*{position:relative}
.logo{height:36px;width:auto}.brandtxt{font-weight:800;font-size:22px;font-family:Poppins,sans-serif}
.label{margin-top:22px;font-family:Poppins,'Noto Sans Bengali',sans-serif;font-weight:700;letter-spacing:.14em;text-transform:uppercase;font-size:14px;color:var(--accent)}
.big{margin-top:6px;font-size:var(--big_size);line-height:1;font-weight:400;color:#fff;text-transform:uppercase}
.card .big mark{color:var(--accent)}
.lines{margin-top:10px;font-family:Poppins,'Noto Sans Bengali',sans-serif;font-size:17px;line-height:1.4;font-weight:500}
.cta{margin-top:auto;background:var(--accent);color:#111;font-family:Poppins,'Noto Sans Bengali',sans-serif;font-weight:800;font-size:16px;padding:12px 28px;border-radius:99px}
.url{margin-top:10px;font-family:Poppins,sans-serif;font-size:12px;opacity:.85}`,
  html: `<div class="bgimg" data-bg="image_url"></div><img class="logo" data-src="logo_url" alt=""><span class="brandtxt" data-bind="brand" data-hide="logo_url"></span>
<div class="label" data-bind="label"></div><div class="big pre" data-bind="big" data-hl="highlight"></div><div class="lines pre" data-bind="lines"></div>
<div class="cta" data-bind="cta"></div><div class="url" data-bind="url"></div>`,
  fields: [
    I('image_url', 'Background image (optional, faint)', 'Images', '#3b5bdb', '#0b1a4a', ''), { key: 'logo_url', label: 'Logo image URL (blank = brand text)', kind: 'image', default: '', group: 'Brand' }, T('brand', 'Brand text', 'nextECA', 'Brand'),
    T('label', 'Small label', 'Registration closing'), A('big', 'Big word / number', 'ONLY 03\nDAYS LEFT'), T('highlight', 'Highlight words', '03'),
    A('lines', 'Supporting lines', 'Case competition 2027\nOpen to all university students'), T('cta', 'Button text', 'Register now'), T('url', 'Link / handle', 'www.example.org'),
    C('bg1', 'Gradient from', '#1e3a8a'), C('bg2', 'Gradient to', '#0b1020'), C('accent', 'Accent color', '#facc15'), R('big_size', 'Big text size', 50, 120, 84, 'px'), R('bgop', 'Background image opacity', 0, 1, 0.25, '', 0.05)
  ]
});

/* ------------------------------------------------------------ build */
function refsFor(t, n = 6) {
  const out = [];
  for (const p of t.refPages) {
    const f = path.join(ROOT, 'reference', p, '_index.json');
    if (!fs.existsSync(f)) continue;
    const a = JSON.parse(fs.readFileSync(f, 'utf8')).filter(x => x.file);
    if (!a.length) continue;
    const per = Math.max(1, Math.round(n / t.refPages.length));
    const step = Math.max(1, Math.floor(a.length / per));
    for (let i = 0, c = 0; i < a.length && c < per; i += step, c++) out.push({ id: a[i].id, file: `reference/${p}/${a[i].file}`, post: a[i].post || '' });
  }
  return out;
}

const registry = [];
for (const t of TEMPLATES) {
  const refs = refsFor(t);
  const fm = FOCUSMAP[t.id];
  if (fm) {
    const [k, sel, zoom] = fm;
    t.fields = t.fields.concat(FOCUS(k, 'Photo', zoom));
    t.css += '\n' + sel + '{object-position:var(--' + k + '_x) var(--' + k + '_y);background-position:var(--' + k + '_x) var(--' + k + '_y);' + (zoom ? 'transform-origin:var(--' + k + '_x) var(--' + k + '_y);transform:scale(var(--' + k + '_zoom))' : '') + '}' + (t.id === 'TPL-02' ? '\n.photos{overflow:hidden}' : '');
  }
  const cfg = { id: t.id, name: t.name, size: t.size, font: t.font, refs: refs.map(r => r.id), fields: t.fields, presets: PRESETS[t.id] || null };
  const page = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${t.id} · ${t.name}</title>
<link rel="stylesheet" href="_core.css"><style>${t.css}</style></head>
<body><div class="app"><aside class="panel">
<a class="back" href="../index.html">&larr; All templates</a>
<h1><span id="tplId"></span> · <span id="tplName"></span></h1>
<div class="meta">Reference examples: <b id="tplRefs"></b></div>
<div class="btns"><button id="btnDl">Download PNG (1080px)</button><button id="btnCopy" class="sec">Copy settings</button><button id="btnLoad" class="sec">Load settings</button></div>
<div id="form"></div>
<p class="hint">One click: open this page with ?title=…&amp;image_url=…&amp;dl=1 to prefill and download automatically.</p>
</aside><main class="stage"><div id="scale"><div id="card" class="card">${t.html}</div></div></main></div>
<script src="_core.js"></script>
<script>PhotoCard.init(${JSON.stringify(cfg)});</script>
</body></html>`;
  const file = `${t.id}-${t.slug}.html`;
  fs.writeFileSync(path.join(OUT, file), page);
  registry.push({ id: t.id, name: t.name, file: `templates/${file}`, description: t.desc, size: t.size, sourcePages: t.pages, references: refs, presets: Object.keys(PRESETS[t.id] || {}), fields: t.fields.map(f => ({ key: f.key, label: f.label, kind: f.kind })) });
}
fs.writeFileSync(path.join(OUT, 'templates.json'), JSON.stringify(registry, null, 2));

/* index.html */
const cards = registry.map(r => `<article class="t"><div class="live"><iframe loading="lazy" tabindex="-1" src="${r.file}?embed=1" title="${r.id} live preview"></iframe></div><div class="thumbs">${r.references.slice(0, 4).map(x => `<img loading="lazy" src="${x.file}" alt="${x.id}" title="${x.id}" onerror="this.style.display='none'">`).join('')}</div>
<div class="b"><div class="id">${r.id}</div><h3>${r.name}</h3><p>${r.description}</p>
<div class="m">Size ${r.size[0]}×${r.size[1]} · ${r.fields.length} editable fields</div>
<div class="m">Source pages: ${r.sourcePages.join(', ')}</div>
<div class="m refs">Reference IDs: ${r.references.map(x => x.id).join(', ')}</div>
<div class="acts"><button class="pv" data-f="${r.file}" data-n="${r.id} ${r.name}">Preview</button><a class="open" href="${r.file}">Open editor &rarr;</a></div></div></article>`).join('\n');
fs.writeFileSync(path.join(ROOT, 'index.html'), `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Photo card templates</title>
<style>
*{box-sizing:border-box}body{margin:0;font:15px/1.45 system-ui,'Segoe UI',sans-serif;background:#eef0f4;color:#1b1f27}
header{background:#111827;color:#fff;padding:28px 32px}header h1{margin:0 0 6px;font-size:26px}header p{margin:0;color:#c3c9d6}
.count{display:inline-block;margin-top:12px;background:#2457d6;border-radius:99px;padding:4px 14px;font-weight:700}
main{max-width:1200px;margin:0 auto;padding:24px;display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:20px}
.t{background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 10px rgba(0,0,0,.08);display:flex;flex-direction:column}
.thumbs{display:grid;grid-template-columns:repeat(4,1fr);gap:2px;background:#222;min-height:60px}.thumbs img{width:100%;aspect-ratio:4/5;object-fit:cover;display:block}
.b{padding:14px 16px 16px;display:flex;flex-direction:column;gap:6px;flex:1}.id{font-weight:800;color:#2457d6;font-size:13px}
h3{margin:0;font-size:17px}p{margin:0;color:#445;font-size:13.5px}.m{font-size:12px;color:#667}.refs{word-break:break-word}
.live{position:relative;width:100%;aspect-ratio:4/5;background:#dde1ea;overflow:hidden}.live iframe{position:absolute;inset:0;width:100%;height:100%;border:0;pointer-events:none}
.acts{margin-top:auto;display:flex;gap:8px}.pv{border:0;background:#e6e9f0;color:#1b1f27;padding:8px 14px;border-radius:7px;font:600 15px system-ui;cursor:pointer}
#modal{position:fixed;inset:0;background:rgba(10,14,22,.8);display:none;flex-direction:column;z-index:9}#modal.on{display:flex}#modal .bar{color:#fff;padding:10px 16px;display:flex;justify-content:space-between;align-items:center}#modal button{background:#fff;border:0;border-radius:6px;padding:6px 12px;cursor:pointer;font-weight:600}#modal iframe{flex:1;border:0;background:#eef0f4;margin:0 16px 16px;border-radius:10px}
.open{background:#2457d6;color:#fff;text-decoration:none;padding:8px 14px;border-radius:7px;font-weight:600}
footer{max-width:1200px;margin:0 auto;padding:0 24px 32px;color:#667;font-size:13px}code{background:#e3e6ee;padding:1px 5px;border-radius:4px}
</style></head><body>
<header><h1>Photo card templates</h1><p>Merged from ${new Set(registry.flatMap(r => r.sourcePages)).size} reference pages. Each template is one self-contained HTML page: fill the fields, download a 1080px PNG.</p><span class="count">${registry.length} templates</span></header>
<main>
${cards}
</main>
<div id="modal"><div class="bar"><span id="mt"></span><button id="mc">Close</button></div><iframe id="mf" title="Template preview"></iframe></div>
<script>
const m=document.getElementById("modal"),f=document.getElementById("mf");
document.querySelectorAll(".pv").forEach(b=>b.onclick=()=>{f.src=b.dataset.f;document.getElementById("mt").textContent=b.dataset.n;m.classList.add("on")});
document.getElementById("mc").onclick=()=>{m.classList.remove("on");f.src="about:blank"};
document.addEventListener("keydown",e=>{if(e.key==="Escape")document.getElementById("mc").click()});
</script>
<footer>Code lives in <code>templates/</code> (push this to GitHub). Reference images live in <code>reference/</code> and stay out of the code repo. Template registry: <code>templates/templates.json</code>. Pattern notes: <code>Pattern notes.md</code>.</footer>
</body></html>`);
console.log('built', registry.length, 'templates');
