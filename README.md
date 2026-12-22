# TrackMyRupee UI Skeleton

A no-build, static HTML/CSS/JS starter that carries the **TrackMyRupee design language**: the desktop sidebar + top bar and the mobile bottom bar, copied from TrackMyRupee `main` with identical markup, classes and CSS. Start every new project from this.

Stack: Bootstrap 5.3 + Bootstrap Icons + DM Sans (all self-hosted in `vendor/`, works offline), plus TrackMyRupee's `css/style.css`.

## Run

```bash
python3 -m http.server 8000   # then open http://localhost:8000
```

## What you get

| Piece | Where |
|---|---|
| Desktop sidebar (collapsible, sections, "+ Add" pills, badges, user menu, ⌘K / Ctrl K page finder) | `js/layout.js`, `js/sidebar.js` |
| Desktop top bar (greeting, Add dropdown, Help, notifications) | `js/layout.js` |
| Mobile bottom bar (3 tabs + More + floating "+"), "Add" and "More" bottom sheets | `js/layout.js` |
| Light / dark theme (no flash) | `js/app.js` + inline `<head>` script |
| Design tokens, components, dark mode | `css/style.css` (source of truth), `css/base.css` (action buttons), `css/metric_card.css`, `css/toasts.css` |
| Sample page with cards, metrics, table, form | `index.html` |

## Make it your app

1. Edit **`js/config.js`**: app name, logo, user, sidebar sections, bottom-bar tabs, Add actions, More-sheet tiles. The shell is rendered from it.
2. Swap `img/logo.svg`, `img/favicon.ico`, and the `<title>`/`theme-color` in the pages.
3. Brand colours: the CSS variables in `:root` of `css/style.css` (`--color-primary`, `--color-secondary`, ...).
4. New page: copy `page-template.html`, set `data-page="<id>"` (must match an `id` in `config.js`; that highlights the active nav item), and put your content in `.main-content-container`.

Notes: `css/style.css` is TrackMyRupee's full stylesheet, so it also holds styles for TrackMyRupee-only screens (calendar, budgets, ...). Prune them once your app settles. Bootstrap is the full build (not purged). Screenshots are in `docs/screenshots/`.
