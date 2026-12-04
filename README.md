# Harrison’s 22e · Part 1 — The Profession of Medicine

An interactive study companion for Part 1 (Chapters 1–13) of *Harrison’s Principles of
Internal Medicine*, 22nd edition.

## Open it

No build step and no dependencies. Either:

- open `index.html` directly in a browser, or
- serve the folder: `python -m http.server 8000` then visit `http://localhost:8000/`.

## Deploy to GitHub Pages

This folder is its own repository. `.github/workflows/deploy.yml` publishes it on every push
to `main` (or by hand from the **Actions** tab). The workflow rebuilds the search index,
checks every page’s JSON and every script’s syntax, copies `index.html`, `chapters/` and
`assets/` into `_site/`, and deploys that.

One-time setup:

1. Push this folder as the root of a new GitHub repository, on the `main` branch.
2. In the repository, open **Settings → Pages → Build and deployment → Source** and choose
   **GitHub Actions**.
3. Push (or run the workflow). The site appears at `https://<user>.github.io/<repo>/`.

All links are relative, so the site works under any repository name.

## What’s inside

| Path | Contents |
|---|---|
| `index.html` | Part overview, chapter cards with progress rings |
| `chapters/ch01.html` … `ch12.html` | One page per chapter |
| `chapters/ch13.html`, `ch13-symptoms.html`, `ch13-final.html` | Chapter 13 in three pages |
| `assets/css/site.css` | All styles (light and dark themes, device layouts) |
| `assets/js/site.js` | Page shell: contents, drawer, search, notes, progress, flashcards, quiz, lightbox |
| `assets/js/chapters/*.js` | Chapter-specific interactive tools |
| `assets/js/search-index.js` | Generated search index |
| `assets/img/chNN/` | Figures cropped from the book |
| `tools/build_search.py` | Rebuilds the search index after editing a chapter (CI runs it too) |
| `tools/check_pages.js` | Page sanity checks run by CI (JSON, quiz keys, links, ids) |
| `.github/workflows/deploy.yml` | GitHub Pages deployment |
| `tools/chapter-template.html`, `AUTHORING.md` | How to write or update a chapter page |

## Maintaining

- Edit a chapter’s HTML, then run `python tools/build_search.py` to refresh search and the
  section counts used by the progress rings.
- Chapter titles, order and the Chapter 13 sub-pages are listed once, in `CHAPTERS` at the top
  of `assets/js/site.js`.
- Progress, notes, flashcard status and quiz answers live in the browser’s `localStorage`
  (keys start with `hpim22.p1.`), so they stay on the device where they were made.
