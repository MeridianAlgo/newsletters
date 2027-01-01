// Run: node build.mjs drafts/smart-cents-weekly-week-20.md
// Turns a draft into issues/<name>.pdf and writes its manifest.json entry.
// Needs Chrome: set CHROME to its path if `google-chrome` isn't on PATH.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { marked } from 'marked';
import { PDFDocument } from 'pdf-lib';

const draft = process.argv[2];
if (!draft) throw new Error('usage: node build.mjs drafts/<issue>.md');

const [, head, body] = readFileSync(draft, 'utf8').replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)
  ?? (() => { throw new Error(`${draft}: must start with a --- block`); })();
const meta = Object.fromEntries(head.split('\n').filter(Boolean).map((line) => {
  const i = line.indexOf(':');
  return [line.slice(0, i).trim(), line.slice(i + 1).trim().replace(/^"(.*)"$/, '$1')];
}));
for (const key of ['week', 'date', 'headline', 'description', 'category', 'topics']) {
  if (!meta[key]) throw new Error(`${draft}: missing "${key}"`);
}
if (!/^\d{4}-\d{2}-\d{2}$/.test(meta.date)) throw new Error(`${draft}: date must be YYYY-MM-DD`);

// ponytail: Smart Cents Weekly only. Read the series from the draft if another one comes back.
const week = Number(meta.week);
const id = `smart-cents-weekly-week-${String(week).padStart(2, '0')}`;
if (basename(draft, '.md') !== id) throw new Error(`${draft}: week ${meta.week} should be in ${id}.md`);

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const font = readFileSync(new URL('./node_modules/@fontsource-variable/lexend/files/lexend-latin-wght-normal.woff2', import.meta.url), 'base64');
const day = new Date(`${meta.date}T00:00:00Z`).toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' });
// The CSP stops anything pasted into a draft from running or loading while Chrome prints it.
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; font-src data:">
<title>Smart Cents Weekly, Week ${week}</title><style>
@font-face { font-family: Lexend; font-weight: 100 900; src: url(data:font/woff2;base64,${font}); }
@page { size: Letter; margin: 1in; }
body { font: 11pt/1.5 Lexend, sans-serif; margin: 0; }
h1 { font-size: 22pt; line-height: 1.25; margin: 0 0 18pt; }
h2 { font-size: 16pt; line-height: 1.3; margin: 20pt 0 8pt; }
h1, h2, h3 { break-after: avoid; }
p, li { orphans: 3; widows: 3; }
p { margin: 0 0 9pt; } ul { padding-left: 16pt; margin: 0 0 9pt; } li { margin-bottom: 4pt; }
a { color: #1155cc; } .when { color: #555; margin-bottom: 4pt; }
</style></head><body><p class="when">Week ${week}, ${day}</p><h1>${esc(meta.headline)}</h1>${marked.parse(body)}</body></html>`;

const tmp = mkdtempSync(join(tmpdir(), 'issue-'));
const page = join(tmp, 'issue.html');
const printed = join(tmp, 'issue.pdf');
let pages;
try {
  writeFileSync(page, html);
  execFileSync(process.env.CHROME ?? 'google-chrome', ['--headless', '--disable-gpu', `--user-data-dir=${join(tmp, 'profile')}`,
    '--no-pdf-header-footer', `--print-to-pdf=${printed}`, pathToFileURL(page).href], { stdio: 'pipe', timeout: 60_000 });
  const out = await PDFDocument.create();
  for (const part of ['thumbnails/SMARTCENTSCOVER.pdf.pdf', printed, 'thumbnails/SmartCentsWeeklyEnding.pdf']) {
    const src = await PDFDocument.load(readFileSync(part));
    (await out.copyPages(src, src.getPageIndices())).forEach((p) => out.addPage(p));
  }
  out.setTitle(`Smart Cents Weekly, Week ${week}: ${meta.headline}`);
  out.setAuthor('MeridianAlgo');
  writeFileSync(`issues/${id}.pdf`, await out.save());
  pages = out.getPageCount();
} finally {
  rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}

const manifest = JSON.parse(readFileSync('manifest.json', 'utf8'));
const entry = {
  id,
  title: `Smart Cents Weekly — Week ${week}`,
  description: meta.description,
  headline: meta.headline,
  topics: meta.topics.split(',').map((t) => t.trim()).filter(Boolean),
  series: 'smart-cents-weekly',
  seriesName: 'Smart Cents Weekly',
  week,
  category: meta.category,
  publishedDate: meta.date,
  file: `issues/${id}.pdf`,
  thumbnail: 'thumbnails/smart-cents-weekly.png',
};
manifest.newsletters = [entry, ...manifest.newsletters.filter((n) => n.id !== id)]
  .sort((a, b) => b.publishedDate.localeCompare(a.publishedDate));
manifest.updated = [manifest.updated, meta.date].sort().at(-1);
writeFileSync('manifest.json', `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`issues/${id}.pdf, ${pages} pages`);
