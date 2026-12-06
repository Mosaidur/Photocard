# PhotoCard Studio: implementation plan

Goal: a pro-level, fully customisable social media content editor (photo cards **and** videos) that runs from plain
HTML / CSS / JavaScript, with a searchable template gallery, one editor page per template, an embedded-metadata
workflow, and one-click export (image, video, post bundle).

## 0. Analysis of the reference cards (what the templates are built from)
About 2,700 reference cards from 33 pages were grouped into **11 base patterns** (see `../Pattern notes.md`):
full-bleed news, split news, editorial explainer, quote with portrait, web-style news, label + bottom headline,
infographic, photo + highlighted lines, opportunity flyer, brand tip square, announcement / countdown.
Every one of them is made from the same few building blocks, which is why a layer editor can reproduce all of them:

| Building block | Used for |
|---|---|
| Photo / image slot (cover, focus, zoom, mask, border, shadow) | every news card, quote portrait |
| Headline text with highlighted words (colour / marker box / underline) | all news and tip cards |
| Label / pill / button (text with a rounded background) | category tags, CTAs, deadline badges |
| Shape + gradient (shade, panels, bars, badges) | bottom shades, headline panels, sponsor bars |
| Icon (badge or plain) | stats, check lists, links |
| Brand text, source / date line, sponsor strip | footers |

Added for video: video layer, blur / pixelate region, entrance animations, music, timeline.

## 1. Architecture
```
codebase/
  index.html              gallery: search, filters, live previews, Preview modal, Edit button
  templates/TPL-xx-*.html one editor page per unique template (generated)
  assets/engine.js        canvas renderer + metadata writer/reader (shared by everything)
  assets/templates-data.js the template library (layers + colour palettes)
  assets/editor.js        the editor (selection, drag/resize/rotate, panels, video, export)
  assets/editor.css       dark pro UI
  build.mjs               generates templates/*.html + manifest.json from templates-data.js
```
Key decision: **one canvas renderer** draws the card. The editor preview, gallery thumbnails, PNG/JPG export and the
video recorder all call the same `PC.drawDoc`, so what you see is exactly what you export, with no html2canvas, no
network needed for export and no placeholder text leaking into files.

## 2. Steps (all done unless marked)
1. **Engine**: text layout with wrapping, `**highlight**` markup and highlight words; image/video fit with focus and
   zoom; shapes with gradients; 35 icons; blur and pixelate regions; entrance animations; hit testing. DONE
2. **Template data model**: every template is a list of layers + 3 to 4 swappable colour palettes (palette swap rewrites
   the colours of an already edited design in one pass). 15 templates, 56 palette styles. DONE
3. **Editor core**: select, drag with snapping and guides, 8-handle resize, rotation, keyboard nudging, undo/redo (80
   steps), autosave, layers panel (hide, lock, reorder by drag, duplicate, delete), align buttons, zoom. DONE
4. **Property panels**: full text styling (font, size, weight, colour, spacing, shadow, outline, label background,
   highlight words), image filters / mask / border, shape fills, icon picker, blur strength. DONE
5. **Canvas tools**: change canvas size (square, 4:5, 9:16, 16:9) with layers rescaled; background solid / gradient /
   image; Finish (vignette, grain, colour grade, "Cinematic" preset). DONE
6. **Metadata**: title, description, author, editor, publisher, copyright, source link, keywords, language, location.
   Embedded in PNG (text chunks + XMP) and JPG (XMP). Auto-fill keywords from the design. A file inspector reads back
   PNG/JPG metadata (author, software, dates, keywords) and file details. DONE
7. **Video**: video layer under all other layers (drag, resize, crop, filter), layers on top use the same format as
   photo cards, trim start, blur / pixelate boxes that stay on the moving video, subtitle bar and badge template. DONE
8. **Music + export**: background music with volume and start offset, timeline with scrub / play, image cards become
   videos via entrance animations, real-time recording to MP4 (or WebM) with mixed audio, sidecar `.json` with metadata,
   caption, hashtags, source link and a ready ffmpeg command that writes MP4 tags. DONE
9. **Gallery**: search by name, ID, type, colour, page style, format; filters; live thumbnails; palette dots; Preview
   modal; Edit link. DONE
10. **Next (not built yet)**: caption/hashtag generator from sources, brand kits per page (logo, colours, fonts) applied
    in one click, sponsor banner scheduler, batch render from `posts.csv`, SRT subtitle import. Planned.

## 3. How the pieces connect to the posting routine
`Export > Publish bundle` writes `<ID>-<title>.png` + `<ID>-<title>.post.json` (caption, hashtags, source link, metadata,
template ID). `tools/posts.mjs` / `social/posts.csv` can take that straight in, and the browser agent schedules it.

## 4. Known limits (honest list)
* Video **metadata tags** cannot be written by the browser: the sidecar holds the exact ffmpeg command to do it.
* Videos and music are not stored in the saved project (too large): re-add them when you reopen a project.
* Export records in real time (a 10 s video takes 10 s). Chrome and Edge give MP4 (H.264 + AAC); Firefox gives WebM.
* Google Fonts load from the internet. Offline, the system fallback font is used until the fonts are cached.
* The blur tool is for faces, plates, private details and your own branding. It does not make re-using someone else's
  video safe from copyright claims, and removing another channel's logo to hide the source breaks platform rules.
* Music must be licensed or your own.
