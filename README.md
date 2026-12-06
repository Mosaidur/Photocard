# Photo card templates

11 merged Facebook-page photo-card patterns, each as one self-contained HTML editor.

- Open `index.html` for the gallery: live preview of each template, a **Preview** button, and **Open editor**.
- Each template (`templates/TPL-xx-*.html`): fill the fields (logo / icon URLs, title, subtitle, colours, photo focus + zoom), pick a **Brand preset** for a one-click style, then **Download PNG (1080px)**.
- One click from a link: `templates/TPL-02-split-news.html?preset=The%20Headline%20(yellow%20marker%2C%20ad%20bar)&title=Hello&image_url=https://.../a.jpg&dl=1`
- `templates/templates.json` is the registry (fields, presets, reference IDs). Rebuild everything with `node tools/build-templates.mjs`.
- IDs: pages `PG-xx`, reference images `PG-xx-Pnnn`, templates `TPL-xx`. See `Reference page link.md` and `Pattern notes.md`.
- Reference images and videos live in `reference/` (not in git). `tools/compare.html` shows a template next to reference images when `reference/` is present (serve the project root with `node tools/serve.mjs . 8100`).

## PhotoCard Studio (new pro editor)
`codebase/` holds the layer-based editor: drag / resize / rotate, icons, blur, video + music, embedded metadata, PNG / JPG / MP4 export, and a searchable gallery with 15 templates and 56 colour styles. Start at `codebase/index.html`; see `codebase/README.md` and `codebase/IMPLEMENTATION_PLAN.md`.
