# Photo card pattern notes

Analysis of the scraped reference images. Every template has a unique ID (`TPL-xx`); every reference image has a unique ID (`PG-xx-Pnnn`) so a pattern can be traced back to its source.

## ID scheme
- Page: `PG-xx` (see `Reference page link.md`)
- Image/post: `PG-xx-P001` -> file `reference/PG-xx/PG-xx-P001.png|jpg`. `reference/PG-xx/_index.json` maps each ID to its Facebook post link and pixel size.
- Template: `TPL-xx` -> `templates/TPL-xx-<slug>.html`. Registry with fields and example reference IDs: `templates/templates.json`.

## Scrape summary (cap: max about 120 card-shaped images per page)
Only images with a card-like ratio (0.6 to 1.3, at least 400px) were kept. Facebook serves about 500-640px wide images in the feed, so the references are good for study but small for reuse.

| Page | Images | Template(s) | Notes |
|------|--------|-------------|-------|
| PG-01 TBS Graduates | 133 | TPL-02, TPL-03 | 4:5 news cards and editorial cards |
| PG-02 The CV Guys | 65 | TPL-10 | square, blue brand, also chat screenshots / memes |
| PG-03 Scholars Roar | 72 | TPL-08 | photo + yellow text lines; some table/map flyers |
| PG-04 Fintech News | 117 | TPL-07 | white infographic / chart cards |
| PG-05 Opportunity Corners | 118 | TPL-09 | text-heavy flyers with flag |
| PG-06 Scholars PhD | 117 | TPL-09, TPL-10 | flyers + meme images |
| PG-07 Bongo Wiki | 113 | TPL-01 | full-bleed, yellow highlight, bKash-style sponsor bar |
| PG-08 Radio Amar | 114 | TPL-04 | quote cards (Bangla) |
| PG-09 The Delta Lens | 43 | TPL-01 | dark, Bangla headline, red/blue grade |
| PG-10 KBKH Science | 1 | - | video-first page |
| PG-11 Life on DIU | 0 | - | no card images loaded (video-first) |
| PG-12 The Newsly | 1 | - | video-first page |
| PG-13 Viral Politics | 0 | - | not saved (posts were videos / placeholders) |
| PG-14 The Headline | 112 | TPL-02 | yellow marker headline, photo, bottom ad bar |
| PG-15 The Front Page | 111 | TPL-05 | web-header look |
| PG-16 604 Now | 95 | TPL-06 | label + headline bottom |
| PG-17 NCP | 0 | - | no card images loaded |
| PG-18 Teez Feed | 52 | TPL-02 | white headline panel, red highlight bands |
| PG-19 Inspiring Lives | 96 | TPL-02 | yellow title bar, two photos, red caption |
| PG-20 Fact Buddy | 113 | TPL-01 | black gradient, red/white headline |
| PG-21 Science Galaxy | 90 | TPL-03 | white top, big portrait, sponsor bar |
| PG-22 Biggan Priyo | 104 | TPL-03 | blue bg, pill, framed image, sponsor bar |
| PG-23 The Noiseless News | 78 | TPL-02 | dark top panel, purple highlight, photo |
| PG-30 Bongo Graph | 102 | TPL-02 | black panel, 1/2/4 photo grid |
| PG-31 Youth and Event | 118 | TPL-11 | event / competition posters |
| PG-32 Research | 0 | - | page had no image posts |
| PG-33 Coding Chops | 2 | - | too few |
| PG-24..29 | - | - | no link provided |
| HL-xx / DR-xx | not scraped | - | personal-profile style links, see note in the summary |

About 1,970 images in total. Videos were not downloaded: the in-page video URLs are blob streams that need a separate downloader.

## Merged templates (similar styles combined)

