# TrackMyRupee UI Skeleton

A **no-build, static HTML/CSS/JS starter** carrying the TrackMyRupee design language: the desktop sidebar + top bar and the mobile bottom bar, taken from TrackMyRupee `main` with identical markup, classes and CSS. Use it as the boilerplate for every new project: copy it, edit one config file, and start building pages.

**Stack:** Bootstrap 5.3 · Bootstrap Icons · DM Sans · TrackMyRupee's `style.css`. Everything is self-hosted in `vendor/`, so it works offline and needs no npm, bundler or CDN.

![Desktop](docs/screenshots/desktop-light.png)
![Mobile](docs/screenshots/mobile-light.png)

More: [dark login](docs/screenshots/auth-login-dark.png) · [form errors](docs/screenshots/auth-login-error.png) · [dark landing](docs/screenshots/public-landing-dark.png) · [404](docs/screenshots/public-404.png) · [login](docs/screenshots/auth-login.png) · [sign up (mobile)](docs/screenshots/auth-signup-mobile.png) · [public landing](docs/screenshots/public-landing.png) · [style guide](docs/screenshots/styleguide-light.png) · [page patterns](docs/screenshots/patterns-light.png) · [toasts](docs/screenshots/styleguide-toasts.png) · [confirm dialog](docs/screenshots/styleguide-confirm.png) · [dark](docs/screenshots/desktop-dark.png) · [collapsed sidebar](docs/screenshots/desktop-collapsed.png) · [⌘K finder](docs/screenshots/desktop-search.png) · [mobile More sheet](docs/screenshots/mobile-more-sheet.png) · [mobile Add sheet](docs/screenshots/mobile-add-sheet.png)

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

## Auth & public pages (logged-out side)

