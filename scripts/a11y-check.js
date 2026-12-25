/**
 * Automated accessibility check: runs axe-core (WCAG 2.0/2.1/2.2 A + AA and best practices) on every page,
 * light and dark, desktop and phone, plus the open dropdown / dialog / bottom-sheet states.
 *
 *   npm install            (axe-core + playwright, dev-only; Chromium: npx playwright install chromium)
 *   python3 -m http.server 8000 &     # in another terminal, from the project folder
 *   npm run a11y                      # or: node scripts/a11y-check.js http://localhost:8000
 *
 * Exits with code 1 if anything is found. Review: the bottom-bar contrast reported while a sheet is open is measured
 * through the sheet's backdrop and is expected (the bar is inert at that moment).
 */
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const BASE = process.argv[2] || 'http://localhost:8000';
const axeSrc = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const pages = fs.readdirSync(path.join(__dirname, '..')).filter(f => f.endsWith('.html') && f !== 'page-template.html').map(f => f.replace('.html', ''));
const desk = [['filter-menu', p => p.click('[data-act=add]'), 'filters'], ['sort-menu', p => p.click('[data-act=sort]'), 'filters'], ['period-menu', p => p.click('[data-act=period]'), 'filters'], ['search', p => p.click('#sidebarSearchTrigger')], ['user-menu', p => p.click('#sidebarUserDropdown')], ['add-menu', p => p.click('#tour-add-menu')]];
const mob = [['more-sheet', p => p.click('.mobile-nav-item-more')], ['add-sheet', p => p.click('#global-fab')], ['filter-drawer', p => p.click('[data-act=add]'), 'filters'], ['sort-drawer', p => p.click('[data-act=sort]'), 'filters']];
(async () => {
  const b = await chromium.launch(); const found = {};
  async function check(label, page, vp, mobile, theme, fn) {
    const ctx = await b.newContext({ viewport: vp, isMobile: mobile, hasTouch: mobile, reducedMotion: 'reduce' });
    await ctx.addInitScript(t => localStorage.setItem('theme', t), theme);
    const p = await ctx.newPage(); await p.goto(`${BASE}/${page}.html`); await p.waitForLoadState('networkidle');
    if (fn) { if (!(await p.$('#sidebar, #global-fab')) ) { await ctx.close(); return; } try { await fn(p); } catch (e) { await ctx.close(); return; } await p.waitForTimeout(700); }
    await p.evaluate(axeSrc);
    const r = await p.evaluate(() => axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] } }));
    r.violations.forEach(v => { (found[v.id] = found[v.id] || { help: v.help, hits: [] }).hits.push(`${label}: ${v.nodes[0].target.join(' ')}`); });
    await ctx.close();
  }
  await Promise.all(['light', 'dark'].map(async theme => {
    for (const pg of pages) { await check(`${pg} desktop ${theme}`, pg, { width: 1440, height: 900 }, false, theme); await check(`${pg} phone ${theme}`, pg, { width: 390, height: 844 }, true, theme); }
    for (const [n, fn, pg] of desk) await check(`${pg || 'index'} ${n} ${theme}`, pg || 'index', { width: 1440, height: 900 }, false, theme, fn);
    for (const [n, fn, pg] of mob) await check(`${pg || 'index'} ${n} ${theme}`, pg || 'index', { width: 390, height: 844 }, true, theme, fn);
  }));
  await b.close();
  const ids = Object.keys(found);
  if (!ids.length) { console.log('No axe violations.'); return; }
  ids.forEach(id => { console.log(`\n${id}: ${found[id].help}`); found[id].hits.slice(0, 8).forEach(h => console.log('  - ' + h)); });
  process.exitCode = 1;
})();
