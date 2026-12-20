import type { Lang } from '../i18n/strings';

const PAGES_ORIGIN = 'https://mohamadalhabib92.github.io/rh-master-ch';

export type LegalPage = 'privacy' | 'support' | 'terms';

/** Pages légales GitHub Pages. Le français reste aux URL déjà publiées. */
export function legalPageUrl(page: LegalPage, lang: Lang): string {
  const suffix = lang === 'fr' ? `${page}/` : `${page}/${lang}/`;
  if (typeof window !== 'undefined' && window.location) {
    const base = window.location.pathname.startsWith('/rh-master-ch') ? '/rh-master-ch' : '';
    return `${window.location.origin}${base}/${suffix}`;
  }
  return `${PAGES_ORIGIN}/${suffix}`;
}
