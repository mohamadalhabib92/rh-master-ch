import assert from 'node:assert/strict';
import { test } from 'node:test';
import { legalPageUrl } from './pages.ts';

test('French legal URLs stay on the published paths', () => {
  assert.equal(legalPageUrl('privacy', 'fr'), 'https://mohamadalhabib92.github.io/rh-master-ch/privacy/');
  assert.equal(legalPageUrl('support', 'fr'), 'https://mohamadalhabib92.github.io/rh-master-ch/support/');
  assert.equal(legalPageUrl('terms', 'fr'), 'https://mohamadalhabib92.github.io/rh-master-ch/terms/');
});

test('other languages use a locale suffix', () => {
  assert.equal(legalPageUrl('privacy', 'de'), 'https://mohamadalhabib92.github.io/rh-master-ch/privacy/de/');
  assert.equal(legalPageUrl('support', 'it'), 'https://mohamadalhabib92.github.io/rh-master-ch/support/it/');
  assert.equal(legalPageUrl('terms', 'en'), 'https://mohamadalhabib92.github.io/rh-master-ch/terms/en/');
});
