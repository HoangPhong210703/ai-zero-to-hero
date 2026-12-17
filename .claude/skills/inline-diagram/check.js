#!/usr/bin/env node
// Render an SVG to <file>.png at 2x and report layout problems.
// usage: node check.js diagram.svg   -> prints problems, or OK; exit 1 on problems
const path = require('path');
let chromium;
try { ({ chromium } = require('playwright')); }
catch {
  try { const g = require('child_process').execSync('npm root -g').toString().trim(); ({ chromium } = require(require('path').join(g, 'playwright'))); }
  catch { console.error('playwright not found: install it, or run where it is available'); process.exit(2); }
}

const file = path.resolve(process.argv[2] || '');
if (!process.argv[2]) { console.error('usage: node check.js <file.svg>'); process.exit(2); }

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ deviceScaleFactor: 2 });
  await page.goto('file://' + file);
  const res = await page.evaluate(() => {
    const svg = document.querySelector('svg');
    const vb = svg.viewBox.baseVal, sr = svg.getBoundingClientRect();
    const k = sr.width / vb.width;
    const R = el => { const r = el.getBoundingClientRect(); return { x: (r.left - sr.left) / k, y: (r.top - sr.top) / k, w: r.width / k, h: r.height / k }; };
    const inter = (a, b, pad = 0) => a.x < b.x + b.w - pad && b.x < a.x + a.w - pad && a.y < b.y + b.h - pad && b.y < a.y + a.h - pad;
    const inside = (a, b, pad = 1) => a.x >= b.x - pad && a.y >= b.y - pad && a.x + a.w <= b.x + b.w + pad && a.y + a.h <= b.y + b.h + pad;
    const live = [...svg.querySelectorAll('*')].filter(e => !e.closest('defs') && !['title', 'desc', 'defs', 'marker', 'g'].includes(e.tagName));
    const texts = live.filter(e => e.tagName === 'text' && e.textContent.trim());
    const rects = live.filter(e => e.tagName === 'rect').map(e => ({ e, r: R(e) }))
      .filter(o => !(o.r.w >= vb.width - 4 && o.r.h >= vb.height - 4)); // skip the frame
    const probs = [];
    const name = e => JSON.stringify(e.textContent.trim().slice(0, 40));
    // 1 outside viewBox
    for (const e of live) { const r = R(e); if (r.x < -0.5 || r.y < -0.5 || r.x + r.w > vb.width + 0.5 || r.y + r.h > vb.height + 0.5) probs.push(`outside viewBox: <${e.tagName}> ${e.tagName === 'text' ? name(e) : ''}`); }
    // 2 text overlaps text
    const tb = texts.map(e => ({ e, r: R(e) }));
    for (let i = 0; i < tb.length; i++) for (let j = i + 1; j < tb.length; j++) if (inter(tb[i].r, tb[j].r, 1)) probs.push(`text overlap: ${name(tb[i].e)} / ${name(tb[j].e)}`);
    // 3 text whose anchor sits in a box must fit inside the smallest such box
    for (const { e, r } of tb) {
      const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
      const hosts = rects.filter(o => cx > o.r.x && cx < o.r.x + o.r.w && cy > o.r.y && cy < o.r.y + o.r.h).sort((a, b) => a.r.w * a.r.h - b.r.w * b.r.h);
      if (hosts[0] && !inside(r, hosts[0].r)) probs.push(`text spills out of its box: ${name(e)}`);
      // 4 text crossing a box it does not belong to (partly in, partly out)
      for (const o of rects) if (o !== hosts[0] && inter(r, o.r, 1) && !inside(r, o.r) && !inside(o.r, r)) { probs.push(`text crosses a box edge: ${name(e)}`); break; }
    }
    // 5 sibling boxes overlapping (neither contains the other)
    for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) {
      const a = rects[i].r, b = rects[j].r;
      if (inter(a, b, 1) && !inside(a, b) && !inside(b, a)) probs.push(`boxes overlap at (${a.x.toFixed(0)},${a.y.toFixed(0)}) and (${b.x.toFixed(0)},${b.y.toFixed(0)})`);
    }
    if (!svg.querySelector(':scope > title')) probs.push('missing <title> (the claim) as first child');
    return [...new Set(probs)];
  });
  const out = file.replace(/\.svg$/i, '') + '.png';
  await page.locator('svg').screenshot({ path: out });
  await browser.close();
  if (res.length) { res.forEach(p => console.log('FAIL', p)); console.log(`png: ${out}`); process.exit(1); }
  console.log('OK', out);
})();
