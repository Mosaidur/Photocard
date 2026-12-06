# PhotoCard Studio (codebase)

Open `codebase/index.html` through any static server (for example `node tools/serve.mjs . 8100`, then
http://127.0.0.1:8100/codebase/index.html). No build step is needed to use it.

1. **Gallery** (`index.html`): search box + filters (format, type, colour, page style). Click a card for a large
   preview, or **Edit** to open that template's own page (`templates/TPL-xx-*.html`).
2. **Editor**: click anything on the canvas. Drag to move, corner handles to resize, round handle to rotate, **Alt**
   = no snapping, **Shift** = keep ratio, arrow keys nudge, **Ctrl+Z / Y** undo / redo, **Del** delete, **Ctrl+D** copy.
   Wrap words in `**double stars**` to highlight them. Drop or paste images onto the canvas.
3. **Right panel**: Design (selected layer) · Background (+ Finish effects) · Metadata · Video & music · Export.
4. **Export**: PNG / JPG (metadata embedded), MP4 / WebM video with music, or an image + caption bundle (`.post.json`).

Rebuild the per-template pages after editing `assets/templates-data.js`:

```powershell
node codebase/build.mjs
```

See `IMPLEMENTATION_PLAN.md` for the architecture, the step list and the known limits.
