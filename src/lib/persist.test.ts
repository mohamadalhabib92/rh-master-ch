import assert from 'node:assert/strict';
import { mock, test } from 'node:test';
import { createPersistedStore, type PersistStorage } from './persist.ts';
import { buildProgressExport, countProgressPayload, sha256Hex, verifyProgressExport } from './progress-export.ts';
import { bindPersistLifecycle } from './persist-lifecycle.ts';

/**
 * Sur main, createPersistedStore fait un Promise.race entre getItem et un
 * timeout de 2,5 s. Si le timeout gagne, l'état reste initial, hydrated
 * passe à true, et le set() ou le reset() suivant écrit cet état vide
 * (setItem ou removeItem) par-dessus la progression encore sur le disque.
 * Ces tests verrouillent l'inverse.
 */

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

function fakeStorage() {
  const pending: ReturnType<typeof deferred<string | null>>[] = [];
  const sets: string[] = [];
  const removes = { n: 0 };
  const side = new Map<string, string>();
  const storage: PersistStorage = {
    getItem(key: string) {
      if (key.endsWith(':before-rewrite') || key.endsWith(':before-restore')) return Promise.resolve(side.get(key) ?? null);
      const job = deferred<string | null>();
      pending.push(job);
      return job.promise;
    },
    setItem(key: string, value: string) {
      if (key.endsWith(':before-rewrite') || key.endsWith(':before-restore')) side.set(key, value);
      sets.push(value);
      return Promise.resolve();
    },
    removeItem() {
      removes.n += 1;
      return Promise.resolve();
    },
  };
  return { storage, pending, sets, removes, side };
}

const initial = { lang: 'fr', progress: {} as Record<string, { best: number }>, extra: 0 };

const saved = {
  lang: 'de',
  progress: { contrat: { best: 80 } },
  extra: 4,
};

async function drain() {
  await new Promise((resolve) => setImmediate(resolve));
  await new Promise((resolve) => setImmediate(resolve));
}

test('continue offline does not write until getItem succeeds, then replays onto saved data', async () => {
  mock.timers.enable({ apis: ['setTimeout'] });
  try {
    const { storage, pending, sets, removes } = fakeStorage();
    const store = createPersistedStore('rhmaster:v1', initial, 8000, storage);
    mock.timers.tick(8000);
    store.continueOffline();
    store.set((s) => ({
      progress: { ...s.progress, salaire: { best: 10 } },
      extra: s.extra + 1,
    }));
    store.set({ lang: 'it' });
    mock.timers.tick(10_000);
    await drain();
    assert.equal(sets.length, 0);
    assert.equal(removes.n, 0);

    pending[0].resolve(JSON.stringify(saved));
    await drain();
    assert.equal(sets.length, 0);
    assert.equal(store.get().lang, 'it');
    assert.equal(store.get().extra, 5);
    assert.deepEqual(store.get().progress, { contrat: { best: 80 }, salaire: { best: 10 } });

    mock.timers.tick(150);
    await drain();
    assert.equal(sets.length, 2);
    const side = JSON.parse(sets[0]) as { payload: string; sha256: string };
    assert.equal(side.payload, JSON.stringify(saved));
    assert.equal(side.sha256.length, 64);
    assert.deepEqual(JSON.parse(sets[1]), {
      lang: 'it',
      progress: { contrat: { best: 80 }, salaire: { best: 10 } },
      extra: 5,
    });
    assert.equal(removes.n, 0);
  } finally {
    mock.timers.reset();
  }
});

