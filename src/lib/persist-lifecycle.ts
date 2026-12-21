export type PersistFlushTarget = {
  flushPendingSave(): Promise<unknown>;
};

export type PersistLifecycleHost = {
  addAppStateListener?: (cb: (state: string) => void) => () => void;
  addWebListener?: (event: 'pagehide' | 'visibilitychange', cb: () => void) => () => void;
  isDocumentHidden?: () => boolean;
};

type WebTarget = {
  addEventListener(type: string, cb: () => void): void;
  removeEventListener(type: string, cb: () => void): void;
};

/**
 * Vide le délai de 150 ms quand l'app passe en arrière-plan
 * (AppState inactive/background) ou quand l'onglet se ferme (pagehide / visibilitychange).
 * Le runtime natif est injecté : ce module ne charge pas react-native, pour rester testable sous node.
 */
export function bindPersistLifecycle(store: PersistFlushTarget, host?: PersistLifecycleHost): () => void {
  const flush = () => {
    void store.flushPendingSave();
  };
  const cleanups: Array<() => void> = [];
  const web = host?.addWebListener ? host : defaultHost();

  if (host?.addAppStateListener) {
    const remove = host.addAppStateListener((state) => {
      if (state === 'background' || state === 'inactive') flush();
    });
    if (typeof remove === 'function') cleanups.push(remove);
  }

  if (web.addWebListener) {
    cleanups.push(web.addWebListener('pagehide', flush));
    cleanups.push(
      web.addWebListener('visibilitychange', () => {
        if (web.isDocumentHidden?.()) flush();
      }),
    );
  }

  return () => {
    for (const cleanup of cleanups) cleanup();
  };
}

function defaultHost(): PersistLifecycleHost {
  const g = globalThis as {
    window?: WebTarget;
    document?: WebTarget & { visibilityState?: string };
  };
  return {
    addWebListener(event, cb) {
      const target = event === 'pagehide' ? g.window : g.document;
      if (!target?.addEventListener) return () => undefined;
      target.addEventListener(event, cb);
      return () => target.removeEventListener(event, cb);
    },
    isDocumentHidden: () => g.document?.visibilityState === 'hidden',
  };
}