| Page | What it is |
|---|---|
| `login.html`, `signup.html`, `forgot-password.html` | Split layout: dark marketing panel (desktop only) + form card, with show/hide password. Light and dark. Forms are static: wire `action`/`method` to your backend. |
| `landing.html` | Public page: top bar, hero, feature cards, pricing, closing CTA, footer. |
| `filters.html` | Demo of the unified filter toolbar, sorting, badges, pills and tags. |
| `404.html` | Not-found page (point your host's 404 at it). |

Edit the content in **`js/config.js`**:
- `public`: logo, top-bar links, Login / Start Free buttons, footer columns and footnote (rendered by `js/public-layout.js`).
- `auth`: headline, sub-headline, bullet points and proof line for the marketing panel (rendered by `js/auth-layout.js`).

To make another public page (pricing, about, ...), copy `landing.html`, keep `<div id="public-nav">` / `<div id="public-footer">` and the `config.js` + `public-layout.js` scripts, and replace the `<main>` sections. Section styles (`.pub-hero`, `.pub-card`, ...) are in `css/public.css`. Auth styles are in `css/auth.css`.

## Filtering, sorting, badges and pills

Open `filters.html` for the live demo. One toolbar for every list page: search, period, **+ Filter**, sort, and removable filter chips. Every dropdown has its own search box. On a phone every menu is a bottom drawer with a title and a close button, and **+ Filter** opens one drawer with all the filters: choices apply on **Show results**.

![Filter drawer on a phone](docs/screenshots/filters-mobile-sheet.png)

```html
<link rel="stylesheet" href="css/filters.css"> <link rel="stylesheet" href="css/badges.css">   <!-- badges.css is already in every app page -->
<div id="toolbar"></div>
<div id="list"> <div class="list-row" data-category="food" data-amount="450" data-date="2026-12-01" data-search="Swiggy dinner">…</div> </div>
<script src="js/filters.js"></script>
<script>
  TMRFilters.init({
    root: '#toolbar', list: '#list', row: '.list-row', count: '#count', empty: '#empty', url: true,
    search: { placeholder: 'Search expenses' },
    period: { options: TMRFilters.periods, value: 'all' },              // rows need data-date="YYYY-MM-DD"
    filters: [{ key: 'category', label: 'Category', icon: 'tag', multi: true, options: [{ value: 'food', label: 'Food' }] }],
    sort: [{ key: 'date-desc', label: 'Date, newest first', attr: 'date', type: 'date', dir: 'desc' }]   // first = default
  });
</script>
```

Rows are plain DOM (tables, lists or grids); a filter reads the row's `data-<key>`. `url: true` keeps the state in `?query` so views are shareable. The `filters:change` event and `onChange` hook fire on every change. Keyboard: arrows move, Enter/Space select, Escape closes. Fully themed for dark mode.

**Badges** (read-only): `badge badge-soft-*` (default), `badge-solid-*`, `badge-outline-*`; tones primary, success, danger, warning, info, secondary; `badge-dot`, `badge-sm`, `badge-lg`, `badge-count`. From JS: `UI.badge('Paid', {tone:'success'})` and `UI.status('overdue')` (edit `UI.STATUS` in `js/ui.js`).
**Pills** (clickable quick filters or tabs): `<button class="tmr-pill active" aria-pressed="true">All <span class="pill-count">12</span></button>`, selected state is solid primary green. **Tags** (removable): `tmr-tag`.

## Accessibility, UX and dark theme

**Standard:** built to WCAG 2.2 AA. Checked with axe-core on every page in light and dark, desktop and phone, plus open menus, dialogs and sheets; keyboard flow checked by script.

| Area | What's in place |
|---|---|
| Keyboard | "Skip to main content" link; visible focus ring everywhere; ⌘K / Ctrl K finder; Escape closes dialogs, sheets and the public mobile menu; focus returns to the trigger after a dialog; the confirm dialog opens focused on **Cancel** |
| Screen readers | One `<main>`, labelled `<nav>`/`<aside>` landmarks, one `<h1>` per page, `aria-current="page"` on the active nav item, decorative icons hidden, icon-only buttons labelled, toasts announced (`status` / `alert`), live result count on filters, closed mobile menu is `inert` |
| Forms | Real `<label>`s, `autocomplete` tokens, inline errors linked with `aria-describedby` + `aria-invalid`, first error gets focus, loading state on submit (`js/auth.js`) |
| Contrast | Text and controls ≥ 4.5:1 in both themes (a few TrackMyRupee shades were darkened; see the end of `css/base.css`) |
| Motion | `prefers-reduced-motion` turns off slides, shimmer and smooth scrolling |
| Dark theme | Every page and component: shell, sheets, dialogs, toasts, forms, tables, badges, auth pages, landing, 404. Toggle from the user menu (app), the sun/moon button (public and auth pages). Saved in `localStorage`; light is the default |
| UX | Empty, no-results and loading states; "Clear filters"; max 4 toasts; undo action on toasts; 404 page; anchors clear the sticky header |

### Re-check after your changes

```bash
npm install && npx playwright install chromium
python3 -m http.server 8000 &      # serve the folder
npm run a11y                        # axe on every page, both themes, desktop + phone, menus/sheets/dialogs open
```

It exits non-zero if anything is found. One result is expected: the mobile bottom bar's contrast is reported while a sheet is open, because it is measured through the sheet's dimmed backdrop (the bar is inert then and passes when visible).

### Checklist for every new page

1. `<body data-page="…">`, one `<main id="main" tabindex="-1">`, one `<h1>`, headings in order.
2. Icon-only buttons get `aria-label`; decorative icons `aria-hidden="true"` (the shell does this for you).
3. Inputs have a `<label for>`; use `js/auth.js`-style errors (`aria-describedby`, `aria-invalid`).
4. Never rely on colour alone; use the `text-*-emphasis` / `badge-soft-*` classes (contrast-safe) instead of raw `text-success` on tinted backgrounds.
5. Test the page in dark mode and with the keyboard only; run `npm run a11y`.

## Style guide & page patterns (open these first)

- **`styleguide.html`**: colour tokens (read live from the CSS, so they follow dark mode), radius scale, typography, buttons, forms, badges, alerts, tabs, tables, toasts and the confirm dialog.
- **`patterns.html`**: copy-paste blocks: page header + filter bar + list rows, empty state, skeleton loading, confirm-delete on a row.

Both are linked under **Design System** in the sidebar and More sheet. Delete that section from `js/config.js` (and the two pages) in a real app.

## Shape and dark theme rules

| Token | Radius | Use |
|---|---|---|
| `--r-xs` | 4px | Checkboxes, count badges |
| `--r-sm` | 8px | Icon buttons, icon tiles |
| `--r-input` | 10px | Text fields, dropdowns, search, toolbar controls |
| `--r-md` | 12px | Menus, tiles |
| `--r-lg` | 16px | Cards, dialogs (Bootstrap's `.rounded-4` follows it) |
| `--r-xl` | 28px | Bottom drawers, toasts, floating bars |
| `--r-pill` | full | Action buttons, pills |

- Use the token, never a fixed number.
- In the dark theme the page behind a dialog or drawer is dimmed much more than in light, and the dialog gets a thin edge. This is automatic.
- **Choice tiles** (`.payment-method-selector`, in `styleguide.html`): an icon over a label, one selected, built on radio buttons.

*Design in step with TrackMyRupee `main` at `f840522e` (25 December 2026).*

## Helpers: `js/ui.js`

```js
UI.toast('Saved', { tone: 'success' });                        // success | danger | warning | info
UI.toast('Expense deleted', { action: { label: 'Undo', onClick: () => restore() }, ms: 6000 });

UI.confirm({ title: 'Delete expense?', message: 'This cannot be undone.', confirmLabel: 'Delete', tone: 'danger' })
  .then(ok => { if (ok) remove(); });                          // tone: 'danger' (red) | 'primary' (green)

UI.setLoading(btn, true, 'Saving...');  UI.setLoading(btn, false);
```

Confirm without writing JS: add `data-confirm` to a button or link.

```html
<!-- inside a <form>: submits after the user confirms. On a link: navigates. Otherwise fires a "confirmed" event. -->
<button type="submit" class="btn btn-action-danger"
        data-confirm="Delete this item?" data-confirm-title="Delete item"
        data-confirm-label="Delete" data-confirm-tone="danger">Delete</button>
```

The confirm modal is created on first use, so there is nothing to add to your page. Toasts appear top-right on desktop and above the bottom bar on phones (`css/toasts.css`).

## Page patterns (`css/patterns.css`)

| Class | Use |
|---|---|
| `.page-header` (+ `.page-actions`) | Title + subtitle left, action buttons right; wraps on phones |
| `.filter-bar` (+ `.filter-search`, `.tmr-chip-row` / `.tmr-chip`) | Search + filter chips in one rounded bar |
| `.list-row` (+ `.list-icon`, `.list-main`, `.list-title`, `.list-meta`) | Icon badge, title/meta, amount |
| `.tmr-day` + `.expense-card` (+ `.tmr-day-head`, `.tmr-tx-title`, `.tmr-tx-meta`, `.tmr-tx-menu`) | A list on a phone: one card per row under its day. The whole card opens its three-dot menu. Pair it with a table on wide screens ([screenshot](docs/screenshots/patterns-phone-list.png)) |
| `.empty-state` (+ `.empty-icon`) | Centered empty or no-results message with a call to action |
| `.skeleton-block` (+ `.skeleton-line`, `.skeleton-title`, `.skeleton-circle`) | Shimmer placeholders while loading |
| `.skeleton-card` | Wrap placeholders in cards on a phone, so the page keeps its shape while loading |

## Adding a page

1. Copy `page-template.html` to e.g. `reports.html`.
2. Set `{{TITLE}}`, and `data-page="reports"` on `<body>`.
3. Add an entry with that **same `id`** in `js/config.js` (this is what highlights the active item in the sidebar, bottom bar and More sheet):

   ```js
   { id: 'reports', label: 'Reports', href: 'reports.html', icon: 'file-earmark-bar-graph', desc: 'Monthly reports' }
   ```
4. Put your content inside `<div class="main-content-container">`.

Every page includes the same few lines: `js/config.js` and `js/layout.js` first in `<body>` (they render the shell), and `bootstrap.bundle.min.js`, `js/sidebar.js`, `js/app.js`, `js/ui.js` at the end. `page-template.html` has them all.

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
login.html, signup.html, forgot-password.html   Auth pages
landing.html            Public landing page
404.html                Not-found page
styleguide.html         Tokens + component reference
patterns.html           Copy-paste page patterns
page-template.html      Copy this for new pages
js/config.js            Navigation + app settings (edit this)
js/layout.js            Renders the shell from config.js
js/sidebar.js           Sidebar collapse, scroll memory, ⌘K finder behaviour
js/app.js               Light/dark theme toggle
js/ui.js                Toasts, confirm dialog, button loading state
js/public-layout.js     Renders the public top bar, mobile menu and footer
js/auth-layout.js       Fills the auth pages' marketing panel
js/filters.js           Unified filter / sort toolbar
js/auth.js              Accessible inline validation + loading state for auth forms
js/password-toggle.js   Show/hide password
css/style.css           TrackMyRupee design system (tokens, components, dark mode)
css/base.css            Action buttons and global helpers
css/patterns.css        Page header, filter bar, list rows, empty state, skeleton
css/auth.css            Login / sign up / reset layout
css/public.css          Landing page sections
css/metric_card.css     Metric card styles
css/toasts.css          Toast styles
vendor/                 Bootstrap, Bootstrap Icons, fonts (self-hosted)
img/                    Logo and favicon
scripts/a11y-check.js   Automated accessibility check (npm run a11y)
docs/screenshots/       Reference screenshots
```

## Notes

- **`css/style.css` is pruned.** It is TrackMyRupee's stylesheet with every rule removed that no page or script in this skeleton uses (180 KB → ~97 KB); tokens, dark mode and everything the shell, style guide, patterns, auth and landing pages use are kept. Verified pixel-identical to the full stylesheet across all pages, light/dark, desktop/mobile and the interactive states (menus, sheets, dialogs, toasts).
- **If you use a TrackMyRupee class that was pruned** (for example a calendar, budget or wizard style), copy that rule from TrackMyRupee's `static/style.css` into your own CSS file. To prune again later, run [PurgeCSS](https://purgecss.com) over your pages and scripts.
- Hard-coded sample data (names, amounts) is placeholder only.
