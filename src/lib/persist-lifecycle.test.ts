import assert from 'node:assert/strict';
import { mock, test } from 'node:test';
import { createPersistedStore, type PersistStorage } from './persist.ts';
import { bindPersistLifecycle } from './persist-lifecycle.ts';

function memoryStorage(seed: Record<string, string> = {}) {
  const data = new Map(Object.entries(seed));
  const storage: PersistStorage = {
    getItem(key: string) {
      return Promise.resolve(data.has(key) ? data.get(key)! : null);
    },
    setItem(key: string, value: string) {
      data.set(key, value);
      return Promise.resolve();
    },
    removeItem(key: string) {
      data.delete(key);
      return Promise.resolve();
    },
  };
  return { storage, data };
}

async function drain() {
  await new Promise((resolve) => setImmediate(resolve));
  await new Promise((resolve) => setImmediate(resolve));
}

test('default lifecycle host flushes pending saves when the app backgrounds', async () => {
  mock.timers.enable({ apis: ['setTimeout'] });
  try {
    const saved = { lang: 'de', progress: { contrat: { best: 80 } }, extra: 4 };
    const disk = memoryStorage({ 'rhmaster:v1': JSON.stringify(saved) });
    const store = createPersistedStore(
      'rhmaster:v1',
      { lang: 'fr', progress: {} as Record<string, { best: number }>, extra: 0 },
      8000,
      disk.storage,
    );
    await drain();
    const unbind = bindPersistLifecycle(store);
    store.set({ extra: 5 });
    assert.equal(JSON.parse(disk.data.get('rhmaster:v1')!).extra, 4);
    await store.flushPendingSave();
    assert.equal(JSON.parse(disk.data.get('rhmaster:v1')!).extra, 5);
    unbind();
  } finally {
    mock.timers.reset();
  }
});
