// Browser test for article pages: node tools/series/smoke.js [--shots DIR] [--acts FILE.js] slug …
// Opens each page at desktop and phone width, waits for all figures, moves every slider to both ends,
// presses every button, and reports empty figures, sideways scrolling, NaN in drawings and script errors.
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '..', '..');
const argv = process.argv.slice(2), opt = {};
for (const k of ['--shots', '--acts']) { const i = argv.indexOf(k); if (i >= 0) opt[k] = argv.splice(i, 2)[1]; }
const acts = opt['--acts'] ? require(path.resolve(opt['--acts'])) : {};
const type = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };
const server = http.createServer((q, r) => {
  const f = path.join(root, decodeURIComponent(q.url.split('?')[0]));
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': type[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + server.address().port, browser = await chromium.launch();
  let failed = false;
  const one = async (slug, width) => {
    const ctx = await browser.newContext({ viewport: { width, height: 900 } }), page = await ctx.newPage(), errors = [];
    page.on('pageerror', e => errors.push(e.message));
    // the site catches errors of single figures and only logs them
    page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_/.test(m.text())) errors.push(m.text().slice(0, 200)); });
    page.on('response', r => { if (r.status() >= 400 && r.url().startsWith(base)) errors.push(r.status() + ' ' + r.url()); });
    await page.route(u => !u.href.startsWith(base), r => r.abort());
    await page.goto(base + '/articles/' + slug + '.html', { waitUntil: 'load' });
    await page.evaluate(async () => { for (const f of document.querySelectorAll('figure.fig')) { f.scrollIntoView(); await new Promise(r => setTimeout(r, 60)); } });
    await page.waitForTimeout(250);
    const look = () => page.evaluate(() => {
      const F = [...document.querySelectorAll('figure.fig')];
      return { n: F.length, empty: F.filter(f => !f.querySelector('.fig-container svg, .fig-container canvas, .fig-container button, .fig-container table')).map(f => f.dataset.fig),
        nan: F.filter(f => /NaN|undefined|Infinity/.test(f.innerHTML.replace(/data:image[^"]*/g, ''))).map(f => f.dataset.fig), wide: document.documentElement.scrollWidth > innerWidth + 1 };
    });
    const start = await look();
    if (opt['--shots']) {
      const a = acts[slug] || {};
      for (const [id, v] of Object.entries(a.set || {})) await page.evaluate(([id, v]) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, [id, v]);
      for (const [fig, name] of a.click || []) await page.locator(`figure[data-fig="${fig}"] button`, { hasText: name }).first().click();
      const ids = await page.evaluate(() => [...document.querySelectorAll('figure.fig')].map(f => f.dataset.fig));
      for (const id of ids.filter(i => !/map|timeline|quiz/.test(i))) await page.locator(`figure[data-fig="${id}"]`).screenshot({ path: path.join(opt['--shots'], `${width}-${slug}-${ids.indexOf(id)}.png`), style: '.site-header,.back-to-top{display:none!important}' });
    }
    const slow = await page.evaluate(async () => {
      let worst = 0, name = '';
      for (const f of document.querySelectorAll('figure.fig:not([data-fig*=quiz])')) {
        const go = fn => { const t = performance.now(); fn(); const d = performance.now() - t; if (d > worst) { worst = d; name = f.dataset.fig; } };
        for (const s of f.querySelectorAll('input[type=range]')) { const v0 = s.value; for (const v of [s.min, s.max, v0]) go(() => { s.value = v; s.dispatchEvent(new Event('input', { bubbles: true })); }); if (/NaN|undefined|Infinity/.test(f.innerHTML.replace(/data:image[^"]*/g, ''))) name += ' NaN'; }
        for (const b of f.querySelectorAll('button')) { go(() => b.click()); for (const s of f.querySelectorAll('input[type=range]')) for (const v of [s.min, s.max]) go(() => { s.value = v; s.dispatchEvent(new Event('input', { bubbles: true })); }); }
      }
      return [Math.round(worst), name];
    });
    const end = await look();
    const nan = [...new Set([...start.nan, ...end.nan])], ok = !start.empty.length && !end.empty.length && !nan.length && !start.wide && !end.wide && !errors.length;
    if (!ok) failed = true;
    console.log(ok ? 'ok  ' : 'FAIL', width, slug, 'figs', start.n, 'empty', JSON.stringify(start.empty), 'nan', JSON.stringify(nan), 'wide', start.wide || end.wide, 'errors', JSON.stringify([...new Set(errors)].slice(0, 5)), 'slowest', slow.join('ms '));
    await ctx.close();
  };
  const jobs = argv.flatMap(s => [[s, 1280], [s, 390]]);
  await Promise.all([0, 1, 2].map(async () => { while (jobs.length) { const j = jobs.shift(); try { await one(...j); } catch (e) { failed = true; console.log('FAIL', j.join(' '), e.message.split('\n')[0]); } } }));
  await browser.close(); server.close(); process.exit(failed ? 1 : 0);
})();
