import assert from 'node:assert/strict';
import { test } from 'node:test';
import { catalog } from '../curriculum/catalog.ts';
import { assertNoCopyrightDump, validateCatalog } from '../curriculum/validate.ts';
import { explanationSource } from './exam-session.ts';
import { buildFullMock, FULL_MOCK_ID, FULL_MOCK_MINUTES, readSourceName } from './full-mock.ts';

test('la séance de 3 heures reprend les exercices sans inventer de source', () => {
  const paper = catalog.exams.find((exam) => exam.id === FULL_MOCK_ID);
  assert.ok(paper);
  assert.equal(paper.minutes, FULL_MOCK_MINUTES);
  assert.equal(paper.format, 'seance-3h');
  assert.match(paper.intro, /ne délivre/);
  const built = buildFullMock(catalog.drills, catalog.consultedAt);
  assert.equal(paper.items.length, catalog.drills.reduce((sum, drill) => sum + drill.items.length, 0));
  assert.equal(paper.items.length, built.items.length);
  assert.equal(new Set(paper.items.map((item) => item.id)).size, paper.items.length);
  const allowed = new Set(catalog.drills.map((drill) => drill.source.name));
  for (const drill of catalog.drills) {
    for (const item of drill.items) {
      const copy = paper.items.find((row) => row.id === `${drill.id}-${item.id}`);
      assert.ok(copy, item.id);
      assert.equal(readSourceName(copy), drill.source.name);
      assert.ok(allowed.has(readSourceName(copy) ?? ''));
      assert.equal(copy.explain, item.explain);
    }
  }
  const shorts = catalog.exams.filter((exam) => exam.id !== FULL_MOCK_ID);
  assert.deepEqual(
    shorts.map((exam) => exam.minutes),
    [12, 15, 20],
  );
  assert.ok(shorts.every((exam) => exam.minutes <= 40));
});

test('une explication sans nom déjà connu reste à vérifier', () => {
  assert.equal(explanationSource('Loi sur le travail (LTr)').known, true);
  assert.equal(explanationSource(undefined).known, false);
  assert.equal(explanationSource('YOUR_LEGAL_SOURCE').known, false);
  assert.equal(explanationSource(undefined, 'Code des obligations, état au 1er janvier 2026').text.includes('Code des obligations'), true);
  assert.deepEqual([...validateCatalog(catalog), ...assertNoCopyrightDump(catalog)], []);
});