test('reset before a successful read does not delete the blob that arrives later', async () => {
  mock.timers.enable({ apis: ['setTimeout'] });
  try {
    const { storage, pending, sets, removes } = fakeStorage();
    const store = createPersistedStore('rhmaster:v1', initial, 8000, storage);
    mock.timers.tick(8000);
    store.continueOffline();
    store.set({ extra: 9 });
    store.reset();
    store.set({ lang: 'it' });
    assert.equal(store.getResetPhase(), 'idle');
    mock.timers.tick(10_000);
    await drain();
    assert.equal(sets.length, 0);
    assert.equal(removes.n, 0);

    pending[0].resolve(JSON.stringify({ ...saved, futureNote: 'keep' }));
    await drain();
    assert.equal(removes.n, 0);
    assert.equal(sets.length, 0);
    assert.equal(store.get().lang, 'it');
    assert.equal(store.get().extra, 9);
    assert.deepEqual(store.get().progress, { contrat: { best: 80 } });
    assert.equal((store.get() as { futureNote?: string }).futureNote, 'keep');
    assert.equal(store.getResetPhase(), 'idle');

    mock.timers.tick(150);
    await drain();
    assert.equal(removes.n, 0);
    assert.equal(sets.length, 2);
    const written = JSON.parse(sets[1]) as { lang: string; progress: { contrat: { best: number } }; extra: number; futureNote: string };
    assert.equal(written.lang, 'it');
    assert.equal(written.extra, 9);
    assert.equal(written.progress.contrat.best, 80);
    assert.equal(written.futureNote, 'keep');
  } finally {
    mock.timers.reset();
  }
});

test('unreadable JSON is kept as a raw export and never written back', async () => {
  mock.timers.enable({ apis: ['setTimeout'] });
  try {
    const raw = '{"lang":';
    const { storage, pending, sets, removes } = fakeStorage();
    const store = createPersistedStore('rhmaster:v1', initial, 8000, storage);
    store.continueOffline();
    store.reset();
    assert.equal(store.getResetPhase(), 'idle');
    pending[0].resolve(raw);
    await drain();
    mock.timers.tick(10_000);
    await drain();
    store.set({ extra: 3 });
    store.reset();
    store.set({ lang: 'it' });
    mock.timers.tick(10_000);
    await drain();
    assert.equal(sets.length, 0);
    assert.equal(removes.n, 0);
    assert.equal(store.isUnreadable(), true);
    assert.equal(store.getRawBackup(), raw);
    assert.equal(store.getResetPhase(), 'idle');
  } finally {
    mock.timers.reset();
  }
});

test('a rejected read does not unlock setItem or removeItem', async () => {
  mock.timers.enable({ apis: ['setTimeout'] });
  try {
    const { storage, pending, sets, removes } = fakeStorage();
    const store = createPersistedStore('rhmaster:v1', initial, 8000, storage);
    pending[0].reject(new Error('disk'));
    await drain();
    store.continueOffline();
    store.set({ extra: 9 });
    store.reset();
    mock.timers.tick(10_000);
    await drain();
    assert.equal(sets.length, 0);
    assert.equal(removes.n, 0);
    assert.equal(pending.length, 1);

    store.retryHydration();
    pending[1].reject(new Error('disk again'));
    await drain();
    mock.timers.tick(10_000);
    await drain();
    assert.equal(sets.length, 0);
    assert.equal(removes.n, 0);

    store.retryHydration();
    pending[2].resolve(JSON.stringify(saved));
    await drain();
    mock.timers.tick(500);
    await drain();
    assert.equal(sets.length, 0);
    assert.equal(removes.n, 0);
    assert.deepEqual(store.get().progress, saved.progress);
    assert.equal(store.get().extra, saved.extra);
  } finally {
    mock.timers.reset();
  }
});

test('retry drops a save that was armed and ignores a stale getItem', async () => {
  mock.timers.enable({ apis: ['setTimeout'] });
  try {
    const { storage, pending, sets, removes } = fakeStorage();
    const store = createPersistedStore('rhmaster:v1', initial, 8000, storage);
    store.retryHydration();
    pending[0].resolve(JSON.stringify({ lang: 'fr', progress: {}, extra: 0 }));
    mock.timers.tick(10_000);
    await drain();
    assert.equal(sets.length, 0);
    assert.equal(removes.n, 0);

    pending[1].resolve(JSON.stringify(saved));
    await drain();
    mock.timers.tick(500);
    await drain();
    assert.equal(sets.length, 0);
    assert.equal(store.get().extra, 4);
    assert.deepEqual(store.get().progress, { contrat: { best: 80 } });

    store.set({ extra: 7 });
    store.retryHydration();
    mock.timers.tick(10_000);
    await drain();
    assert.equal(sets.length, 0);
    pending[2].resolve(JSON.stringify(saved));
    await drain();
    mock.timers.tick(500);
    await drain();
    assert.equal(sets.length, 0);
    assert.equal(store.get().extra, 4);
    assert.deepEqual(store.get().progress.contrat, { best: 80 });
  } finally {
    mock.timers.reset();
  }
});