### TPL-01  Full-bleed photo news card
- Pages: PG-07, PG-09, PG-20. Examples: PG-07-P008, PG-09-P006, PG-20-P006
- Canvas 540x675 (export 1080x1350). Photo covers the card, black gradient on the top 60%.
- Top row: logo left (`logo_url` or `brand` text), source and date right.
- Optional category pill (outlined) above the headline.
- Headline: bold, uppercase, centered, 1-3 highlighted phrases in an accent colour (yellow or red).
- Optional sponsor bar at the bottom (colour, text).
- Fields: image_url, logo_url, brand, source, date, category, title, highlight, accent, text_color, shade, fs, align, caps, show_sponsor, sponsor_text, spons_bg, spons_fg.

### TPL-02  Split news card (headline panel + photo)
- Pages: PG-01 (news), PG-14, PG-18, PG-19, PG-23, PG-30. Examples: PG-01-P085, PG-14-P006, PG-18-P006, PG-19-P006
- Headline panel on top (white, black, yellow or purple), photo area below: 1 photo, 2 side by side, or 2x2 grid.
- Row with logo left and date/credit right (or centered logo).
- Highlight: coloured words (TBS, Teez Feed) or marker band (The Headline, Newsly).
- Caption either under the headline (TBS) or in a dark block below the photos (Inspiring Lives).
- Optional ad bar (The Headline) and thin colour bar (TBS orange).
- Fields: image_url..image4_url, logo_url, brand, date, credit, category, title, highlight, subtitle, layout, sub_pos, align, logo_pos, hl_style, panel_h, panel_bg, text_color, hl_bg, hl_color, body_bg, body_color, footer toggle, bar toggle.

### TPL-03  Editorial explainer (centered headline + framed image)
- Pages: PG-01 (Review/Writeup), PG-21, PG-22. Examples: PG-01-P018, PG-01-P054, PG-21-P006, PG-22-P006
- Soft gradient or solid blue background, pill category, centered headline with highlight band or coloured words, sub-title, large image (optionally framed) with an icon/map overlay (PG-22), sponsor bar.
- Fields: image_url, icon_url, logo_url, brand, credit, category, title, highlight, subtitle, bg1, bg2, frame, hl_style, sponsor and bar toggles.

### TPL-04  Quote card with portrait
- Page: PG-08. Example: PG-08-P006
- Big red quote mark, Bangla quote text with red phrases, name and role, portrait cut-out on a red tinted photo band, yellow date tag, logo top right.
- Fields: portrait_url, bg_url, logo_url, brand, quote, highlight, name, role, date, accent, date_bg, band_h, tint.

### TPL-05  Web-style news card (header bar + photo)
- Page: PG-15. Example: PG-15-P006
- Coloured header bar with logo and three icon buttons, date, headline with blue words, handle/source line, summary, big photo. Light or dark theme.
- Fields: image_url, logo_url, brand, date, title, highlight, handle, summary, theme, bar, hl.

### TPL-06  Label + headline-at-bottom card
- Page: PG-16. Example: PG-16-P006
- One or two photos on top, red label (DEAL / TRENDING / REPORT) overlapping the photo edge, bold headline with red words, brand badge bottom-left, "ARTICLE IN COMMENTS" tag bottom-right, vertical photo credit.
- Fields: image_url, image2_url, logo_url, brand, tag, label, title, highlight, photo_credit, layout, photo_h.

### TPL-07  Infographic / data card
- Page: PG-04. Example: PG-04-P006
- White card, condensed grey uppercase title with one bold phrase, sub-title, big chart or cut-out image, optional quote callout box, logo top right.
- Fields: image_url, logo_url, brand, tag, title, highlight, subtitle, callout (text, bold words, author), colours, positions.

### TPL-08  Scholarship photo + highlighted lines
- Page: PG-03. Example: PG-03-P006
- Full photo, bottom black gradient, centred brand line with rules, four stacked yellow-band lines (title, deadline, level, country) and a call-to-action line.
- Fields: image_url, logo_url, brand, title, deadline, level, country, cta, accent, fs.

