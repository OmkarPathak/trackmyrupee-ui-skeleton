# TrackMyRupee UI Skeleton

A **no-build, static HTML/CSS/JS starter** carrying the TrackMyRupee design language: the desktop sidebar + top bar and the mobile bottom bar, taken from TrackMyRupee `main` with identical markup, classes and CSS. Use it as the boilerplate for every new project: copy it, edit one config file, and start building pages.

**Stack:** Bootstrap 5.3 · Bootstrap Icons · DM Sans · TrackMyRupee's `style.css`. Everything is self-hosted in `vendor/`, so it works offline and needs no npm, bundler or CDN.

![Desktop](docs/screenshots/desktop-light.png)
![Mobile](docs/screenshots/mobile-light.png)

More: [dark](docs/screenshots/desktop-dark.png) · [collapsed sidebar](docs/screenshots/desktop-collapsed.png) · [⌘K finder](docs/screenshots/desktop-search.png) · [mobile More sheet](docs/screenshots/mobile-more-sheet.png) · [mobile Add sheet](docs/screenshots/mobile-add-sheet.png)

---

## Quick start: starting a new project from this

```bash
# 1. Copy the skeleton into your new project (without git history)
git clone https://github.com/OmkarPathak/trackmyrupee-ui-skeleton.git my-new-app
cd my-new-app && rm -rf .git && git init

# 2. Run it
python3 -m http.server 8000      # open http://localhost:8000
```

(Or click **Use this template** on GitHub, if you enable *Settings → Template repository*.)

Then, in this order:

1. **`js/config.js`**: set `name`, `logo`, `user`, and replace the sidebar sections, bottom-bar tabs, Add actions and More tiles with your app's pages. This is the only file that defines navigation.
2. **Branding**: replace `img/logo.svg` and `img/favicon.ico`; change `MyApp` in each page's `<title>`; set `theme-color`.
3. **Colours**: edit the CSS variables in `:root` at the top of `css/style.css` (e.g. `--color-primary`, `--color-secondary`).
4. **Pages**: add pages as described below.
5. **Backend**: when you integrate a framework (Django, Rails, Next, ...), turn `page-template.html` into your base layout and keep `js/layout.js` + `js/config.js` or port the markup into your own nav template (class names are the contract; see *How the shell works*).

## Adding a page

1. Copy `page-template.html` to e.g. `reports.html`.
2. Set `{{TITLE}}`, and `data-page="reports"` on `<body>`.
3. Add an entry with that **same `id`** in `js/config.js` (this is what highlights the active item in the sidebar, bottom bar and More sheet):

   ```js
   { id: 'reports', label: 'Reports', href: 'reports.html', icon: 'file-earmark-bar-graph', desc: 'Monthly reports' }
   ```
4. Put your content inside `<div class="main-content-container">`.

Every page includes the same few lines: `js/config.js` and `js/layout.js` first in `<body>` (they render the shell), and `bootstrap.bundle.min.js`, `js/sidebar.js`, `js/app.js` at the end. `page-template.html` has them all.

## `js/config.js` reference

| Key | What it controls |
|---|---|
| `name`, `logo` | Brand text and logo in the sidebar and the mobile More sheet |
| `user` | Name, email and plan shown in the sidebar footer, More sheet and greeting |
| `greeting` | Top-bar greeting (`''` hides it) |
| `sidebar` | Sections → items: `{ id, label, href, icon, desc, add?, badge? }`. `add` shows the hover "+ Add" pill; `badge` a soft badge (`tone`: `danger`, `info`, `success`, ...) |
| `bottomNav` | The mobile tabs: keep it to **3** (More and the "+" button are added automatically). `iconActive` is the filled icon when selected |
| `addActions` | Items in the desktop **Add** dropdown and the mobile **+** sheet (`tone` is a Bootstrap colour name) |
| `moreGroups`, `moreFooter` | Tiles in the mobile **More** sheet (three per row) and its small footer row |

Icons are [Bootstrap Icons](https://icons.getbootstrap.com) names without the `bi-` prefix. `desc` is used by the ⌘K / Ctrl K page finder.

## How the shell works

`js/layout.js` reads `window.APP` and injects the sidebar, ⌘K finder, desktop top bar, mobile bottom bar and both bottom sheets at the top of `<body>`. The markup and class names are identical to TrackMyRupee's `sidebar.html` and `navbar.html`, so `css/style.css` styles it unchanged. Responsive behaviour is pure CSS: the sidebar and top bar show at `lg` (≥992px) and up, the bottom bar and sheets below that.

For the page body, the layout is:

```html
<body class="d-flex flex-column min-vh-100 is-authenticated has-sidebar" data-page="home">
```

`is-authenticated has-sidebar` is what offsets the content for the sidebar; keep both classes. The sidebar collapsed state and theme are remembered in `localStorage` (`sidebarState`, `theme`).

## Using the design language

- **Layout**: cards are `card border-0 shadow-sm rounded-4`; page header is `h1.h3.fw-bold` + `text-secondary` subtitle. See `index.html`.
- **Buttons**: `btn btn-action-primary`, `btn-action-cancel`, `btn-action-danger`, `btn-action-outline` (pill-shaped, defined in `css/base.css`).
- **Metrics**: `metric-redesign` + `metric-main`, `metric-label-sm`, `header-chip`, `metric-track` (`css/metric_card.css`).
- **Badges**: `badge badge-soft-{danger|info|success}`.
- **Dark mode**: automatic; every component honours `data-bs-theme="dark"`. Test with the Theme item in the user menu.
- Full Bootstrap 5.3 (not purged) is included, so any Bootstrap class works.

## Project layout

```
index.html, *.html      Home (sample content) and stub pages, one per nav item
page-template.html      Copy this for new pages
js/config.js            Navigation + app settings (edit this)
js/layout.js            Renders the shell from config.js
js/sidebar.js           Sidebar collapse, scroll memory, ⌘K finder behaviour
js/app.js               Light/dark theme toggle
css/style.css           TrackMyRupee design system (tokens, components, dark mode)
css/base.css            Action buttons and global helpers
css/metric_card.css     Metric card styles
css/toasts.css          Toast styles
vendor/                 Bootstrap, Bootstrap Icons, fonts (self-hosted)
img/                    Logo and favicon
docs/screenshots/       Reference screenshots
```

## Notes

- `css/style.css` is TrackMyRupee's full stylesheet, so it also contains styles for TrackMyRupee-only screens (calendar, budgets, ...). It's left whole to guarantee an exact match; prune once your app settles.
- Hard-coded sample data (names, amounts) is placeholder only.