test('reset after a successful read removes the key and saves only the later patch', async () => {
  mock.timers.enable({ apis: ['setTimeout'] });
  try {
    const { storage, pending, sets, removes } = fakeStorage();
    const store = createPersistedStore('rhmaster:v1', initial, 8000, storage);
    pending[0].resolve(JSON.stringify(saved));
    await drain();
    store.reset();
    store.set({ lang: 'it' });
    await drain();
    assert.equal(removes.n, 1);
    assert.equal(sets.length, 1);
    mock.timers.tick(150);
    await drain();
    assert.equal(sets.length, 2);
    assert.equal(JSON.parse(sets[0]).payload, JSON.stringify(saved));
    assert.deepEqual(JSON.parse(sets[1]), { lang: 'it', progress: {}, extra: 0 });
  } finally {
    mock.timers.reset();
  }
});

test('after a successful read, set persists the merged state', async () => {
  mock.timers.enable({ apis: ['setTimeout'] });
  try {
    const { storage, pending, sets } = fakeStorage();
    const store = createPersistedStore('rhmaster:v1', initial, 8000, storage);
    pending[0].resolve(JSON.stringify(saved));
    await drain();
    mock.timers.tick(500);
    await drain();
    assert.equal(sets.length, 0);
    store.set((s) => ({ extra: s.extra + 1 }));
    mock.timers.tick(150);
    await drain();
    assert.equal(sets.length, 2);
    assert.equal(JSON.parse(sets[0]).payload, JSON.stringify(saved));
    assert.deepEqual(JSON.parse(sets[1]), { ...saved, extra: 5 });
  } finally {
    mock.timers.reset();
  }
});

const priorRecord = {
  lang: 'de',
  progress: {
    contrat: { best: 80, attempts: 2, correct: ['contrat-1', 'contrat-3'], lastAt: 1 },
    salaire: { best: 40, attempts: 1, correct: ['salaire-2'], lastAt: 2 },
  },
  mistakes: ['salaire-4'],
  ficheRead: { temps: true },
  extra: 4,
};

const restoredRecord = {
  lang: 'it',
  progress: {
    temps: { best: 100, attempts: 1, correct: ['temps-1'], lastAt: 3 },
  },
  mistakes: [] as string[],
  ficheRead: {},
  extra: 1,
};

function memoryStorage(seed: Record<string, string> = {}) {
  const data = new Map(Object.entries(seed));
  const writes: { key: string; value: string }[] = [];
  let failMainWrites = false;
  const storage: PersistStorage = {
    getItem(key: string) {
      return Promise.resolve(data.has(key) ? data.get(key)! : null);
    },
    setItem(key: string, value: string) {
      if (failMainWrites && key === 'rhmaster:v1') return Promise.reject(new Error('disk'));
      data.set(key, value);
      writes.push({ key, value });
      return Promise.resolve();
    },
    removeItem(key: string) {
      data.delete(key);
      return Promise.resolve();
    },
  };
  return {
    storage,
    data,
    writes,
    failMain() {
      failMainWrites = true;
    },
    allowMain() {
      failMainWrites = false;
    },
  };
}

const recordInitial = {
  lang: 'fr',
  progress: {} as Record<string, { best: number; attempts: number; correct: string[]; lastAt: number }>,
  mistakes: [] as string[],
  ficheRead: {} as Record<string, boolean>,
  extra: 0,
};