### TPL-09  Opportunity text flyer
- Pages: PG-05, PG-06. Example: PG-05-P006
- White flyer: logo + flag header, "fully funded" badge, coloured title, sub-title, two text blocks (benefits / how to apply), colour footer with website.
- Fields: logo_url, brand, flag_url, badge, title, subtitle, h1_label, block1, h2_label, block2, footer, accent.

### TPL-10  Brand tip / meme square card
- Pages: PG-02, PG-06 (memes). Example: PG-02-P006
- Square, brand-colour background, small logo, big centered title with yellow words, illustration or meme image, footer handle. Dark or light variant.
- Fields: image_url, logo_url, brand, title, highlight, footer, variant, bg, hl, fs, radius.

### TPL-11  Announcement / countdown poster
- Page: PG-31. Example: PG-31-P006
- Dark gradient poster: logo, small label, one huge condensed word or number, supporting lines, pill call-to-action button, link.
- Fields: image_url (faint background), logo_url, brand, label, big, highlight, lines, cta, url, bg1, bg2, accent, big_size, bgop.

## Left out on purpose
- Screenshots of chats / documents (PG-02, PG-06, PG-03 table images): these are pasted images, not designed cards.
- Pages with video-first content (PG-10, PG-11, PG-12, PG-13, PG-17).

## One-click usage
Open any template and add query parameters named after the fields, e.g.
`templates/TPL-02-split-news.html?title=Hello&highlight=Hello&image_url=https://.../a.jpg&dl=1`
`dl=1` downloads the PNG automatically. Images from other sites may be blocked by browser CORS, in which case upload the file instead.

## Brand presets, focus controls and layout variants
- Templates with a "Brand preset" dropdown restyles in one click: TPL-01 (Bongo Wiki, Fact Buddy, Delta Lens), TPL-02 (TBS Graduates, The Headline, Teez Feed, Noiseless News, Bongo Graph, Inspiring Lives), TPL-03 (TBS Editorial, Science Galaxy, Biggan Priyo), TPL-09 (Commonwealth document), TPL-10 (CV Guy dark, Light). URL: .
- TPL-01, 02, 03, 05, 06, 08 have photo focus x/y sliders (TPL-03 without zoom, the rest with zoom).
- TPL-09 has a Layout option: Flyer (badge, two columns) or Document (centered navy title, one column) for the text-heavy Opportunity Corners posts.

## Status check (audit)
- Done: scrape of 27 pages (~1,970 images, max ~133 per page), 11 merged templates, index with count and live previews, ID scheme, notes, GitHub push, PNG export tested (1080x1350 render succeeded).
- Not possible / not done: videos (blob streams), PG-10/11/12/13/17/32/33 (video-first; Photos tab only gives 206px thumbnails), PG-24..29 (no links given), HL/DR pages (personal-profile style, skipped on purpose).
- Fidelity: close in layout, colours and type, not pixel-exact (references are ~550px wide and several are screenshots).

## Second pass (added pages)
- PG-10 KBKH Science (94): light or dark card, Bangla headline top with red words, small logo, image below -> TPL-02 preset "KBKH Science".
- PG-11 Life on DIU (55): blue-branded campus cards with a caption band -> TPL-02 preset "Life on DIU".
- PG-12 The Newsly (91): photo with red marker headline strip -> TPL-02 preset "The Newsly".
- PG-25 The Daily Corporate (38): portrait photo, dark panel with red bar headline -> TPL-02 preset "The Daily Corporate".
- PG-24 Infogram (70), PG-27 Cablgram (114), PG-28 AI Varsity Bangla (53), PG-29 Biggan Projukti (44): full-bleed photo or dark card, big headline with colored words, logo top -> TPL-01 presets (Infogram, Cablgram, AI Varsity, Biggan Projukti).
- PG-26 Amberstudent (56): pink table / document flyers -> TPL-09 Document layout preset "Amberstudent".
- PG-13 (4), PG-32 (4), PG-33 (2): too few card images (mostly video / text posts). PG-17: page unavailable.
- Videos: still not downloaded (blob streams).
- Health/Doctor links: skipped, they are personal profiles of private individuals.
