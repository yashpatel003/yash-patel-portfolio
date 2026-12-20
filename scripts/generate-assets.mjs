/**
 * Generates the social preview image (public/og-image.png) and, only when asked,
 * a résumé PDF (public/resume.pdf) from the site's own data.
 *
 *   npm run assets            → og-image.png only (never touches your résumé)
 *   npm run resume:generate   → also regenerates public/resume.pdf from content.ts
 *                               (this OVERWRITES public/resume.pdf)
 *
 * Requires Playwright with Chromium (npm i -D playwright && npx playwright install chromium).
 */
import { createServer } from 'vite';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pub = path.join(root, 'public');
const fontDir = path.join(root, 'node_modules/@fontsource-variable');

let chromium;
try {
  ({ chromium } = await import('playwright'));
} catch {
  console.error('Playwright is not installed. Run: npm i -D playwright && npx playwright install chromium');
  process.exit(1);
}

const vite = await createServer({ root, server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const { site } = await vite.ssrLoadModule('/src/config/site.ts');
const c = await vite.ssrLoadModule('/src/data/content.ts');
await vite.close();

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const font = (pkg, file) => `data:font/woff2;base64,${fs.readFileSync(path.join(fontDir, pkg, 'files', file)).toString('base64')}`;
const fontCss = `
@font-face{font-family:'SG';src:url(${font('space-grotesk', 'space-grotesk-latin-wght-normal.woff2')}) format('woff2');font-weight:300 700}
@font-face{font-family:'JB';src:url(${font('jetbrains-mono', 'jetbrains-mono-latin-wght-normal.woff2')}) format('woff2');font-weight:100 800}`;

/* ---------------- Résumé ---------------- */
const resume = `<!doctype html><html><head><meta charset="utf-8"><style>${fontCss}
*{box-sizing:border-box}body{margin:0;font:10pt/1.45 SG,sans-serif;color:#0B0E14}
.page{padding:0}
h1{font-size:24pt;letter-spacing:-.02em;margin:0;line-height:1.1}
.role{font:600 10.5pt JB,monospace;color:#B45309;margin-top:3pt}
.contact{font:8.5pt JB,monospace;color:#374151;margin-top:6pt;display:flex;flex-wrap:wrap;gap:3pt 12pt}
.contact a{color:#374151;text-decoration:none}
.intro{margin-top:8pt;color:#1F2937}
h2{font:700 8.5pt JB,monospace;letter-spacing:.14em;text-transform:uppercase;margin:14pt 0 6pt;padding-bottom:3pt;border-bottom:1.2pt solid #0B0E14;display:flex;gap:8pt}
h2 span{color:#B45309}
h3{font-size:10.5pt;margin:0}
.row{display:flex;justify-content:space-between;gap:10pt;align-items:baseline}
.when{font:8.5pt JB,monospace;color:#374151;white-space:nowrap}
.sub{color:#374151;font-size:9pt}
ul{margin:3pt 0 8pt;padding-left:13pt}li{margin:1.5pt 0}
.item{break-inside:avoid;margin-bottom:6pt}
.tech{font:8pt JB,monospace;color:#0E7490;margin-top:1pt}
.skills{display:grid;grid-template-columns:120pt 1fr;gap:3pt 10pt;font-size:9.3pt}
.skills b{font-weight:600}
</style></head><body><div class="page">
<h1>${esc(site.name)}</h1>
<div class="role">${esc(site.title)}</div>
<div class="contact"><span>${esc(site.location)}</span><a href="mailto:${esc(site.contact.email)}">${esc(site.contact.email)}</a><a href="tel:${esc(site.contact.phoneHref)}">${esc(site.contact.phoneDisplay)}</a><a href="${esc(site.social.linkedin)}">${esc(site.social.linkedin.replace('https://', ''))}</a><a href="${esc(site.social.github)}">${esc(site.social.github.replace('https://', ''))}</a></div>
<p class="intro">${esc(site.intro)}</p>

<h2><span>01</span>Experience</h2>
<div class="row"><h3>${esc(c.company.name)} (${esc(c.company.parent)})</h3><span class="when">${esc(c.company.location)}</span></div>
${c.roles.map((r) => `<div class="item"><div class="row"><div class="sub"><b>${esc(r.title)}</b></div><span class="when">${esc(r.period)}</span></div>
<ul>${r.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul></div>`).join('')}

<h2><span>02</span>Projects</h2>
${c.projects.map((p) => `<div class="item"><div class="row"><h3>${esc(p.name)} — ${esc(p.tagline)}</h3><span class="when">${esc(p.duration ?? '')}</span></div>
<div class="tech">${esc(p.tech.join(' · '))}</div>
<ul>${p.achievements.map((a) => `<li>${esc(a)}</li>`).join('')}</ul></div>`).join('')}

<h2><span>03</span>Technical Skills</h2>
<div class="skills">${c.skillGroups.map((g) => `<b>${esc(g.name)}</b><span>${esc(g.items.join(', '))}</span>`).join('')}</div>

<h2><span>04</span>Awards &amp; Publication</h2>
<ul><li><b>${esc(c.award.name)} for ${esc(c.award.category)}</b> — ${esc(c.award.organization)}</li>
<li><b>Blog:</b> “${esc(c.publication.title)}” — ${esc(c.publication.publisher)}</li></ul>

<h2><span>05</span>Education</h2>
<div class="row"><div><h3>${esc(c.education.degree)}</h3><div class="sub">${esc(c.education.institution)}, ${esc(c.education.city)} · CGPA ${esc(c.education.cgpa)} / ${esc(c.education.cgpaScale)}</div></div><span class="when">${esc(c.education.period)}</span></div>
</div></body></html>`;

/* ---------------- OG image ---------------- */
const og = `<!doctype html><html><head><meta charset="utf-8"><style>${fontCss}
*{box-sizing:border-box}body{margin:0;width:1200px;height:630px;background:#0B0E14;color:#E6EDF3;font-family:SG;position:relative;overflow:hidden}
.grid{position:absolute;inset:0;background-image:linear-gradient(rgba(139,148,158,.08) 1px,transparent 1px),linear-gradient(90deg,rgba(139,148,158,.08) 1px,transparent 1px);background-size:60px 60px}
.wrap{position:absolute;left:80px;top:80px;right:80px}
.tag{font:500 20px JB;color:#8B949E;display:flex;gap:14px;align-items:center}
.led{width:12px;height:12px;border-radius:50%;background:#22C55E;box-shadow:0 0 12px #22C55E}
h1{font-size:104px;line-height:.95;letter-spacing:-.045em;margin:34px 0 0;font-weight:700}
h1 span{display:block;color:transparent;-webkit-text-stroke:2px #E6EDF3}
.role{font:600 30px JB;color:#F59E0B;margin-top:30px}
.bar{position:absolute;left:0;right:0;bottom:0;height:64px;border-top:1px solid #232B3A;background:#07090D;display:flex;align-items:center;gap:30px;padding:0 80px;font:500 16px JB;color:#5B6573;white-space:nowrap}
.bar b{color:#F59E0B;font-weight:500}
svg{position:absolute;left:0;right:0;bottom:64px}
</style></head><body><div class="grid"></div>
<svg width="1200" height="150" viewBox="0 0 1200 150"><path d="${Array.from({ length: 241 }, (_, i) => { const x = i * 5; const a = (x / 1200) * Math.PI * 2 * 4; return `${i ? 'L' : 'M'}${x} ${75 - 40 * Math.sin(a) - 8 * Math.sin(3 * a)}`; }).join(' ')}" fill="none" stroke="#F59E0B" stroke-width="2.5" opacity=".85"/></svg>
<div class="wrap"><div class="tag"><span class="led"></span>${esc(site.location)}</div>
<h1>${esc(site.name.split(' ')[0])}<span>${esc(site.name.split(' ').slice(1).join(' '))}</span></h1>
<div class="role">[ ${esc(site.title)} ]</div></div>
<div class="bar">${c.telemetry.map((t) => `<span>${esc(t.key)} <b>${esc(t.value)}</b></span>`).join('')}</div>
</body></html>`;

const browser = await chromium.launch();
if (process.argv.includes('--resume')) {
  const page = await browser.newPage();
  await page.setContent(resume, { waitUntil: 'load' });
  await page.pdf({ path: path.join(pub, 'resume.pdf'), format: 'A4', margin: { top: '14mm', bottom: '14mm', left: '15mm', right: '15mm' }, printBackground: true });
  console.log('✓ public/resume.pdf');
}

const og2 = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await og2.setContent(og, { waitUntil: 'load' });
await og2.screenshot({ path: path.join(pub, 'og-image.png') });
console.log('✓ public/og-image.png');
await browser.close();