test('applyVerifiedRestore snapshots current rhmaster:v1 to before-restore with SHA-256 before overwrite', async () => {
  const priorRaw = JSON.stringify(priorRecord);
  const disk = memoryStorage({ 'rhmaster:v1': priorRaw });
  const store = createPersistedStore('rhmaster:v1', recordInitial, 8000, disk.storage);
  await drain();
  const envelope = buildProgressExport(JSON.stringify(restoredRecord));
  assert.ok(envelope);
  const result = await store.applyVerifiedRestore(envelope);
  assert.equal(result, 'restored');

  const snapshotRaw = disk.data.get('rhmaster:v1:before-restore');
  assert.ok(snapshotRaw);
  const snapshot = JSON.parse(snapshotRaw) as unknown;
  const checked = verifyProgressExport(snapshot);
  assert.equal(checked.ok, true);
  if (!checked.ok) return;
  assert.equal(checked.value.payload, priorRaw);
  assert.equal(checked.value.sha256, sha256Hex(priorRaw));
  assert.deepEqual(checked.value.counts, countProgressPayload(priorRaw));

  const snapshotWrite = disk.writes.findIndex((entry) => entry.key === 'rhmaster:v1:before-restore');
  const overwrite = disk.writes.findIndex((entry) => entry.key === 'rhmaster:v1' && entry.value === JSON.stringify(restoredRecord));
  assert.ok(snapshotWrite >= 0);
  assert.ok(overwrite > snapshotWrite);
  assert.equal(disk.data.get('rhmaster:v1'), JSON.stringify(restoredRecord));
  assert.equal(disk.data.get('rhmaster:v1:before-rewrite') ?? null, null);
});

test('undo last restore writes the exact prior record counts and state back to rhmaster:v1', async () => {
  const priorRaw = JSON.stringify(priorRecord);
  const disk = memoryStorage({ 'rhmaster:v1': priorRaw });
  const store = createPersistedStore('rhmaster:v1', recordInitial, 8000, disk.storage);
  await drain();
  const envelope = buildProgressExport(JSON.stringify(restoredRecord));
  assert.ok(envelope);
  assert.equal(await store.applyVerifiedRestore(envelope), 'restored');
  assert.equal(store.get().lang, 'it');
  assert.deepEqual(store.get().progress, restoredRecord.progress);

  const undone = await store.restoreBeforeRestore();
  assert.equal(undone, 'restored');
  assert.equal(disk.data.get('rhmaster:v1'), priorRaw);
  assert.equal(store.get().lang, priorRecord.lang);
  assert.deepEqual(store.get().progress, priorRecord.progress);
  assert.deepEqual(store.get().mistakes, priorRecord.mistakes);
  assert.deepEqual(store.get().ficheRead, priorRecord.ficheRead);
  assert.equal(store.get().extra, priorRecord.extra);
  const restoredCounts = countProgressPayload(disk.data.get('rhmaster:v1')!);
  assert.deepEqual(restoredCounts, countProgressPayload(priorRaw));
  assert.equal(restoredCounts?.correctIds, 3);
  assert.equal(restoredCounts?.modules, 2);
  assert.equal(restoredCounts?.mistakeIds, 1);
  assert.equal(restoredCounts?.ficheRead, 1);
  assert.ok(disk.data.get('rhmaster:v1:before-restore'));
});

test('a corrupted before-restore snapshot is rejected and leaves rhmaster:v1 untouched', async () => {
  const priorRaw = JSON.stringify(priorRecord);
  const disk = memoryStorage({ 'rhmaster:v1': priorRaw });
  const store = createPersistedStore('rhmaster:v1', recordInitial, 8000, disk.storage);
  await drain();
  const envelope = buildProgressExport(JSON.stringify(restoredRecord));
  assert.ok(envelope);
  assert.equal(await store.applyVerifiedRestore(envelope), 'restored');
  const live = disk.data.get('rhmaster:v1');
  assert.equal(live, JSON.stringify(restoredRecord));

  const snapshot = JSON.parse(disk.data.get('rhmaster:v1:before-restore')!) as { sha256: string; payload: string };
  disk.data.set('rhmaster:v1:before-restore', JSON.stringify({ ...snapshot, sha256: '0'.repeat(64) }));
  const refused = await store.restoreBeforeRestore();
  assert.equal(refused, 'rejected');
  assert.equal(disk.data.get('rhmaster:v1'), live);
  assert.equal(store.get().lang, 'it');
  assert.deepEqual(store.get().progress, restoredRecord.progress);
});

