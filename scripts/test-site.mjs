import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('site generator writes landing and legal pages in four languages', () => {
  const run = spawnSync(process.execPath, ['scripts/site.mjs'], { cwd: root, encoding: 'utf8' });
  assert.equal(run.status, 0, run.stderr || run.stdout);
  for (const rel of [
    'public/site/index.html',
    'public/site/de/index.html',
    'public/site/it/index.html',
    'public/site/en/index.html',
    'public/privacy/index.html',
    'public/privacy/de/index.html',
    'public/support/it/index.html',
    'public/terms/en/index.html',
    'public/terms/index.html',
  ]) {
    assert.equal(fs.existsSync(path.join(root, rel)), true, rel);
  }
  const fr = fs.readFileSync(path.join(root, 'public/site/index.html'), 'utf8');
  assert.match(fr, /Ouvrir l’application web/);
  assert.match(fr, /Bientôt disponible sur l’App Store et Google Play/);
  assert.equal(fr.includes('YOUR_RATE_SOURCE'), false);
  const privacy = fs.readFileSync(path.join(root, 'public/privacy/index.html'), 'utf8');
  assert.match(privacy, /Politique de confidentialité/);
  assert.match(privacy, /rhmaster:v1/);
});
