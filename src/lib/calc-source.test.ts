import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { RATE_PARAMS, UNSOURCED_RATE } from './calc.ts';
import { dictionaries } from '../i18n/strings.ts';

test('unsourced calculator rates no longer expose YOUR_RATE_SOURCE', () => {
  const calc = readFileSync(new URL('./calc.ts', import.meta.url), 'utf8');
  const strings = readFileSync(new URL('../i18n/strings.ts', import.meta.url), 'utf8');
  assert.equal(calc.includes('YOUR_RATE_SOURCE'), false);
  assert.equal(strings.includes('YOUR_RATE_SOURCE'), false);
  assert.equal(UNSOURCED_RATE, '');
  for (const param of RATE_PARAMS.filter((item) => item.status === 'a_valider')) {
    assert.equal(param.source, '');
    assert.equal(param.sourceUrl, '');
    assert.equal(param.value, null);
  }
});

test('manual rate copy is localized in all four languages', () => {
  for (const lang of ['fr', 'de', 'it', 'en'] as const) {
    const dict = dictionaries[lang];
    assert.ok(dict.rateManual);
    assert.ok(dict.rateOmitted);
    assert.ok(dict.rateUnsourced);
    assert.equal(String(dict.rateManual).includes('YOUR_'), false);
    assert.equal(String(dict.rateOmitted).includes('YOUR_'), false);
  }
});
