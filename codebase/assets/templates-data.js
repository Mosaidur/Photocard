/* PhotoCard Studio - template library. Every template is a list of editable layers (text, image, shape, icon, blur, video).
   Colour palettes are swappable: switching a palette replaces the palette colours everywhere in the document. */
(function (g) {
  const uid = () => Math.random().toString(36).slice(2, 9);
  const base = { x: 0, y: 0, w: 100, h: 100, rot: 0, opacity: 1, hidden: false, locked: false, anim: null };
  const T = (o) => Object.assign({}, base, { type: 'text', name: 'Text', w: 600, h: 100, font: 'Poppins', size: 48, weight: 700, italic: false, color: '#ffffff', align: 'left', lh: 1.2, ls: 0, caps: false, shadow: null, stroke: null, pill: null, hl: null, text: 'Text' }, o);
  const IMG = (o) => Object.assign({}, base, { type: 'image', name: 'Photo', src: '', fit: 'cover', fx: .5, fy: .5, zoom: 1, radius: 0, mask: 'rect', border: null, shadow: null, filter: { br: 1, ct: 1, sat: 1, blur: 0 }, hue: 210 }, o);
  const VID = (o) => Object.assign(IMG({ name: 'Video', hue: 215 }), { type: 'video', trimStart: 0, trimEnd: 0, vol: 1 }, o);
  const SH = (o) => Object.assign({}, base, { type: 'shape', name: 'Shape', shape: 'rect', fill: { type: 'solid', c1: '#ffffff' }, stroke: null, radius: 0, shadow: null }, o);
  const IC = (o) => Object.assign({}, base, { type: 'icon', name: 'Icon', w: 80, h: 80, icon: 'star', color: '#ffffff', bg: { on: false, c: '#000000' }, shadow: null }, o);
  const BL = (o) => Object.assign({}, base, { type: 'blur', name: 'Blur', shape: 'rect', mode: 'blur', amount: 22, radius: 14 }, o);
  const solid = c1 => ({ type: 'solid', c1 });
  const grad = (c1, c2, angle) => ({ type: 'linear', c1, c2, angle });
  const SHADOW = { on: true, c: 'rgba(0,0,0,.55)', blur: 18, x: 0, y: 6 };
  const hlc = (c, tc) => ({ words: '', mode: 'color', c, tc: tc || '#111111', pad: 8, r: 6 });
  const hlm = (c, tc) => ({ words: '', mode: 'marker', c, tc: tc || '#111111', pad: 7, r: 6 });

  const LIB = [];
  const add = (t) => LIB.push(t);

  /* ---------- TPL-01 ---------- */
  add({
    id: 'TPL-01', slug: 'full-bleed-news', name: 'Full-bleed photo news', size: [1080, 1350], type: 'News', pages: ['Bongo Wiki', 'Fact Buddy', 'The Delta Lens', 'Cablgram'], tags: ['photo', 'headline', 'highlight', 'sponsor bar'],
    palettes: [
      { name: 'Yellow marker', color: 'yellow', accent: '#ffd400', ink: '#111111', text: '#ffffff', panel: '#ffffff' },
      { name: 'Red / white', color: 'red', accent: '#ef2b2d', ink: '#ffffff', text: '#ffffff', panel: '#ffffff' },
      { name: 'Orange', color: 'orange', accent: '#f4a100', ink: '#111111', text: '#ffffff', panel: '#ffffff' },
      { name: 'Cyan', color: 'blue', accent: '#22d3ee', ink: '#06222a', text: '#ffffff', panel: '#ffffff' }
    ],
    bg: () => solid('#0b0b0b'),
    layers: P => [
      IMG({ name: 'Main photo', x: 0, y: 0, w: 1080, h: 1350, hue: 205 }),
      SH({ name: 'Bottom shade', x: 0, y: 520, w: 1080, h: 830, fill: grad('rgba(0,0,0,0)', 'rgba(0,0,0,.92)', 180) }),
      T({ name: 'Brand', x: 60, y: 56, w: 960, size: 44, weight: 800, align: 'center', color: P.text, text: 'BONGO WIKI', ls: 4, shadow: SHADOW }),
      SH({ name: 'Brand underline', x: 470, y: 118, w: 140, h: 8, radius: 4, fill: solid(P.accent) }),
      T({ name: 'Category', x: 60, y: 690, w: 300, size: 28, weight: 700, color: P.ink, text: 'WORLD', align: 'center', pill: { on: true, c: P.accent, pad: 14, r: 8, fit: 'text' }, ls: 2 }),
      T({ name: 'Headline', x: 60, y: 760, w: 960, size: 70, weight: 800, align: 'center', lh: 1.18, color: P.text, shadow: SHADOW, hl: Object.assign(hlc(P.accent), { words: 'highlighted words' }), text: 'Your headline goes here with some highlighted words that pop' }),
      T({ name: 'Date / source', x: 60, y: 1118, w: 960, size: 26, weight: 500, align: 'center', color: 'rgba(255,255,255,.8)', text: '04 DECEMBER 2026  •  SOURCE : TBS' }),
      SH({ name: 'Sponsor bar', x: 0, y: 1210, w: 1080, h: 140, fill: solid(P.panel) }),
      T({ name: 'Sponsor text', x: 60, y: 1252, w: 960, size: 34, weight: 700, align: 'center', color: '#111111', text: 'Your sponsor message here' })
    ]
  });

  /* ---------- TPL-02 ---------- */
  add({
    id: 'TPL-02', slug: 'split-news', name: 'Split news (photo + headline panel)', size: [1080, 1350], type: 'News', pages: ['The Headline', 'The Newsly', 'KBKH Science', 'Life on DIU', 'Teez Feed'], tags: ['split', 'panel', 'logo badge', 'marker'],
    palettes: [
      { name: 'White / red marker', color: 'white', accent: '#e11d2e', ink: '#111111', panel: '#ffffff', onAccent: '#ffffff', foot: '#e11d2e' },
      { name: 'Dark / purple', color: 'dark', accent: '#6d3cff', ink: '#ffffff', panel: '#111111', onAccent: '#ffffff', foot: '#6d3cff' },
      { name: 'Yellow marker', color: 'yellow', accent: '#f5c518', ink: '#111111', panel: '#f1f1f1', onAccent: '#111111', foot: '#f5c518' },
      { name: 'Navy / amber', color: 'blue', accent: '#f59e0b', ink: '#ffffff', panel: '#0b1f4d', onAccent: '#111111', foot: '#f59e0b' }
    ],
    bg: () => solid('#ffffff'),
    layers: P => [
      SH({ name: 'Panel', x: 0, y: 760, w: 1080, h: 590, fill: solid(P.panel) }),
      IMG({ name: 'Main photo', x: 0, y: 0, w: 1080, h: 780, hue: 15 }),
      SH({ name: 'Badge ring', x: 462, y: 692, w: 156, h: 156, shape: 'ellipse', fill: solid(P.panel) }),
      SH({ name: 'Badge', x: 474, y: 704, w: 132, h: 132, shape: 'ellipse', fill: solid(P.accent) }),
      T({ name: 'Badge letter', x: 474, y: 738, w: 132, size: 64, weight: 800, align: 'center', color: P.onAccent, text: 'N' }),
      T({ name: 'Headline', x: 70, y: 880, w: 940, size: 56, weight: 800, align: 'center', lh: 1.25, color: P.ink, hl: Object.assign(hlm(P.accent, P.onAccent), { words: 'key words' }), text: 'A strong headline with a few key words highlighted for emphasis' }),
      T({ name: 'Sub line', x: 70, y: 1170, w: 940, size: 26, weight: 500, align: 'center', color: P.ink, opacity: .7, text: 'Short supporting line  •  04 DEC 2026' }),
      SH({ name: 'Footer bar', x: 0, y: 1270, w: 1080, h: 80, fill: solid(P.foot) }),
      T({ name: 'Footer text', x: 60, y: 1292, w: 960, size: 26, weight: 700, align: 'center', color: P.onAccent, text: 'FOLLOW FOR DAILY UPDATES', ls: 3 })
    ]
  });

  /* ---------- TPL-03 ---------- */
  add({
    id: 'TPL-03', slug: 'editorial-explainer', name: 'Editorial explainer (headline + framed image)', size: [1080, 1350], type: 'Explainer', pages: ['TBS Graduates', 'Science Galaxy', 'Biggan Priyo'], tags: ['serif', 'frame', 'gradient', 'sponsor'],
    palettes: [
      { name: 'Cream / gold', color: 'yellow', g1: '#fff9e0', g2: '#ffd84a', ink: '#111111', accent: '#e11d48', frame: '#111111', band: '#e11d48' },
      { name: 'White / blue', color: 'white', g1: '#ffffff', g2: '#eef1f7', ink: '#111111', accent: '#1d4ed8', frame: '#ffffff', band: '#111111' },
      { name: 'Royal blue', color: 'blue', g1: '#0b22d6', g2: '#0a169f', ink: '#ffffff', accent: '#ffe600', frame: '#ffffff', band: '#ffffff' },
      { name: 'Mint', color: 'green', g1: '#e6fff4', g2: '#9bf0c8', ink: '#06281a', accent: '#047857', frame: '#06281a', band: '#047857' }
    ],
    bg: P => grad(P.g1, P.g2, 160),
    layers: P => [
      T({ name: 'Category', x: 60, y: 70, w: 300, size: 26, weight: 700, color: P.band === '#ffffff' ? '#0a169f' : '#ffffff', text: 'WRITEUP', align: 'center', pill: { on: true, c: P.band, pad: 14, r: 8, fit: 'text' }, ls: 2 }),
      T({ name: 'Headline', x: 70, y: 170, w: 940, size: 66, weight: 800, font: 'Merriweather', align: 'center', lh: 1.25, color: P.ink, hl: Object.assign(hlc(P.accent), { words: 'explained' }), text: 'The big idea behind the story, explained simply' }),
      IMG({ name: 'Framed photo', x: 120, y: 600, w: 840, h: 540, border: { w: 8, c: P.frame }, radius: 6, shadow: SHADOW, hue: 150 }),
      T({ name: 'Credit', x: 120, y: 1160, w: 840, size: 22, weight: 600, align: 'right', color: P.ink, opacity: .65, text: 'PHOTO: CREDIT' }),
      SH({ name: 'Sponsor strip', x: 0, y: 1240, w: 1080, h: 110, fill: solid(P.band === '#ffffff' ? '#ffffff' : '#111111') }),
      T({ name: 'Sponsor text', x: 60, y: 1276, w: 960, size: 30, weight: 700, align: 'center', color: P.band === '#ffffff' ? '#111' : '#ffffff', text: 'Your sponsor message' })
    ]
  });

  /* ---------- TPL-04 ---------- */
  add({
    id: 'TPL-04', slug: 'quote-portrait', name: 'Quote card with portrait', size: [1080, 1200], type: 'Quote', pages: ['TBS Graduates', 'Inspiring Lives'], tags: ['quote', 'portrait', 'circle photo'],
    palettes: [
      { name: 'Deep blue', color: 'blue', bg: '#0f2a6b', bg2: '#0a1a4a', text: '#ffffff', accent: '#ffd400', band: '#ffd400', bandInk: '#111111' },
      { name: 'Charcoal gold', color: 'dark', bg: '#1b1b1f', bg2: '#0c0c0e', text: '#f5f5f5', accent: '#e0b44c', band: '#e0b44c', bandInk: '#111111' },
      { name: 'Light paper', color: 'white', bg: '#fbf7ef', bg2: '#efe6d3', text: '#1c1c1c', accent: '#c2410c', band: '#1c1c1c', bandInk: '#ffffff' },
      { name: 'Crimson', color: 'red', bg: '#9f1239', bg2: '#4c0519', text: '#ffffff', accent: '#fde68a', band: '#fde68a', bandInk: '#4c0519' }
    ],
    bg: P => grad(P.bg, P.bg2, 180),
    layers: P => [
      IMG({ name: 'Portrait', x: 390, y: 90, w: 300, h: 300, mask: 'circle', border: { w: 10, c: P.accent }, shadow: SHADOW, hue: 25 }),
      IC({ name: 'Quote mark', x: 470, y: 420, w: 140, h: 140, icon: 'quote', color: P.accent }),
      T({ name: 'Quote', x: 100, y: 580, w: 880, size: 52, weight: 600, font: 'Playfair Display', italic: true, align: 'center', lh: 1.32, color: P.text, hl: Object.assign(hlc(P.accent), { words: 'your own' }), text: 'Write the quote here. Keep it short, strong and in your own words.' }),
      T({ name: 'Name', x: 100, y: 960, w: 880, size: 38, weight: 800, align: 'center', color: P.accent, text: 'Person Name' }),
      T({ name: 'Role', x: 100, y: 1012, w: 880, size: 26, weight: 500, align: 'center', color: P.text, opacity: .8, text: 'Role or organisation' }),
      SH({ name: 'Brand band', x: 0, y: 1110, w: 1080, h: 90, fill: solid(P.band) }),
      T({ name: 'Brand', x: 60, y: 1135, w: 960, size: 28, weight: 800, align: 'center', color: P.bandInk, text: 'YOUR PAGE NAME', ls: 4 })
    ]
  });

  /* ---------- TPL-05 ---------- */
  add({
    id: 'TPL-05', slug: 'web-news-card', name: 'Web-style news card (header bar + photo)', size: [1080, 1350], type: 'News', pages: ['The Daily Corporate', 'The Frontpage', 'Fintech News'], tags: ['header bar', 'white', 'link footer'],
    palettes: [
      { name: 'Blue', color: 'blue', head: '#1d4ed8', onHead: '#ffffff', ink: '#111111', paper: '#ffffff', accent: '#1d4ed8' },
      { name: 'Red', color: 'red', head: '#c8102e', onHead: '#ffffff', ink: '#111111', paper: '#ffffff', accent: '#c8102e' },
      { name: 'Green', color: 'green', head: '#047857', onHead: '#ffffff', ink: '#06281a', paper: '#f4fff9', accent: '#047857' },
      { name: 'Black', color: 'dark', head: '#111111', onHead: '#ffffff', ink: '#111111', paper: '#ffffff', accent: '#f5c518' }
    ],
    bg: P => solid(P.paper),
    layers: P => [
      SH({ name: 'Header', x: 0, y: 0, w: 1080, h: 120, fill: solid(P.head) }),
      SH({ name: 'Logo', x: 40, y: 24, w: 72, h: 72, shape: 'ellipse', fill: solid(P.onHead) }),
      T({ name: 'Logo letter', x: 40, y: 38, w: 72, size: 40, weight: 800, align: 'center', color: P.head, text: 'D' }),
      T({ name: 'Site name', x: 132, y: 36, w: 600, size: 40, weight: 800, color: P.onHead, text: 'The Daily Corporate' }),
      T({ name: 'Live tag', x: 800, y: 40, w: 240, size: 24, weight: 800, align: 'center', color: P.head, text: 'TOP STORY', pill: { on: true, c: P.onHead, pad: 12, r: 20, fit: 'text' } }),
      IMG({ name: 'Main photo', x: 0, y: 120, w: 1080, h: 640, hue: 190 }),
      T({ name: 'Headline', x: 60, y: 800, w: 960, size: 60, weight: 800, lh: 1.2, color: P.ink, hl: Object.assign(hlc(P.accent), { words: 'headline' }), text: 'Write the main headline here so readers get the point at once' }),
      T({ name: 'Meta', x: 60, y: 1130, w: 960, size: 26, weight: 500, color: P.ink, opacity: .65, text: 'By Staff Reporter  •  04 Dec 2026  •  5 min read' }),
      SH({ name: 'Footer', x: 0, y: 1250, w: 1080, h: 100, fill: solid(P.head) }),
      IC({ name: 'Link icon', x: 60, y: 1275, w: 50, h: 50, icon: 'link', color: P.onHead }),
      T({ name: 'Link text', x: 130, y: 1280, w: 880, size: 30, weight: 700, color: P.onHead, text: 'Read the full story: yoursite.com/story' })
    ]
  });

  /* ---------- TPL-06 ---------- */
  add({
    id: 'TPL-06', slug: 'label-headline-bottom', name: 'Label + headline at the bottom', size: [1080, 1350], type: 'News', pages: ['604 Now', 'Viral Politics', 'The Noiseless News'], tags: ['label', 'accent bar', 'dark shade'],
    palettes: [
      { name: 'Red label', color: 'red', accent: '#ef2b2d', text: '#ffffff', ink: '#ffffff' },
      { name: 'Yellow label', color: 'yellow', accent: '#ffd400', text: '#ffffff', ink: '#111111' },
      { name: 'Blue label', color: 'blue', accent: '#3b82f6', text: '#ffffff', ink: '#ffffff' },
      { name: 'Green label', color: 'green', accent: '#22c55e', text: '#ffffff', ink: '#06281a' }
    ],
    bg: () => solid('#000000'),
    layers: P => [
      IMG({ name: 'Main photo', x: 0, y: 0, w: 1080, h: 1350, hue: 280 }),
      SH({ name: 'Shade', x: 0, y: 450, w: 1080, h: 900, fill: grad('rgba(0,0,0,0)', 'rgba(0,0,0,.94)', 180) }),
      T({ name: 'Label', x: 60, y: 60, w: 300, size: 30, weight: 800, color: P.ink, text: 'EXCLUSIVE', pill: { on: true, c: P.accent, pad: 16, r: 6, fit: 'text' }, ls: 3 }),
      SH({ name: 'Accent bar', x: 60, y: 840, w: 12, h: 330, radius: 6, fill: solid(P.accent) }),
      T({ name: 'Headline', x: 100, y: 830, w: 900, size: 78, weight: 800, lh: 1.15, color: P.text, shadow: SHADOW, hl: Object.assign(hlc(P.accent), { words: 'headline' }), text: 'Put the big headline at the bottom of the photo' }),
      T({ name: 'Brand tag', x: 60, y: 1240, w: 960, size: 28, weight: 700, color: 'rgba(255,255,255,.85)', text: '@yourpage  •  yourwebsite.com', align: 'left' })
    ]
  });

  /* ---------- TPL-07 ---------- */
  add({
    id: 'TPL-07', slug: 'infographic-data', name: 'Infographic / data card', size: [1080, 1350], type: 'Infographic', pages: ['Infogram', 'Fintech News', 'KBKH Science'], tags: ['numbers', 'icons', 'stats'],
    palettes: [
      { name: 'Midnight', color: 'dark', bg: '#0c1226', card: '#162044', accent: '#38bdf8', text: '#ffffff', sub: '#9fb0d8' },
      { name: 'Paper', color: 'white', bg: '#f7f7fb', card: '#ffffff', accent: '#4f46e5', text: '#14142b', sub: '#5b5b7a' },
      { name: 'Forest', color: 'green', bg: '#052e1f', card: '#0b4a32', accent: '#facc15', text: '#ffffff', sub: '#a7d9c2' },
      { name: 'Sunset', color: 'orange', bg: '#2a0f1f', card: '#431a2f', accent: '#fb923c', text: '#ffffff', sub: '#e9b5c9' }
    ],
    bg: P => solid(P.bg),
    layers: P => {
      const blocks = [['Stat one', 'chart', '72%', 'of users prefer short videos'], ['Stat two', 'bolt', '3.2x', 'faster with automation'], ['Stat three', 'globe', '150M', 'people reached worldwide']];
      const out = [
        T({ name: 'Title', x: 70, y: 70, w: 940, size: 62, weight: 800, lh: 1.15, color: P.text, hl: Object.assign(hlc(P.accent), { words: 'numbers' }), text: 'The numbers that matter this year' }),
        T({ name: 'Subtitle', x: 70, y: 250, w: 940, size: 28, weight: 500, color: P.sub, text: 'Key facts at a glance  •  Updated December 2026' })
      ];
      const icons = ['chat', 'bolt', 'globe'];
      blocks.forEach((b, i) => {
        const y = 350 + i * 270;
        out.push(SH({ name: b[0] + ' card', x: 70, y, w: 940, h: 230, radius: 28, fill: solid(P.card) }));
        out.push(IC({ name: b[0] + ' icon', x: 110, y: y + 55, w: 120, h: 120, icon: icons[i], color: P.bg, bg: { on: true, c: P.accent, r: 60 } }));
        out.push(T({ name: b[0] + ' number', x: 270, y: y + 30, w: 700, size: 104, weight: 800, color: P.accent, text: b[2] }));
        out.push(T({ name: b[0] + ' label', x: 270, y: y + 150, w: 700, size: 30, weight: 500, color: P.text, text: b[3] }));
      });
      out.push(T({ name: 'Source', x: 70, y: 1200, w: 940, size: 24, weight: 500, color: P.sub, text: 'Source: your authentic source link here' }));
      out.push(T({ name: 'Brand', x: 70, y: 1260, w: 940, size: 30, weight: 800, color: P.text, text: '@yourpage', ls: 2 }));
      return out;
    }
  });

  /* ---------- TPL-08 ---------- */
  add({
    id: 'TPL-08', slug: 'photo-highlight-lines', name: 'Photo with highlighted text lines', size: [1080, 1080], type: 'Opportunity', pages: ['Scholars Roar', 'Scholars PhD', 'Opportunity Corners'], tags: ['scholarship', 'marker lines', 'photo'],
    palettes: [
      { name: 'Yellow lines', color: 'yellow', accent: '#ffd400', ink: '#111111', text: '#ffffff' },
      { name: 'Red lines', color: 'red', accent: '#ef2b2d', ink: '#ffffff', text: '#ffffff' },
      { name: 'Blue lines', color: 'blue', accent: '#2563eb', ink: '#ffffff', text: '#ffffff' },
      { name: 'White lines', color: 'white', accent: '#ffffff', ink: '#111111', text: '#ffffff' }
    ],
    bg: () => solid('#000'),
    layers: P => [
      IMG({ name: 'Background photo', x: 0, y: 0, w: 1080, h: 1080, hue: 235, filter: { br: .8, ct: 1.05, sat: 1.1, blur: 0 } }),
      SH({ name: 'Dim', x: 0, y: 0, w: 1080, h: 1080, fill: grad('rgba(0,0,0,.35)', 'rgba(0,0,0,.7)', 180) }),
      T({ name: 'Brand', x: 60, y: 54, w: 960, size: 34, weight: 800, align: 'center', color: P.text, text: 'SCHOLARS ROAR', ls: 5 }),
      T({ name: 'Line 1', x: 90, y: 330, w: 900, size: 76, weight: 800, align: 'center', color: P.ink, text: 'FULLY FUNDED', pill: { on: true, c: P.accent, pad: 18, r: 10, fit: 'text' } }),
      T({ name: 'Line 2', x: 90, y: 470, w: 900, size: 76, weight: 800, align: 'center', color: P.ink, text: 'MASTERS SCHOLARSHIP', pill: { on: true, c: P.accent, pad: 18, r: 10, fit: 'text' } }),
      T({ name: 'Line 3', x: 90, y: 610, w: 900, size: 76, weight: 800, align: 'center', color: P.ink, text: 'IN GERMANY 2027', pill: { on: true, c: P.accent, pad: 18, r: 10, fit: 'text' } }),
      T({ name: 'Deadline', x: 90, y: 860, w: 900, size: 38, weight: 600, align: 'center', color: P.text, text: 'Apply by 30 December 2026' }),
      T({ name: 'Link', x: 90, y: 960, w: 900, size: 28, weight: 600, align: 'center', color: 'rgba(255,255,255,.8)', text: 'Link in comments  •  Save this post' })
    ]
  });

  /* ---------- TPL-09 ---------- */
  add({
    id: 'TPL-09', slug: 'opportunity-flyer', name: 'Opportunity text flyer', size: [1080, 1080], type: 'Opportunity', pages: ['Amberstudent', 'The CV Guys', 'Opportunity Corners'], tags: ['flyer', 'checklist', 'cta button', 'badge'],
    palettes: [
      { name: 'Navy flyer', color: 'blue', bg: '#f4f6fb', head: '#0b1f4d', onHead: '#ffffff', ink: '#14142b', accent: '#f59e0b', onAccent: '#111111' },
      { name: 'Pink document', color: 'pink', bg: '#fff1f5', head: '#be185d', onHead: '#ffffff', ink: '#3b0a22', accent: '#111111', onAccent: '#ffffff' },
      { name: 'Green flyer', color: 'green', bg: '#f1fbf5', head: '#065f46', onHead: '#ffffff', ink: '#06281a', accent: '#facc15', onAccent: '#111111' },
      { name: 'Dark', color: 'dark', bg: '#101216', head: '#1f232b', onHead: '#ffffff', ink: '#f2f2f2', accent: '#38bdf8', onAccent: '#06222a' }
    ],
    bg: P => solid(P.bg),
    layers: P => {
      const out = [
        SH({ name: 'Header band', x: 0, y: 0, w: 1080, h: 300, fill: solid(P.head) }),
        T({ name: 'Kicker', x: 70, y: 56, w: 700, size: 26, weight: 700, color: P.accent, text: 'NOW OPEN  •  APPLY TODAY', ls: 3 }),
        T({ name: 'Title', x: 70, y: 110, w: 940, size: 68, weight: 800, lh: 1.1, color: P.onHead, text: 'Graduate Internship Programme 2027' })
      ];
      ['Open to final-year students', 'Paid for 6 months', 'Mentoring from industry leaders', 'Remote and on-site options'].forEach((s, i) => {
        const y = 360 + i * 110;
        out.push(IC({ name: 'Tick ' + (i + 1), x: 70, y, w: 64, h: 64, icon: 'check', color: P.onAccent, bg: { on: true, c: P.accent, r: 32 } }));
        out.push(T({ name: 'Point ' + (i + 1), x: 160, y: y + 8, w: 850, size: 40, weight: 600, color: P.ink, text: s }));
      });
      out.push(T({ name: 'Button', x: 70, y: 850, w: 520, size: 38, weight: 800, align: 'center', color: P.onAccent, text: 'APPLY NOW  →', pill: { on: true, c: P.accent, pad: 24, r: 18, fit: 'text' } }));
      out.push(SH({ name: 'Deadline badge', x: 780, y: 760, w: 230, h: 230, shape: 'ellipse', rot: -10, fill: solid(P.accent) }));
      out.push(T({ name: 'Deadline badge text', x: 780, y: 812, w: 230, size: 34, weight: 800, align: 'center', color: P.onAccent, rot: -10, lh: 1.15, text: 'DEADLINE\n20 DEC' }));
      out.push(T({ name: 'Footer', x: 70, y: 1010, w: 940, size: 24, weight: 600, color: P.ink, opacity: .65, text: 'yourwebsite.com  •  @yourpage' }));
      return out;
    }
  });

  /* ---------- TPL-10 ---------- */
  add({
    id: 'TPL-10', slug: 'brand-tip-square', name: 'Brand tip / illustration square', size: [1080, 1080], type: 'Brand', pages: ['The CV Guys', 'AI Varsity Bangla', 'Coding Chops'], tags: ['tip', 'illustration', 'square', 'icon panel'],
    palettes: [
      { name: 'Blue / yellow', color: 'blue', bg: '#1d4ed8', text: '#ffffff', accent: '#fde047', panel1: '#0f2380', panel2: '#1a37b8', icon: '#8db4ff' },
      { name: 'White / blue', color: 'white', bg: '#ffffff', text: '#0b1f4d', accent: '#1d4ed8', panel1: '#e0e9ff', panel2: '#c7d7ff', icon: '#1d4ed8' },
      { name: 'Black / lime', color: 'dark', bg: '#0a0a0a', text: '#ffffff', accent: '#a3e635', panel1: '#18181b', panel2: '#27272a', icon: '#a3e635' },
      { name: 'Purple / pink', color: 'pink', bg: '#5b21b6', text: '#ffffff', accent: '#f9a8d4', panel1: '#3b0f80', panel2: '#6d28d9', icon: '#f0abfc' }
    ],
    bg: P => solid(P.bg),
    layers: P => [
      T({ name: 'Brand', x: 60, y: 40, w: 960, size: 30, weight: 800, align: 'center', color: P.text, text: 'AI Info' }),
      T({ name: 'Headline', x: 60, y: 96, w: 960, size: 66, weight: 800, align: 'center', lh: 1.1, color: P.text, hl: Object.assign(hlc(P.accent), { words: 'tool' }), text: 'AI is a tool, not a shortcut' }),
      SH({ name: 'Illustration panel', x: 140, y: 290, w: 800, h: 700, radius: 28, fill: grad(P.panel1, P.panel2, 135) }),
      IC({ name: 'Big icon', x: 340, y: 450, w: 400, h: 400, icon: 'chip', color: P.icon }),
      T({ name: 'Icon label', x: 340, y: 590, w: 400, size: 120, weight: 900, align: 'center', color: P.accent, font: 'Poppins', text: 'AI' }),
      T({ name: 'Footer', x: 60, y: 1022, w: 960, size: 26, weight: 700, align: 'center', color: P.text, opacity: .9, text: 'Follow for daily AI tips' })
    ]
  });

  /* ---------- TPL-11 ---------- */
  add({
    id: 'TPL-11', slug: 'announcement-countdown', name: 'Announcement / countdown poster', size: [1080, 1350], type: 'Poster', pages: ['Youth and Event', 'Life on DIU'], tags: ['event', 'countdown', 'date', 'cta'],
    palettes: [
      { name: 'Electric', color: 'blue', g1: '#1e1b4b', g2: '#4338ca', text: '#ffffff', accent: '#facc15', onAccent: '#111111', box: 'rgba(255,255,255,.14)' },
      { name: 'Hot red', color: 'red', g1: '#450a0a', g2: '#b91c1c', text: '#ffffff', accent: '#fde68a', onAccent: '#450a0a', box: 'rgba(255,255,255,.14)' },
      { name: 'Teal', color: 'green', g1: '#042f2e', g2: '#0f766e', text: '#ffffff', accent: '#fde047', onAccent: '#042f2e', box: 'rgba(255,255,255,.14)' },
      { name: 'Light', color: 'white', g1: '#ffffff', g2: '#e9eefb', text: '#0f172a', accent: '#2563eb', onAccent: '#ffffff', box: 'rgba(15,23,42,.07)' }
    ],
    bg: P => grad(P.g1, P.g2, 160),
    layers: P => {
      const out = [
        T({ name: 'Tag', x: 60, y: 90, w: 400, size: 28, weight: 800, color: P.onAccent, text: 'ANNOUNCEMENT', align: 'center', pill: { on: true, c: P.accent, pad: 16, r: 30, fit: 'text' }, ls: 4 }),
        T({ name: 'Title', x: 60, y: 200, w: 960, size: 112, weight: 900, font: 'Poppins', lh: 1.02, color: P.text, hl: Object.assign(hlc(P.accent), { words: 'summit' }), text: 'Youth Tech Summit 2027' }),
        T({ name: 'Date', x: 60, y: 560, w: 960, size: 44, weight: 700, color: P.text, text: '15 JANUARY 2027  •  10:00 AM' }),
        T({ name: 'Venue', x: 60, y: 626, w: 960, size: 32, weight: 500, color: P.text, opacity: .85, text: 'Venue name, City' })
      ];
      [['12', 'DAYS'], ['08', 'HOURS'], ['45', 'MINS']].forEach((b, i) => {
        const x = 60 + i * 330;
        out.push(SH({ name: b[1] + ' box', x, y: 760, w: 300, h: 300, radius: 32, fill: solid(P.box) }));
        out.push(T({ name: b[1] + ' number', x, y: 810, w: 300, size: 150, weight: 900, align: 'center', color: P.accent, text: b[0] }));
        out.push(T({ name: b[1] + ' label', x, y: 990, w: 300, size: 30, weight: 700, align: 'center', color: P.text, text: b[1], ls: 4 }));
      });
      out.push(T({ name: 'Button', x: 60, y: 1150, w: 600, size: 44, weight: 800, align: 'center', color: P.onAccent, text: 'REGISTER FREE  →', pill: { on: true, c: P.accent, pad: 26, r: 22, fit: 'text' } }));
      out.push(T({ name: 'Link', x: 60, y: 1270, w: 960, size: 26, weight: 600, color: P.text, opacity: .8, text: 'yourwebsite.com/register  •  @yourpage' }));
      return out;
    }
  });

  /* ---------- TPL-12 (reel) ---------- */
  add({
    id: 'TPL-12', slug: 'reel-news-lower-third', name: 'Reel: news lower-third over video', size: [1080, 1920], type: 'Video', pages: ['The Newsly', 'Bongo Wiki'], tags: ['reel', '9:16', 'video', 'lower third', 'animated'],
    palettes: [
      { name: 'Red news', color: 'red', accent: '#ef2b2d', onAccent: '#ffffff', panel: 'rgba(0,0,0,.78)', text: '#ffffff' },
      { name: 'Yellow news', color: 'yellow', accent: '#ffd400', onAccent: '#111111', panel: 'rgba(0,0,0,.78)', text: '#ffffff' },
      { name: 'Blue news', color: 'blue', accent: '#2563eb', onAccent: '#ffffff', panel: 'rgba(5,15,40,.82)', text: '#ffffff' }
    ],
    bg: () => solid('#000'),
    layers: P => [
      VID({ name: 'Video', x: 0, y: 0, w: 1080, h: 1920 }),
      SH({ name: 'Top shade', x: 0, y: 0, w: 1080, h: 360, fill: grad('rgba(0,0,0,.65)', 'rgba(0,0,0,0)', 180) }),
      SH({ name: 'Brand badge', x: 50, y: 70, w: 84, h: 84, shape: 'ellipse', fill: solid(P.accent) }),
      T({ name: 'Brand letter', x: 50, y: 92, w: 84, size: 46, weight: 800, align: 'center', color: P.onAccent, text: 'N' }),
      T({ name: 'Brand', x: 152, y: 92, w: 600, size: 40, weight: 800, color: '#ffffff', shadow: SHADOW, text: 'The Newsly' }),
      SH({ name: 'Lower panel', x: 0, y: 1260, w: 1080, h: 520, fill: solid(P.panel), anim: { type: 'slideUp', delay: .2, dur: .6 } }),
      T({ name: 'Tag', x: 60, y: 1190, w: 300, size: 32, weight: 800, color: P.onAccent, text: 'BREAKING', align: 'center', pill: { on: true, c: P.accent, pad: 16, r: 8, fit: 'text' }, ls: 4, anim: { type: 'pop', delay: .5, dur: .6 } }),
      T({ name: 'Headline', x: 60, y: 1310, w: 960, size: 66, weight: 800, lh: 1.15, color: P.text, hl: Object.assign(hlc(P.accent), { words: 'headline' }), text: 'Write the headline for the video here in two or three lines', anim: { type: 'slideUp', delay: .7, dur: .6 } }),
      SH({ name: 'Ticker bar', x: 0, y: 1780, w: 1080, h: 80, fill: solid(P.accent) }),
      T({ name: 'Ticker', x: 40, y: 1798, w: 1000, size: 30, weight: 800, color: P.onAccent, text: 'FOLLOW FOR MORE UPDATES  •  SOURCE LINK IN COMMENTS', ls: 2 })
    ]
  });

  /* ---------- TPL-13 (reel) ---------- */
  add({
    id: 'TPL-13', slug: 'reel-big-caption', name: 'Reel: big animated caption + CTA', size: [1080, 1920], type: 'Video', pages: ['AI Varsity Bangla', 'Coding Chops', 'The CV Guys'], tags: ['reel', '9:16', 'video', 'captions', 'tips', 'animated'],
    palettes: [
      { name: 'Lime pop', color: 'green', accent: '#a3e635', onAccent: '#0a0a0a', text: '#ffffff', dim: 'rgba(0,0,0,.5)' },
      { name: 'Pink pop', color: 'pink', accent: '#f472b6', onAccent: '#1a0212', text: '#ffffff', dim: 'rgba(20,0,20,.5)' },
      { name: 'Gold', color: 'yellow', accent: '#fbbf24', onAccent: '#1c1300', text: '#ffffff', dim: 'rgba(0,0,0,.5)' }
    ],
    bg: () => solid('#050505'),
    layers: P => [
      VID({ name: 'Video', x: 0, y: 0, w: 1080, h: 1920 }),
      SH({ name: 'Dim', x: 0, y: 0, w: 1080, h: 1920, fill: solid(P.dim) }),
      T({ name: 'Label', x: 60, y: 160, w: 460, size: 32, weight: 800, color: P.onAccent, text: '3 CAREER TIPS', pill: { on: true, c: P.accent, pad: 16, r: 10, fit: 'text' }, ls: 3 }),
      T({ name: 'Line 1', x: 60, y: 520, w: 960, size: 110, weight: 900, color: P.text, lh: 1.05, hl: Object.assign(hlc(P.accent), { words: 'CV' }), text: 'Fix your CV first', shadow: SHADOW, anim: { type: 'slideUp', delay: .4, dur: .6 } }),
      T({ name: 'Line 2', x: 60, y: 880, w: 960, size: 110, weight: 900, color: P.text, lh: 1.05, hl: Object.assign(hlc(P.accent), { words: 'proof' }), text: 'Show real proof', shadow: SHADOW, anim: { type: 'slideUp', delay: 1.6, dur: .6 } }),
      T({ name: 'Line 3', x: 60, y: 1240, w: 960, size: 110, weight: 900, color: P.text, lh: 1.05, hl: Object.assign(hlc(P.accent), { words: 'network' }), text: 'Grow your network', shadow: SHADOW, anim: { type: 'slideUp', delay: 2.8, dur: .6 } }),
      T({ name: 'CTA', x: 60, y: 1600, w: 700, size: 46, weight: 800, align: 'center', color: P.onAccent, text: 'FOLLOW FOR MORE  →', pill: { on: true, c: P.accent, pad: 26, r: 40, fit: 'text' }, anim: { type: 'pop', delay: 4, dur: .7 } })
    ]
  });

  /* ---------- TPL-14 (video + blur) ---------- */
  add({
    id: 'TPL-14', slug: 'video-blur-brand', name: 'Video with blur boxes + brand badge + subtitle bar', size: [1080, 1920], type: 'Video', pages: ['Any page'], tags: ['video', 'blur', 'pixelate', 'privacy', 'subtitle', 'badge'],
    palettes: [
      { name: 'Clean white', color: 'white', accent: '#ffffff', onAccent: '#111111', bar: 'rgba(0,0,0,.65)' },
      { name: 'Yellow', color: 'yellow', accent: '#ffd400', onAccent: '#111111', bar: 'rgba(0,0,0,.65)' },
      { name: 'Red', color: 'red', accent: '#ef2b2d', onAccent: '#ffffff', bar: 'rgba(0,0,0,.65)' }
    ],
    bg: () => solid('#000'),
    layers: P => [
      VID({ name: 'Video', x: 0, y: 0, w: 1080, h: 1920 }),
      BL({ name: 'Blur: top-left', x: 40, y: 60, w: 330, h: 150, amount: 24 }),
      BL({ name: 'Pixelate: face / plate', x: 640, y: 700, w: 260, h: 260, shape: 'ellipse', mode: 'pixel', amount: 18 }),
      SH({ name: 'Badge', x: 770, y: 1560, w: 270, h: 84, radius: 42, fill: solid(P.accent) }),
      T({ name: 'Badge text', x: 770, y: 1580, w: 270, size: 34, weight: 800, align: 'center', color: P.onAccent, text: '@yourpage' }),
      T({ name: 'Subtitle', x: 70, y: 1700, w: 940, size: 52, weight: 800, align: 'center', color: '#ffffff', lh: 1.2, text: 'Subtitle text goes here', pill: { on: true, c: P.bar, pad: 22, r: 16, fit: 'text' }, shadow: null })
    ]
  });

  /* ---------- TPL-15 (landscape thumbnail) ---------- */
  add({
    id: 'TPL-15', slug: 'thumbnail-landscape', name: 'Landscape thumbnail (16:9)', size: [1280, 720], type: 'Thumbnail', pages: ['Any page'], tags: ['youtube', 'thumbnail', '16:9', 'big text', 'stroke'],
    palettes: [
      { name: 'Yellow / black', color: 'yellow', bg: '#111111', accent: '#ffd400', text: '#ffffff', stroke: '#000000' },
      { name: 'Red', color: 'red', bg: '#7f1d1d', accent: '#fde047', text: '#ffffff', stroke: '#000000' },
      { name: 'Blue', color: 'blue', bg: '#0b2a8a', accent: '#22d3ee', text: '#ffffff', stroke: '#001040' }
    ],
    bg: P => solid(P.bg),
    layers: P => [
      IMG({ name: 'Background photo', x: 0, y: 0, w: 1280, h: 720, hue: 20, filter: { br: .75, ct: 1.15, sat: 1.2, blur: 0 } }),
      SH({ name: 'Left shade', x: 0, y: 0, w: 900, h: 720, fill: grad('rgba(0,0,0,.85)', 'rgba(0,0,0,0)', 90) }),
      T({ name: 'Big title', x: 50, y: 150, w: 760, size: 150, weight: 900, font: 'Anton', lh: 1, color: P.text, caps: true, stroke: { w: 6, c: P.stroke }, hl: Object.assign(hlc(P.accent), { words: 'SECRET' }), text: 'THE SECRET TRICK' }),
      T({ name: 'Sub title', x: 50, y: 520, w: 700, size: 46, weight: 800, color: '#111111', text: 'WATCH BEFORE YOU APPLY', pill: { on: true, c: P.accent, pad: 18, r: 10, fit: 'text' } }),
      IC({ name: 'Arrow', x: 1040, y: 520, w: 150, h: 150, icon: 'arrow', color: P.accent, shadow: SHADOW })
    ]
  });

  /* ---------- build helpers ---------- */
  const PCT = { LIB };
  PCT.get = id => LIB.find(t => t.id === id);
  PCT.palette = (t, i) => t.palettes[i || 0];
  PCT.make = (id, pi) => {
    const t = PCT.get(id); const P = t.palettes[pi || 0];
    const layers = t.layers(P).map(L => Object.assign(L, { id: uid() }));
    return {
      v: 1, tpl: t.id, palette: pi || 0, w: t.size[0], h: t.size[1], bg: t.bg(P), layers, duration: 8,
      meta: { title: '', description: '', author: '', editor: '', publisher: '', copyright: '', source: '', keywords: '', language: 'en', location: '', software: 'PhotoCard Studio' },
      social: { caption: '', hashtags: '' }, music: { name: '', vol: .8, offset: 0 }, video: { name: '', vol: 1, loop: true, start: 0 }
    };
  };
  /* swap palette colours inside an existing (possibly edited) document */
  PCT.swapPalette = (doc, fromI, toI) => {
    const t = PCT.get(doc.tpl), A = t.palettes[fromI], B = t.palettes[toI];
    const map = {};
    Object.keys(A).forEach(k => {
      if (k === 'name' || k === 'color' || typeof A[k] !== 'string' || A[k] === B[k]) return;
      map[A[k].toLowerCase()] = B[k];
    });
    const keys = Object.keys(map).sort((a, b) => b.length - a.length);
    let s = JSON.stringify(doc);
    if (keys.length) {
      const re = new RegExp(keys.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'gi');
      s = s.replace(re, m => map[m.toLowerCase()]);   // single pass: no cascading replacements
    }
    const out = JSON.parse(s); out.palette = toI; return out;
  };
  PCT.file = t => 'templates/' + t.id + '-' + t.slug + '.html';
  g.PCT = PCT;
  if (typeof module !== 'undefined') module.exports = PCT;
})(typeof window !== 'undefined' ? window : globalThis);
