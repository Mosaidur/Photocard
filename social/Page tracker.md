# Facebook page tracker

## Page
| Field | Value |
|-------|-------|
| Page name | Info AI (you asked for "InfoAI"; Facebook rejected that spelling and suggested "Infoai", so I used "Info AI") |
| Category | Science, technology and engineering (my choice, changeable) |
| Page URL | https://www.facebook.com/profile.php?id=61597280130034 |
| Created on | 2026-12-06 |
| Status | created; rename to "AI Info" submitted, waiting for the owner to confirm the password in Facebook; setup wizard (contact details, photo, cover) not filled in; page type: Business (default) |

## Rules for posting
- A post is only published after its status is `approved` in `posts.csv` (set by the owner).
- Every post gets an ID `POST-001`, `POST-002`...; the card image comes from a template, e.g. `TPL-02` with the preset used.
- After publishing, the live URL and time are written to `posts.csv` and a line is added to `post-log.md`.

## Files
- `posts.csv`: the queue and the tracker (one row per post).
- `post-log.md`: chronological log of what was done.