test('flushPendingSave writes a debounced change immediately and a failed write is surfaced', async () => {
  mock.timers.enable({ apis: ['setTimeout'] });
  try {
    const disk = memoryStorage({ 'rhmaster:v1': JSON.stringify(saved) });
    const store = createPersistedStore('rhmaster:v1', initial, 8000, disk.storage);
    await drain();
    store.set({ extra: 9 });
    assert.equal(disk.data.get('rhmaster:v1'), JSON.stringify(saved));
    const flushed = await store.flushPendingSave();
    assert.equal(flushed, 'flushed');
    assert.equal(JSON.parse(disk.data.get('rhmaster:v1')!).extra, 9);

    disk.failMain();
    store.set({ extra: 11 });
    const failed = await store.flushPendingSave();
    assert.equal(failed, 'failed');
    assert.equal(store.getWriteFailed(), true);
    assert.equal(JSON.parse(disk.data.get('rhmaster:v1')!).extra, 9);
    disk.allowMain();
    const retried = await store.flushPendingSave();
    assert.equal(retried, 'flushed');
    assert.equal(store.getWriteFailed(), false);
    assert.equal(JSON.parse(disk.data.get('rhmaster:v1')!).extra, 11);
  } finally {
    mock.timers.reset();
  }
});

test('lifecycle background, inactive, pagehide and hidden visibility flush the 150 ms debounce', async () => {
  mock.timers.enable({ apis: ['setTimeout'] });
  try {
    const disk = memoryStorage({ 'rhmaster:v1': JSON.stringify(saved) });
    const store = createPersistedStore('rhmaster:v1', initial, 8000, disk.storage);
    await drain();

    const appListeners = new Set<(state: string) => void>();
    const webListeners = new Map<string, Set<() => void>>();
    let hidden = false;
    const unbind = bindPersistLifecycle(store, {
      addAppStateListener(cb) {
        appListeners.add(cb);
        return () => appListeners.delete(cb);
      },
      addWebListener(event, cb) {
        const set = webListeners.get(event) ?? new Set();
        set.add(cb);
        webListeners.set(event, set);
        return () => set.delete(cb);
      },
      isDocumentHidden: () => hidden,
    });

    store.set({ extra: 6 });
    assert.equal(JSON.parse(disk.data.get('rhmaster:v1')!).extra, 4);
    for (const listener of appListeners) listener('background');
    await drain();
    assert.equal(JSON.parse(disk.data.get('rhmaster:v1')!).extra, 6);

    store.set({ extra: 7 });
    for (const listener of appListeners) listener('inactive');
    await drain();
    assert.equal(JSON.parse(disk.data.get('rhmaster:v1')!).extra, 7);

    store.set({ extra: 8 });
    hidden = true;
    for (const listener of webListeners.get('visibilitychange') ?? []) listener();
    await drain();
    assert.equal(JSON.parse(disk.data.get('rhmaster:v1')!).extra, 8);

    store.set({ extra: 10 });
    for (const listener of webListeners.get('pagehide') ?? []) listener();
    await drain();
    assert.equal(JSON.parse(disk.data.get('rhmaster:v1')!).extra, 10);

    unbind();
    store.set({ extra: 12 });
    for (const listener of appListeners) listener('background');
    await drain();
    assert.equal(JSON.parse(disk.data.get('rhmaster:v1')!).extra, 10);
  } finally {
    mock.timers.reset();
  }
});
