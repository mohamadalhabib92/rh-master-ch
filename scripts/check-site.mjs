// Vérifie les pages statiques générées dans dist/ : fichiers, placeholders, liens relatifs.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const dist = path.join(root, 'dist');
const required = [
  'index.html',
  'site/index.html',
  'site/de/index.html',
  'site/it/index.html',
  'site/en/index.html',
  'site/styles.css',
  'privacy/index.html',
  'privacy/de/index.html',
  'privacy/it/index.html',
  'privacy/en/index.html',
  'support/index.html',
  'support/de/index.html',
  'support/it/index.html',
  'support/en/index.html',
  'terms/index.html',
  'terms/de/index.html',
  'terms/it/index.html',
  'terms/en/index.html',
];

const errors = [];
for (const rel of required) {
  if (!fs.existsSync(path.join(dist, rel))) errors.push(`manquant: ${rel}`);
}

const htmlFiles = required.filter((rel) => rel.endsWith('.html') && fs.existsSync(path.join(dist, rel)));
const hrefRe = /\s(?:href|src)="([^"]+)"/g;

function resolveLocal(fromRel, href) {
  if (/^(https?:|mailto:|tel:|#)/.test(href)) return null;
  const base = '/rh-master-ch';
  let local = href;
  if (local === base || local === `${base}/`) local = '/';
  else if (local.startsWith(`${base}/`)) local = local.slice(base.length);
  const fromDir = local.startsWith('/') ? '' : path.posix.dirname(fromRel);
  const joined = path.posix.normalize(path.posix.join(fromDir, local.replace(/^\//, '')));
  if (joined.startsWith('..')) return { error: `${fromRel} -> ${href} sort de dist/` };
  const candidates = [joined === '.' ? 'index.html' : joined];
  if (href.endsWith('/') || !path.posix.extname(joined) || joined === '.' || joined === '') {
    candidates.push(path.posix.join(joined === '.' ? '' : joined, 'index.html'));
  }
  return { candidates };
}

for (const rel of htmlFiles) {
  const html = fs.readFileSync(path.join(dist, rel), 'utf8');
  if (html.includes('YOUR_RATE_SOURCE') || html.includes('YOUR_LEGAL_SOURCE')) {
    errors.push(`${rel} contient un placeholder YOUR_*`);
  }
  if (/apps\.apple\.com|play\.google\.com/.test(html)) {
    errors.push(`${rel} contient une URL de store non vérifiée`);
  }
  let match;
  hrefRe.lastIndex = 0;
  while ((match = hrefRe.exec(html))) {
    const href = match[1];
    const resolved = resolveLocal(rel, href);
    if (!resolved) continue;
    if (resolved.error) {
      errors.push(resolved.error);
      continue;
    }
    const ok = resolved.candidates.some((cand) => fs.existsSync(path.join(dist, cand)));
    if (!ok) errors.push(`${rel} lien cassé: ${href}`);
  }
}

if (!fs.existsSync(path.join(dist, 'index.html'))) {
  errors.push('PWA index.html absent');
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`Site check OK — ${htmlFiles.length} pages HTML, liens relatifs valides.`);
