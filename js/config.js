/**
 * App configuration: the ONLY file you need to edit to re-skin the shell.
 * Everything below feeds js/layout.js, which renders the desktop sidebar, the desktop top bar,
 * the mobile bottom bar, the "Add" and "More" sheets and the ⌘K page finder.
 *
 * Icons are Bootstrap Icons names (https://icons.getbootstrap.com), without the "bi-" prefix.
 */
window.APP = {
  name: 'MyApp',                       // brand text next to the logo
  logo: 'img/logo.svg',                // 32x32 logo (also used in the mobile "More" sheet)
  user: { name: 'Jane Doe', email: 'jane@example.com', plan: 'Free' },
  greeting: 'Good morning',            // top-bar greeting; set to '' to hide the greeting

  // Desktop sidebar. `add` (optional) renders the small "+ Add" pill on hover, `badge` a soft badge.
  sidebar: [
    { section: 'Overview', items: [
      { id: 'home',         label: 'Home',         href: 'index.html',        icon: 'speedometer2', desc: 'Overview of your stats' },
      { id: 'guided',       label: 'Guided Setup', href: 'guided.html',       icon: 'diagram-3',    desc: 'Set things up step by step' },
    ]},
    { section: 'Cash Flow', items: [
      { id: 'transactions', label: 'Transactions', href: 'transactions.html', icon: 'list-columns-reverse', desc: 'Everything in one list' },
      { id: 'expenses',     label: 'Expenses',     href: 'expenses.html',     icon: 'credit-card',  add: { href: 'expenses.html', title: 'Add expense' }, desc: 'Daily spends and payments' },
      { id: 'income',       label: 'Income',       href: 'income.html',       icon: 'cash-coin',    add: { href: 'income.html',   title: 'Add income' },  desc: 'Salary and other earnings' },
      { id: 'budgets',      label: 'Budgets',      href: 'budgets.html',      icon: 'wallet2',      desc: 'Monthly limits' },
      { id: 'subscriptions',label: 'Subscriptions',href: 'subscriptions.html',icon: 'arrow-repeat', badge: { text: 'due soon', tone: 'danger' }, desc: 'Recurring bills' },
      { id: 'calendar',     label: 'Calendar',     href: 'calendar.html',     icon: 'calendar3',    badge: { text: '3 this week', tone: 'info' }, desc: 'What is coming up' },
    ]},
    { section: 'Net Worth', items: [
      { id: 'accounts',     label: 'Accounts',     href: 'accounts.html',     icon: 'bank',         add: { href: 'accounts.html', title: 'Add account' }, desc: 'Banks, cards, wallets' },
      { id: 'investments',  label: 'Investments',  href: 'investments.html',  icon: 'pie-chart',    desc: 'Holdings and returns' },
      { id: 'goals',        label: 'Goals',        href: 'goals.html',        icon: 'bullseye',     badge: { text: '2 active', tone: 'success' }, desc: 'What you are saving for' },
    ]},
    { section: 'Insights', items: [
      { id: 'analytics',    label: 'Analytics',    href: 'analytics.html',    icon: 'bar-chart-line', desc: 'Charts and trends' },
    ]},
    { section: 'Design System', items: [   // remove this section in a real app
      { id: 'styleguide',   label: 'Style guide',  href: 'styleguide.html',   icon: 'palette',      desc: 'Tokens and components' },
      { id: 'filters',      label: 'Filters & badges', href: 'filters.html',   icon: 'funnel',       desc: 'Filter toolbar, sort, badges, pills' },
      { id: 'patterns',     label: 'Page patterns',href: 'patterns.html',     icon: 'layout-text-window', desc: 'Header, filters, list, empty state' },
      { id: 'landing',      label: 'Public landing',href: 'landing.html',     icon: 'window',       desc: 'Logged-out landing page' },
      { id: 'login',        label: 'Login page',   href: 'login.html',        icon: 'box-arrow-in-right', desc: 'Auth layout (also sign up, reset)' },
    ]},
    { section: 'Settings', items: [
      { id: 'settings',     label: 'Settings',     href: 'settings.html',     icon: 'gear',         desc: 'Profile and preferences' },
    ]},
  ],

  // Mobile bottom bar: keep to 3 items (+ the "More" button and the floating + button).
  bottomNav: [
    { id: 'home',         label: 'Home',         href: 'index.html',        icon: 'house-door',  iconActive: 'house-door-fill' },
    { id: 'transactions', label: 'Transactions', href: 'transactions.html', icon: 'file-text',   iconActive: 'file-text-fill' },
    { id: 'accounts',     label: 'Accounts',     href: 'accounts.html',     icon: 'bank',        iconActive: 'bank2' },
  ],

  // "+" button (mobile sheet) and the "Add" dropdown (desktop top bar). `tone` = Bootstrap colour name.
  addActions: [
    { label: 'Add expense',       desc: 'Record a daily spend or payment',   href: 'expenses.html', icon: 'receipt-cutoff',  tone: 'danger'  },
    { label: 'Add income',        desc: 'Log earnings, salary, or incoming funds', href: 'income.html', icon: 'wallet2',   tone: 'success' },
    { label: 'Add subscription',  desc: 'Track recurring bills',             href: 'subscriptions.html', icon: 'calendar2-check', tone: 'primary' },
    { label: 'Move money',        desc: 'Move money between your accounts',  href: 'accounts.html', icon: 'arrow-left-right', tone: 'info' },
  ],

  // Mobile "More" sheet: tiles, three to a row, grouped under a heading.
  moreGroups: [
    { title: 'Everyday', tiles: [
      { label: 'Expenses',      href: 'expenses.html',      icon: 'credit-card',  tone: 'danger' },
      { label: 'Income',        href: 'income.html',        icon: 'cash-coin',    tone: 'success' },
      { label: 'Budgets',       href: 'budgets.html',       icon: 'wallet2',      tone: 'warning' },
      { label: 'Subscriptions', href: 'subscriptions.html', icon: 'arrow-repeat', tone: 'primary' },
      { label: 'Calendar',      href: 'calendar.html',      icon: 'calendar3',    tone: 'info' },
      { label: 'Analytics',     href: 'analytics.html',     icon: 'bar-chart-line', tone: 'secondary', id: 'analytics' },
    ]},
    { title: 'Money & plans', tiles: [
      { label: 'Investments',   href: 'investments.html',   icon: 'graph-up-arrow', tone: 'success' },
      { label: 'Goals',         href: 'goals.html',         icon: 'bullseye',     tone: 'success' },
      { label: 'Guided Setup',  href: 'guided.html',        icon: 'diagram-3',    tone: 'info' },
    ]},
    { title: 'Design System', tiles: [   // remove in a real app
      { label: 'Style guide',   href: 'styleguide.html',    icon: 'palette',      tone: 'primary', id: 'styleguide' },
      { label: 'Filters',       href: 'filters.html',       icon: 'funnel',       tone: 'success', id: 'filters' },
      { label: 'Patterns',      href: 'patterns.html',      icon: 'layout-text-window', tone: 'info', id: 'patterns' },
    ]},
  ],
  moreFooter: [   // small tiles at the bottom of the "More" sheet (theme: true = the light/dark switch)
    { label: 'Alerts',   href: '#',             icon: 'bell-fill',        tone: 'warning', dot: true },
    { label: 'Help',     href: '#',             icon: 'question-circle',  tone: 'primary' },
    { label: 'Settings', href: 'settings.html', icon: 'gear',             tone: 'secondary' },
    { label: 'Theme',    theme: true,            tone: 'primary' },
  ],

  // Public (logged-out) site: top bar + footer rendered by js/public-layout.js on landing.html and any page that loads it.
  public: {
    logo: 'img/icon.svg',
    nav: [ { label: 'Features', href: 'landing.html#features' }, { label: 'Pricing', href: 'landing.html#pricing' }, { label: 'Live Demo', href: 'index.html' } ],
    login: { label: 'Login', href: 'login.html' },
    cta:   { label: 'Start Free', href: 'signup.html' },
    tagline: 'One line about what your product does.',
    footer: [   // columns of links
      { title: 'Product', links: [ { label: 'Features', href: 'landing.html#features' }, { label: 'Pricing', href: 'landing.html#pricing' }, { label: 'Live Demo', href: 'index.html' } ] },
      { title: 'Company', links: [ { label: 'About', href: '#' }, { label: 'Contact', href: '#' } ] },
      { title: 'Legal',   links: [ { label: 'Privacy', href: '#' }, { label: 'Terms', href: '#' }, { label: 'Security', href: '#' } ] },
    ],
    footnote: 'Made with care.',
  },

  // Auth pages (login.html, signup.html, forgot-password.html) marketing panel
  auth: {
    headline: 'A calm, clear start for your product.',
    subheadline: 'Replace this with one sentence that tells people why they should sign in.',
    points: [ 'First benefit goes here', 'Second benefit goes here', 'Third benefit goes here' ],
    proof: 'Trusted by teams everywhere',
  },
};
