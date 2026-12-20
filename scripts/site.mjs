// Pages statiques : landing /site/ et pages légales FR/DE/IT/EN.
// Écrit dans public/ (copié par Expo) ; relancer avant l’export web.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const publicDir = path.join(root, 'public');
const LANGS = ['fr', 'de', 'it', 'en'];
const UPDATED = '20 décembre 2026';
const UPDATED_I18N = {
  fr: '20 décembre 2026',
  de: '20. Dezember 2026',
  it: '20 dicembre 2026',
  en: '20 December 2026',
};

const CSS = `/* RH Master CH — site et pages légales. Aucun traceur, aucune police distante. */
:root {
  --bg: #e3ebf2;
  --surface: #fffcf8;
  --surface-alt: #e8e2d8;
  --text: #1a1d23;
  --muted: #3f4852;
  --border: #cfc6b8;
  --primary: #8e1528;
  --primary-soft: #f8e6ea;
  --accent: #1f4b6e;
  --ok: #1f7a4d;
  --focus: #1f4b6e;
  --max: 72rem;
  --radius: 1.25rem;
}
@media (prefers-color-scheme: dark) {
  :root {
    --bg: #0b1016;
    --surface: #1b232d;
    --surface-alt: #263140;
    --text: #f4f0e8;
    --muted: #c5ced6;
    --border: #3d4d60;
    --primary: #ffb3be;
    --primary-soft: #3a2430;
    --accent: #9cc4e4;
    --ok: #8ed4ae;
    --focus: #9cc4e4;
  }
}
@media (prefers-contrast: more) {
  :root { --bg: #fff; --surface: #fff; --text: #000; --muted: #000; --border: #000; --primary: #6b0f1d; --accent: #003355; }
}
* { box-sizing: border-box; }
html { font-size: 100%; }
body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  line-height: 1.6;
  color: var(--text);
  background: var(--bg);
}
img { max-width: 100%; height: auto; }
a { color: var(--accent); }
a:focus-visible, button:focus-visible, .btn:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 3px;
}
.skip {
  position: absolute;
  left: 0.75rem;
  top: -3rem;
  background: var(--surface);
  color: var(--text);
  padding: 0.6rem 0.9rem;
  z-index: 10;
}
.skip:focus { top: 0.75rem; }
.wrap { width: min(var(--max), calc(100% - 2rem)); margin: 0 auto; }
.site-header, .site-footer { background: var(--surface); border-bottom: 1px solid var(--border); }
.site-footer { border-bottom: 0; border-top: 1px solid var(--border); margin-top: 3rem; }
.bar {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem 1.25rem;
  align-items: center;
  justify-content: space-between;
  padding: 0.9rem 0;
}
.brand { display: flex; align-items: center; gap: 0.7rem; color: var(--text); text-decoration: none; font-weight: 800; }
.mark {
  width: 2.4rem; height: 2.4rem; border-radius: 0.7rem;
  background: #8e1528; color: #fff; display: grid; place-items: center; font-weight: 800;
}
.nav, .langs, .footer-links { display: flex; flex-wrap: wrap; gap: 0.45rem 0.9rem; align-items: center; }
.nav a, .langs a, .footer-links a { min-height: 2.75rem; min-width: 2.75rem; padding: 0 0.2rem; display: inline-flex; align-items: center; justify-content: center; }
.brand { min-height: 2.75rem; }
.langs a[aria-current="page"] { font-weight: 800; color: var(--text); text-decoration: none; }
.hero {
  margin: 1.5rem 0 2rem;
  padding: 2rem 1.4rem;
  border-radius: var(--radius);
  background: linear-gradient(135deg, #8e1528, #1f4b6e);
  color: #fff;
}
.hero p { color: #fce3e7; }
.hero a:not(.btn) { color: #fce3e7; }
.hero h1 { font-size: clamp(1.8rem, 4vw, 2.6rem); line-height: 1.2; margin: 0.4rem 0 0.7rem; }
.kicker { display: inline-block; background: rgba(255,255,255,0.16); padding: 0.2rem 0.7rem; border-radius: 999px; font-size: 0.92rem; }
.btn {
  display: inline-flex; align-items: center; justify-content: center;
  min-height: 3rem; padding: 0.55rem 1.1rem; border-radius: 1rem;
  background: #fff; color: #8e1528; font-weight: 700; text-decoration: none;
}
.hero .btn { color: #8e1528; background: #fff; }
.hero .btn-secondary { background: transparent; color: #fff; }
.btn-secondary { background: transparent; color: #fff; border: 2px solid #fff; }
.actions { display: flex; flex-wrap: wrap; gap: 0.7rem; margin-top: 1.1rem; }
.grid { display: grid; gap: 1rem; grid-template-columns: 1fr; }
@media (min-width: 720px) { .grid-2 { grid-template-columns: 1fr 1fr; } .grid-3 { grid-template-columns: 1fr 1fr 1fr; } }
.card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 1.1rem 1.15rem 1.2rem;
}
.card h2, .card h3 { margin-top: 0; }
.muted { color: var(--muted); }
.note {
  background: var(--primary-soft);
  border-left: 4px solid var(--primary);
  padding: 0.8rem 1rem;
  border-radius: 0 0.8rem 0.8rem 0;
}
section { margin: 2rem 0; }
h2 { font-size: 1.45rem; }
ul.clean { padding-left: 1.2rem; }
.legal { width: min(46rem, calc(100% - 2rem)); margin: 1.5rem auto 3rem; }
.legal h1 { font-size: 1.8rem; line-height: 1.25; }
.legal h2 { margin-top: 1.8rem; padding-bottom: 0.2rem; border-bottom: 1px solid var(--border); }
`;

const copy = {
  fr: {
    skip: 'Aller au contenu',
    langName: 'Français',
    title: 'RH Master CH — révision du droit du travail suisse',
    description: 'Application hors ligne pour réviser le droit du travail et les RH en Suisse : 9 modules, quiz, calculateurs indicatifs et glossaire FR/DE/IT/EN.',
    kicker: 'Hors ligne · sans compte · sans suivi',
    h1: 'Réviser le droit du travail et les RH en Suisse',
    lead: 'RH Master CH est un outil pédagogique pour le certificat HRSE et le brevet fédéral de spécialiste RH. Il ne délivre aucun titre et ne remplace pas un conseil juridique.',
    openApp: 'Ouvrir l’application web',
    seeLegal: 'Confidentialité, assistance et conditions',
    featuresTitle: 'Ce que contient l’application',
    features: [
      ['9 modules', 'Contrat, temps de travail, salaire, vacances, maladie et accident, fin des rapports, égalité et données, recrutement, santé et sécurité. Chaque module a une fiche, les lois citées par leur nom, et un quiz.'],
      ['137 questions', 'Les options sont mélangées. Chaque réponse est expliquée avec la loi de référence. Un mode « Revoir mes erreurs » est disponible. Les questions historiques restent un brouillon non validé.'],
      ['Parcours', 'Micro-leçons, cartes en répétition espacée, cas, blancs courts et un plan jusqu’à la date d’examen. Ce n’est pas un programme officiel HRSE.'],
      ['5 calculateurs indicatifs', 'Salaire brut → net, vacances au prorata, heures supplémentaires, délai de congé et période de protection. Les taux sans barème unique se saisissent à la main.'],
      ['Glossaire de 108 termes', 'Recherche en français, allemand, italien et anglais, insensible aux accents. Les définitions sont indicatives.'],
      ['Données locales', 'La progression reste sur l’appareil, dans le stockage local. Pas de compte, pas de publicité, pas de mesure d’audience.'],
    ],
    modulesTitle: 'Les 9 modules',
    modules: ['Contrat de travail', 'Temps de travail et repos', 'Salaire et assurances sociales', 'Vacances, jours fériés et congés', 'Maladie et accident', 'Fin des rapports de travail', 'Égalité, personnalité et données', 'Recrutement et intégration', 'Santé, sécurité et gestion RH'],
    sourcesTitle: 'Sources citées',
    sources: 'Les textes de loi se consultent sur Fedlex. Les taux déjà renseignés dans les calculateurs citent l’OFAS (sozialversicherungen.admin.ch) et l’OCAS, consultés le 31 octobre 2026, et restent « à confirmer ». Les pages d’examen HRSE servent de contexte pédagogique. L’application n’est affiliée ni à HRSE, ni à la Confédération.',
    langsTitle: 'Langues',
    langsText: 'L’interface est disponible en français, allemand, italien et anglais. Les fiches et une partie des questions sont traduites ; le reste s’affiche en français avec une mention. Les traductions DE/IT/EN sont provisoires.',
    mobileTitle: 'iPhone et Android',
    mobileText: 'Bientôt disponible sur l’App Store et Google Play. En attendant, l’application web s’installe comme PWA, y compris depuis Safari : Partager → Sur l’écran d’accueil.',
    disclaimerTitle: 'Avertissement',
    disclaimer: 'Contenu pédagogique, pas un conseil juridique. Les fiches, questions et calculs peuvent être incomplets ou dépassés. Faites valider tout usage professionnel par une personne compétente. Le certificat « Gestionnaire RH avec certificat HRSE » et le brevet fédéral (options A, B, C) sont deux titres distincts.',
    footerNote: 'Éditeur : Mohamed El Habib Ba, Prilly, Suisse.',
    privacy: 'Confidentialité',
    support: 'Assistance',
    terms: 'Conditions',
    home: 'Site',
    app: 'Application',
  },
  de: {
    skip: 'Zum Inhalt springen',
    langName: 'Deutsch',
    title: 'RH Master CH — Schweizer Arbeitsrecht wiederholen',
    description: 'Offline-App zum Wiederholen von Arbeitsrecht und HR in der Schweiz: 9 Module, Quiz, Richtrechner und Glossar FR/DE/IT/EN.',
    kicker: 'Offline · ohne Konto · ohne Tracking',
    h1: 'Arbeitsrecht und HR in der Schweiz wiederholen',
    lead: 'RH Master CH ist ein Lernwerkzeug für das HRSE-Zertifikat und den eidgenössischen Fachausweis HR. Die App verleiht keinen Titel und ersetzt keine Rechtsberatung.',
    openApp: 'Web-App öffnen',
    seeLegal: 'Datenschutz, Support und Bedingungen',
    featuresTitle: 'Inhalt der App',
    features: [
      ['9 Module', 'Vertrag, Arbeitszeit, Lohn, Ferien, Krankheit und Unfall, Beendigung, Gleichstellung und Daten, Rekrutierung, Gesundheit und Sicherheit. Jedes Modul hat ein Merkblatt, die Gesetze mit Namen und ein Quiz.'],
      ['137 Fragen', 'Die Optionen werden gemischt. Jede Antwort wird mit dem Gesetz erklärt. Ein Modus «Fehler wiederholen» ist vorhanden. Die historischen Fragen bleiben ein ungeprüfter Entwurf.'],
      ['Lernpfad', 'Kurze Lektionen, Karten mit verteilter Wiederholung, Fälle, kurze Probeprüfungen und ein Plan bis zum Prüfungsdatum. Das ist kein offizielles HRSE-Programm.'],
      ['5 Richtrechner', 'Brutto → netto, Ferien pro rata, Überstunden, Kündigungsfrist und Sperrfrist. Sätze ohne einheitlichen Tarif werden von Hand erfasst.'],
      ['Glossar mit 108 Begriffen', 'Suche auf Französisch, Deutsch, Italienisch und Englisch, ohne Akzentpflicht. Die Definitionen sind Richtwerte.'],
      ['Lokale Daten', 'Der Fortschritt bleibt auf dem Gerät. Kein Konto, keine Werbung, keine Reichweitenmessung.'],
    ],
    modulesTitle: 'Die 9 Module',
    modules: ['Arbeitsvertrag', 'Arbeits- und Ruhezeit', 'Lohn und Sozialversicherungen', 'Ferien, Feiertage und Urlaub', 'Krankheit und Unfall', 'Beendigung des Arbeitsverhältnisses', 'Gleichstellung, Persönlichkeit und Daten', 'Rekrutierung und Einarbeitung', 'Gesundheit, Sicherheit und HR-Management'],
    sourcesTitle: 'Genannte Quellen',
    sources: 'Gesetzestexte stehen auf Fedlex. Bereits eingetragene Rechnerwerte nennen das BSV (sozialversicherungen.admin.ch) und die OCAS, konsultiert am 31. Oktober 2026, und bleiben «zu bestätigen». Die HRSE-Prüfungsseiten dienen als Lernkontext. Die App ist weder mit HRSE noch mit dem Bund verbunden.',
    langsTitle: 'Sprachen',
    langsText: 'Die Oberfläche gibt es auf Französisch, Deutsch, Italienisch und Englisch. Merkblätter und ein Teil der Fragen sind übersetzt; der Rest erscheint auf Französisch mit Hinweis. Die Übersetzungen DE/IT/EN sind provisorisch.',
    mobileTitle: 'iPhone und Android',
    mobileText: 'Demnächst im App Store und bei Google Play. Bis dahin lässt sich die Web-App als PWA installieren, auch in Safari: Teilen → Zum Home-Bildschirm.',
    disclaimerTitle: 'Hinweis',
    disclaimer: 'Lerninhalt, keine Rechtsberatung. Merkblätter, Fragen und Rechnungen können unvollständig oder überholt sein. Für den beruflichen Gebrauch eine fachkundige Prüfung einholen. Das Zertifikat «HR-Fachfrau/-Fachmann mit HRSE-Zertifikat» und der eidgenössische Fachausweis (A, B, C) sind zwei Abschlüsse.',
    footerNote: 'Herausgeber: Mohamed El Habib Ba, Prilly, Schweiz.',
    privacy: 'Datenschutz',
    support: 'Support',
    terms: 'Bedingungen',
    home: 'Website',
    app: 'App',
  },
  it: {
    skip: 'Vai al contenuto',
    langName: 'Italiano',
    title: 'RH Master CH — ripasso del diritto del lavoro svizzero',
    description: 'App offline per ripassare diritto del lavoro e HR in Svizzera: 9 moduli, quiz, calcolatori indicativi e glossario FR/DE/IT/EN.',
    kicker: 'Offline · senza account · senza tracciamento',
    h1: 'Ripassare diritto del lavoro e HR in Svizzera',
    lead: 'RH Master CH è uno strumento didattico per il certificato HRSE e l’attestato federale di specialista HR. Non rilascia alcun titolo e non sostituisce una consulenza legale.',
    openApp: 'Apri l’applicazione web',
    seeLegal: 'Privacy, assistenza e condizioni',
    featuresTitle: 'Cosa contiene l’app',
    features: [
      ['9 moduli', 'Contratto, tempo di lavoro, salario, vacanze, malattia e infortunio, fine del rapporto, parità e dati, reclutamento, salute e sicurezza. Ogni modulo ha una scheda, le leggi citate per nome e un quiz.'],
      ['137 domande', 'Le opzioni sono mescolate. Ogni risposta è spiegata con la legge di riferimento. È disponibile «Rivedi i miei errori». Le domande storiche restano una bozza non convalidata.'],
      ['Percorso', 'Micro-lezioni, carte a ripetizione dilazionata, casi, prove brevi e un piano fino alla data d’esame. Non è un programma ufficiale HRSE.'],
      ['5 calcolatori indicativi', 'Salario lordo → netto, vacanze pro rata, ore supplementari, termine di disdetta e periodo di protezione. Le aliquote senza tariffa unica si inseriscono a mano.'],
      ['Glossario di 108 termini', 'Ricerca in francese, tedesco, italiano e inglese, senza obbligo di accenti. Le definizioni sono indicative.'],
      ['Dati locali', 'I progressi restano sul dispositivo. Nessun account, nessuna pubblicità, nessuna misura di audience.'],
    ],
    modulesTitle: 'I 9 moduli',
    modules: ['Contratto di lavoro', 'Tempo di lavoro e di riposo', 'Salario e assicurazioni sociali', 'Vacanze, giorni festivi e congedi', 'Malattia e infortunio', 'Fine del rapporto di lavoro', 'Parità, personalità e dati', 'Reclutamento e integrazione', 'Salute, sicurezza e gestione HR'],
    sourcesTitle: 'Fonti citate',
    sources: 'I testi di legge si consultano su Fedlex. Le aliquote già indicate nei calcolatori citano l’UFAS (sozialversicherungen.admin.ch) e l’OCAS, consultati il 31 ottobre 2026, e restano «da confermare». Le pagine d’esame HRSE servono da contesto didattico. L’app non è affiliata né a HRSE né alla Confederazione.',
    langsTitle: 'Lingue',
    langsText: 'L’interfaccia è disponibile in francese, tedesco, italiano e inglese. Le schede e una parte delle domande sono tradotte; il resto compare in francese con un avviso. Le traduzioni DE/IT/EN sono provvisorie.',
    mobileTitle: 'iPhone e Android',
    mobileText: 'Presto disponibile su App Store e Google Play. Nel frattempo l’app web si installa come PWA, anche da Safari: Condividi → Aggiungi alla schermata Home.',
    disclaimerTitle: 'Avvertenza',
    disclaimer: 'Contenuto didattico, non una consulenza legale. Schede, domande e calcoli possono essere incompleti o superati. Per un uso professionale serve una verifica competente. Il certificato «Gestore HR con certificato HRSE» e l’attestato federale (opzioni A, B, C) sono due titoli distinti.',
    footerNote: 'Editore: Mohamed El Habib Ba, Prilly, Svizzera.',
    privacy: 'Privacy',
    support: 'Assistenza',
    terms: 'Condizioni',
    home: 'Sito',
    app: 'App',
  },
  en: {
    skip: 'Skip to content',
    langName: 'English',
    title: 'RH Master CH — Swiss employment law revision',
    description: 'Offline app to revise Swiss employment law and HR: 9 modules, quizzes, indicative calculators and a FR/DE/IT/EN glossary.',
    kicker: 'Offline · no account · no tracking',
    h1: 'Revise Swiss employment law and HR',
    lead: 'RH Master CH is a study tool for the HRSE certificate and the federal HR specialist brevet. It awards no qualification and is not legal advice.',
    openApp: 'Open the web app',
    seeLegal: 'Privacy, support and terms',
    featuresTitle: 'What the app contains',
    features: [
      ['9 modules', 'Contract, working time, pay, holidays, illness and accident, end of employment, equality and data, recruitment, health and safety. Each module has a fact sheet, statutes named without invented article numbers, and a quiz.'],
      ['137 questions', 'Options are shuffled. Each answer is explained with the statute name. A “Review my mistakes” mode is available. The historical questions remain an unreviewed draft.'],
      ['Study path', 'Short lessons, spaced-repetition cards, cases, short mocks and a plan up to the exam date. This is not an official HRSE syllabus.'],
      ['5 indicative calculators', 'Gross-to-net pay, pro-rata holidays, overtime, notice period and protection period. Rates with no single scale are entered by hand.'],
      ['108-term glossary', 'Search in French, German, Italian and English, accent-insensitive. Definitions are indicative.'],
      ['Local data', 'Progress stays on the device. No account, no ads, no audience measurement.'],
    ],
    modulesTitle: 'The 9 modules',
    modules: ['Employment contract', 'Working time and rest', 'Pay and social insurance', 'Holidays, public holidays and leave', 'Illness and accident', 'End of employment', 'Equality, personality and data', 'Recruitment and onboarding', 'Health, safety and HR management'],
    sourcesTitle: 'Cited sources',
    sources: 'Statute texts are on Fedlex. Calculator values already filled in cite the FSIO (sozialversicherungen.admin.ch) and OCAS, consulted on 31 October 2026, and remain “to be confirmed”. HRSE exam pages are study context. The app is affiliated with neither HRSE nor the Confederation.',
    langsTitle: 'Languages',
    langsText: 'The interface is available in French, German, Italian and English. Fact sheets and some questions are translated; the rest appears in French with a notice. DE/IT/EN translations are provisional.',
    mobileTitle: 'iPhone and Android',
    mobileText: 'Coming soon on the App Store and Google Play. Until then, the web app installs as a PWA, including from Safari: Share → Add to Home Screen.',
    disclaimerTitle: 'Notice',
    disclaimer: 'Educational content, not legal advice. Fact sheets, questions and calculations may be incomplete or outdated. Have any professional use reviewed by a competent person. The “HR specialist with HRSE certificate” and the federal brevet (options A, B, C) are two different qualifications.',
    footerNote: 'Publisher: Mohamed El Habib Ba, Prilly, Switzerland.',
    privacy: 'Privacy',
    support: 'Support',
    terms: 'Terms',
    home: 'Site',
    app: 'App',
  },
};

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
}

function prefix(depth) {
  return depth === 0 ? '' : '../'.repeat(depth);
}

function langHref(kind, lang, depth) {
  const p = prefix(depth);
  if (kind === 'site') return lang === 'fr' ? `${p}site/` : `${p}site/${lang}/`;
  return lang === 'fr' ? `${p}${kind}/` : `${p}${kind}/${lang}/`;
}

function appHref(depth) {
  return `${prefix(depth)}`;
}

function cssHref(depth) {
  return `${prefix(depth)}site/styles.css`;
}

function langNav(kind, current, depth) {
  return LANGS.map((lang) => {
    const href = langHref(kind, lang, depth);
    const currentAttr = lang === current ? ' aria-current="page"' : '';
    return `<a href="${href}" hreflang="${lang}" lang="${lang}"${currentAttr}>${copy[lang].langName}</a>`;
  }).join('');
}

function pageShell({ lang, title, description, depth, kind, body }) {
  const c = copy[lang];
  const p = prefix(depth);
  const canonicalLangs = LANGS.map((code) => {
    let href;
    if (kind === 'site') href = code === 'fr' ? `${p}site/` : `${p}site/${code}/`;
    else href = code === 'fr' ? `${p}${kind}/` : `${p}${kind}/${code}/`;
    return `<link rel="alternate" hreflang="${code}" href="${href}">`;
  }).join('\n');
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="index,follow">
<meta name="theme-color" content="#8E1528">
<link rel="stylesheet" href="${cssHref(depth)}">
<link rel="icon" href="${p}icons/icon-192.png">
${canonicalLangs}
<link rel="alternate" hreflang="x-default" href="${kind === 'site' ? `${p}site/` : `${p}${kind}/`}">
</head>
<body>
<a class="skip" href="#contenu">${esc(c.skip)}</a>
${body}
</body>
</html>
`;
}

function header(lang, depth, kind) {
  const c = copy[lang];
  return `<header class="site-header"><div class="wrap bar">
<a class="brand" href="${langHref('site', lang, depth)}"><span class="mark" aria-hidden="true">RH</span> RH Master CH</a>
<nav class="nav" aria-label="${esc(c.home)}">
<a href="${appHref(depth)}">${esc(c.app)}</a>
<a href="${langHref('privacy', lang, depth)}">${esc(c.privacy)}</a>
<a href="${langHref('support', lang, depth)}">${esc(c.support)}</a>
<a href="${langHref('terms', lang, depth)}">${esc(c.terms)}</a>
</nav>
<nav class="langs" aria-label="Language">${langNav(kind, lang, depth)}</nav>
</div></header>`;
}

function footer(lang, depth) {
  const c = copy[lang];
  return `<footer class="site-footer"><div class="wrap bar">
<p class="muted">${esc(c.footerNote)}</p>
<nav class="footer-links">
<a href="${langHref('site', lang, depth)}">${esc(c.home)}</a>
<a href="${appHref(depth)}">${esc(c.app)}</a>
<a href="${langHref('privacy', lang, depth)}">${esc(c.privacy)}</a>
<a href="${langHref('support', lang, depth)}">${esc(c.support)}</a>
<a href="${langHref('terms', lang, depth)}">${esc(c.terms)}</a>
</nav>
</div></footer>`;
}

function landing(lang) {
  const c = copy[lang];
  const depth = lang === 'fr' ? 1 : 2;
  const features = c.features.map(([t, d]) => `<article class="card"><h3>${esc(t)}</h3><p>${esc(d)}</p></article>`).join('');
  const modules = c.modules.map((m) => `<li>${esc(m)}</li>`).join('');
  const body = `${header(lang, depth, 'site')}
<main id="contenu" class="wrap">
<section class="hero">
<p class="kicker">${esc(c.kicker)}</p>
<h1>${esc(c.h1)}</h1>
<p>${esc(c.lead)}</p>
<div class="actions">
<a class="btn" href="${appHref(depth)}">${esc(c.openApp)}</a>
<a class="btn btn-secondary" href="#legal">${esc(c.seeLegal)}</a>
</div>
</section>
<section>
<h2>${esc(c.featuresTitle)}</h2>
<div class="grid grid-3">${features}</div>
</section>
<section class="grid grid-2">
<article class="card"><h2>${esc(c.modulesTitle)}</h2><ol class="clean">${modules}</ol></article>
<article class="card"><h2>${esc(c.sourcesTitle)}</h2><p>${esc(c.sources)}</p><p><a href="https://www.fedlex.admin.ch/">Fedlex</a> · <a href="https://www.bsv.admin.ch/">OFAS / BSV</a> · <a href="https://www.hrse.ch/">HRSE</a></p></article>
</section>
<section class="grid grid-2">
<article class="card"><h2>${esc(c.langsTitle)}</h2><p>${esc(c.langsText)}</p></article>
<article class="card"><h2>${esc(c.mobileTitle)}</h2><p>${esc(c.mobileText)}</p></article>
</section>
<section class="note"><h2>${esc(c.disclaimerTitle)}</h2><p>${esc(c.disclaimer)}</p></section>
<section id="legal" class="card">
<h2>${esc(c.seeLegal)}</h2>
<p><a href="${langHref('privacy', lang, depth)}">${esc(c.privacy)}</a> · <a href="${langHref('support', lang, depth)}">${esc(c.support)}</a> · <a href="${langHref('terms', lang, depth)}">${esc(c.terms)}</a></p>
</section>
</main>
${footer(lang, depth)}`;
  return pageShell({ lang, title: c.title, description: c.description, depth, kind: 'site', body });
}

const legal = {
  privacy: {
    fr: {
      title: 'Confidentialité — RH Master CH',
      h1: 'Politique de confidentialité — RH Master CH',
      intro: 'En bref : RH Master CH ne collecte aucune donnée personnelle. Pas de compte sur nos serveurs, pas de publicité, pas de suivi. Ce que vous saisissez reste sur votre appareil.',
      sections: [
        ['1. Responsable', 'Mohamed El Habib Ba<br>Chemin de la Suettaz 17, 1008 Prilly, Suisse<br>Contact : voir la page d’assistance.'],
        ['2. Données enregistrées par l’app', 'Votre progression (fiches lues, scores, erreurs à revoir, parcours) ; les valeurs saisies dans les calculateurs et vos préférences de langue et d’affichage. Toutes ces données sont enregistrées uniquement sur votre appareil (stockage local de l’app ; sur le web : stockage du navigateur, clé rhmaster:v1). Elles ne sont envoyées à aucun serveur, ni à nous, ni à des tiers.'],
        ['3. Autorisations de l’appareil', 'Aucune autorisation particulière n’est exigée pour réviser. L’app reste utilisable hors ligne.'],
        ['4. Tiers, publicité et suivi', 'L’app et ce site ne contiennent aucun outil de mesure d’audience, aucune publicité et aucun SDK de suivi. Nous ne vendons, ne louons et ne partageons aucune donnée.'],
        ['5. Hébergement', 'La version web et ces pages sont servies par GitHub Pages (GitHub, Inc.), qui peut enregistrer des journaux techniques (adresse IP, navigateur) pour la sécurité du service, selon sa propre politique. L’app iOS / Android ne contacte pas nos serveurs.'],
        ['6. Durée de conservation et suppression', 'Les données restent sur votre appareil tant que vous ne les supprimez pas. Vous pouvez les effacer dans Réglages, en désinstallant l’app, ou, sur le web, en effaçant les données du site.'],
        ['7. Enfants', 'L’app ne s’adresse pas spécifiquement aux enfants et ne collecte aucune donnée les concernant sur nos serveurs.'],
        ['8. Vos droits', 'Conformément à la loi fédérale sur la protection des données (nLPD) et, le cas échéant, au RGPD, vous pouvez nous contacter. Comme nous ne détenons aucune donnée vous concernant, vos données restent sous votre contrôle sur votre appareil.'],
        ['9. Modifications', 'Si une future version ajoute une synchronisation en ligne, un compte ou un paiement réel, cette politique sera mise à jour avant la mise en service.'],
      ],
    },
    de: {
      title: 'Datenschutz — RH Master CH',
      h1: 'Datenschutzerklärung — RH Master CH',
      intro: 'Kurz gesagt: RH Master CH erhebt keine Personendaten. Kein Konto auf unseren Servern, keine Werbung, kein Tracking. Was Sie eingeben, bleibt auf Ihrem Gerät.',
      sections: [
        ['1. Verantwortliche Stelle', 'Mohamed El Habib Ba<br>Chemin de la Suettaz 17, 1008 Prilly, Schweiz<br>Kontakt: siehe Support-Seite.'],
        ['2. In der App gespeicherte Daten', 'Ihr Fortschritt (gelesene Merkblätter, Punkte, zu wiederholende Fehler, Lernpfad); die in den Rechnern erfassten Werte sowie Sprach- und Anzeigeeinstellungen. Alle diese Daten liegen nur auf Ihrem Gerät (lokaler App-Speicher; im Web: Browserspeicher, Schlüssel rhmaster:v1). Sie werden an keinen Server gesendet, weder an uns noch an Dritte.'],
        ['3. Geräteberechtigungen', 'Zum Wiederholen ist keine besondere Berechtigung nötig. Die App bleibt offline nutzbar.'],
        ['4. Dritte, Werbung und Tracking', 'Die App und diese Website enthalten kein Reichweitenmesswerkzeug, keine Werbung und kein Tracking-SDK. Wir verkaufen, vermieten und teilen keine Daten.'],
        ['5. Hosting', 'Die Web-Version und diese Seiten werden von GitHub Pages (GitHub, Inc.) ausgeliefert. GitHub kann technische Protokolle (IP-Adresse, Browser) zur Sicherheit des Dienstes speichern, gemäss eigener Richtlinie. Die iOS-/Android-App kontaktiert unsere Server nicht.'],
        ['6. Aufbewahrung und Löschung', 'Die Daten bleiben auf Ihrem Gerät, bis Sie sie löschen. Das geht in den Einstellungen, durch Deinstallation oder, im Web, durch Löschen der Website-Daten.'],
        ['7. Kinder', 'Die App richtet sich nicht speziell an Kinder und erhebt keine sie betreffenden Daten auf unseren Servern.'],
        ['8. Ihre Rechte', 'Nach dem Bundesgesetz über den Datenschutz (DSG) und gegebenenfalls der DSGVO können Sie uns kontaktieren. Da wir keine Daten über Sie halten, bleiben Ihre Daten auf Ihrem Gerät unter Ihrer Kontrolle.'],
        ['9. Änderungen', 'Falls eine künftige Version eine Online-Synchronisierung, ein Konto oder eine echte Zahlung einführt, wird diese Erklärung vor der Inbetriebnahme angepasst.'],
      ],
    },
    it: {
      title: 'Privacy — RH Master CH',
      h1: 'Informativa sulla privacy — RH Master CH',
      intro: 'In breve: RH Master CH non raccoglie dati personali. Nessun account sui nostri server, nessuna pubblicità, nessun tracciamento. Ciò che inserisci resta sul tuo dispositivo.',
      sections: [
        ['1. Titolare', 'Mohamed El Habib Ba<br>Chemin de la Suettaz 17, 1008 Prilly, Svizzera<br>Contatto: vedi la pagina di assistenza.'],
        ['2. Dati salvati dall’app', 'I tuoi progressi (schede lette, punteggi, errori da rivedere, percorso); i valori inseriti nei calcolatori e le preferenze di lingua e visualizzazione. Tutti questi dati restano solo sul dispositivo (memoria locale dell’app; sul web: memoria del browser, chiave rhmaster:v1). Non sono inviati ad alcun server, né a noi né a terzi.'],
        ['3. Autorizzazioni del dispositivo', 'Per ripassare non è richiesta alcuna autorizzazione particolare. L’app resta utilizzabile offline.'],
        ['4. Terzi, pubblicità e tracciamento', 'L’app e questo sito non contengono strumenti di misura dell’audience, pubblicità o SDK di tracciamento. Non vendiamo, affittiamo né condividiamo dati.'],
        ['5. Hosting', 'La versione web e queste pagine sono servite da GitHub Pages (GitHub, Inc.), che può registrare log tecnici (indirizzo IP, browser) per la sicurezza del servizio, secondo la propria informativa. L’app iOS / Android non contatta i nostri server.'],
        ['6. Conservazione e cancellazione', 'I dati restano sul dispositivo finché non li cancelli. Puoi farlo nelle Impostazioni, disinstallando l’app o, sul web, cancellando i dati del sito.'],
        ['7. Minori', 'L’app non si rivolge specificamente ai minori e non raccoglie dati che li riguardano sui nostri server.'],
        ['8. I tuoi diritti', 'Ai sensi della legge federale sulla protezione dei dati (LPD) e, se applicabile, del GDPR, puoi contattarci. Poiché non deteniamo dati che ti riguardano, i tuoi dati restano sotto il tuo controllo sul dispositivo.'],
        ['9. Modifiche', 'Se una versione futura aggiunge una sincronizzazione online, un account o un pagamento reale, questa informativa sarà aggiornata prima dell’attivazione.'],
      ],
    },
    en: {
      title: 'Privacy — RH Master CH',
      h1: 'Privacy policy — RH Master CH',
      intro: 'In short: RH Master CH collects no personal data. No account on our servers, no ads, no tracking. What you enter stays on your device.',
      sections: [
        ['1. Controller', 'Mohamed El Habib Ba<br>Chemin de la Suettaz 17, 1008 Prilly, Switzerland<br>Contact: see the support page.'],
        ['2. Data stored by the app', 'Your progress (fact sheets read, scores, mistakes to review, study path); values entered in the calculators; and language and display preferences. All of this stays only on your device (local app storage; on the web: browser storage, key rhmaster:v1). It is sent to no server, neither to us nor to third parties.'],
        ['3. Device permissions', 'No special permission is required to revise. The app remains usable offline.'],
        ['4. Third parties, ads and tracking', 'The app and this site contain no audience measurement, no ads and no tracking SDK. We do not sell, rent or share any data.'],
        ['5. Hosting', 'The web version and these pages are served by GitHub Pages (GitHub, Inc.), which may keep technical logs (IP address, browser) for service security, under its own policy. The iOS / Android app does not contact our servers.'],
        ['6. Retention and deletion', 'Data stays on your device until you delete it. You can do so in Settings, by uninstalling the app, or, on the web, by clearing the site data.'],
        ['7. Children', 'The app is not specifically directed at children and collects no data about them on our servers.'],
        ['8. Your rights', 'Under the Swiss Federal Act on Data Protection (FADP) and, where applicable, the GDPR, you may contact us. Because we hold no data about you, your data remains under your control on your device.'],
        ['9. Changes', 'If a future version adds online sync, an account or a real payment, this policy will be updated before that service starts.'],
      ],
    },
  },
  support: {
    fr: {
      title: 'Assistance — RH Master CH',
      h1: 'Assistance — RH Master CH',
      intro: 'Révisez le droit du travail suisse : 9 modules, 137 questions de quiz, calculateurs indicatifs et glossaire FR/DE/IT/EN.',
      sections: [
        ['Nous contacter', 'Signalez un problème ou posez une question en ouvrant un ticket : <a href="https://github.com/mohamadalhabib92/rh-master-ch/issues">github.com/mohamadalhabib92/rh-master-ch/issues</a>.<br>Éditeur : Mohamed El Habib Ba, Chemin de la Suettaz 17, 1008 Prilly, Suisse.'],
        ['Questions fréquentes', '<p><strong>Faut-il un compte ?</strong> Non. Vos données restent sur votre appareil.</p><p><strong>L’app fonctionne-t-elle hors ligne ?</strong> Oui, une fois installée.</p><p><strong>Comment effacer mes données ?</strong> Dans Réglages, ou désinstallez l’app (sur le web : effacez les données du site).</p><p><strong>Application mobile native ?</strong> Bientôt disponible sur l’App Store et Google Play.</p>'],
        ['Version web', 'Ouvrez l’application web depuis le bouton du site. Sur iPhone ou iPad, ouvrez-la dans Safari puis Partager → « Sur l’écran d’accueil ».'],
      ],
    },
    de: {
      title: 'Support — RH Master CH',
      h1: 'Support — RH Master CH',
      intro: 'Schweizer Arbeitsrecht wiederholen: 9 Module, 137 Quizfragen, Richtrechner und Glossar FR/DE/IT/EN.',
      sections: [
        ['Kontakt', 'Melden Sie ein Problem oder stellen Sie eine Frage über ein Ticket: <a href="https://github.com/mohamadalhabib92/rh-master-ch/issues">github.com/mohamadalhabib92/rh-master-ch/issues</a>.<br>Herausgeber: Mohamed El Habib Ba, Chemin de la Suettaz 17, 1008 Prilly, Schweiz.'],
        ['Häufige Fragen', '<p><strong>Braucht es ein Konto?</strong> Nein. Ihre Daten bleiben auf dem Gerät.</p><p><strong>Funktioniert die App offline?</strong> Ja, nach der Installation.</p><p><strong>Wie lösche ich meine Daten?</strong> In den Einstellungen oder durch Deinstallation (im Web: Website-Daten löschen).</p><p><strong>Native Mobile-App?</strong> Demnächst im App Store und bei Google Play.</p>'],
        ['Web-Version', 'Öffnen Sie die Web-App über die Schaltfläche der Website. Auf iPhone oder iPad in Safari öffnen, dann Teilen → «Zum Home-Bildschirm».'],
      ],
    },
    it: {
      title: 'Assistenza — RH Master CH',
      h1: 'Assistenza — RH Master CH',
      intro: 'Ripassa il diritto del lavoro svizzero: 9 moduli, 137 domande di quiz, calcolatori indicativi e glossario FR/DE/IT/EN.',
      sections: [
        ['Contatto', 'Segnala un problema o fai una domanda aprendo un ticket: <a href="https://github.com/mohamadalhabib92/rh-master-ch/issues">github.com/mohamadalhabib92/rh-master-ch/issues</a>.<br>Editore: Mohamed El Habib Ba, Chemin de la Suettaz 17, 1008 Prilly, Svizzera.'],
        ['Domande frequenti', '<p><strong>Serve un account?</strong> No. I dati restano sul dispositivo.</p><p><strong>L’app funziona offline?</strong> Sì, una volta installata.</p><p><strong>Come cancello i dati?</strong> Nelle Impostazioni, oppure disinstalla l’app (sul web: cancella i dati del sito).</p><p><strong>App mobile nativa?</strong> Presto disponibile su App Store e Google Play.</p>'],
        ['Versione web', 'Apri l’applicazione web dal pulsante del sito. Su iPhone o iPad, aprila in Safari poi Condividi → «Aggiungi alla schermata Home».'],
      ],
    },
    en: {
      title: 'Support — RH Master CH',
      h1: 'Support — RH Master CH',
      intro: 'Revise Swiss employment law: 9 modules, 137 quiz questions, indicative calculators and a FR/DE/IT/EN glossary.',
      sections: [
        ['Contact', 'Report a problem or ask a question by opening a ticket: <a href="https://github.com/mohamadalhabib92/rh-master-ch/issues">github.com/mohamadalhabib92/rh-master-ch/issues</a>.<br>Publisher: Mohamed El Habib Ba, Chemin de la Suettaz 17, 1008 Prilly, Switzerland.'],
        ['FAQ', '<p><strong>Do I need an account?</strong> No. Your data stays on your device.</p><p><strong>Does the app work offline?</strong> Yes, once installed.</p><p><strong>How do I delete my data?</strong> In Settings, or uninstall the app (on the web: clear the site data).</p><p><strong>Native mobile app?</strong> Coming soon on the App Store and Google Play.</p>'],
        ['Web version', 'Open the web app from the site button. On iPhone or iPad, open it in Safari then Share → “Add to Home Screen”.'],
      ],
    },
  },
  terms: {
    fr: {
      title: 'Conditions d’utilisation — RH Master CH',
      h1: 'Conditions d’utilisation — RH Master CH',
      intro: 'Ces conditions s’appliquent à l’application RH Master CH et aux pages de ce site. En utilisant l’app, vous les acceptez.',
      sections: [
        ['1. Éditeur', 'Mohamed El Habib Ba, Chemin de la Suettaz 17, 1008 Prilly, Suisse. Contact : page d’assistance.'],
        ['2. Objet', 'RH Master CH est un outil pédagogique pour réviser le droit du travail et les RH en Suisse. Il ne délivre ni le certificat HRSE, ni le brevet fédéral, et n’est affilié à aucun organisme d’examen.'],
        ['3. Pas un conseil juridique', 'Les fiches, questions, glossaire et calculateurs sont indicatifs. Ils peuvent être incomplets, provisoires ou dépassés. Ils ne remplacent ni les textes officiels, ni un avis professionnel.'],
        ['4. Usage', 'L’application web est utilisable sans compte. Les versions natives iOS et Android sont « bientôt disponibles ». Vous vous engagez à ne pas présenter le contenu comme un examen officiel ou un avis juridique.'],
        ['5. Données', 'Aucune donnée personnelle n’est collectée par l’éditeur. Le détail figure dans la politique de confidentialité. La clé locale rhmaster:v1 reste sur votre appareil.'],
        ['6. Propriété', 'Le nom RH Master CH, l’interface et les textes originaux de l’app appartiennent à l’éditeur, sous réserve des textes officiels cités (lois, pages d’autorités) qui restent ceux de leurs auteurs.'],
        ['7. Disponibilité', 'Le service web dépend de GitHub Pages. Aucune disponibilité permanente n’est garantie. L’app est conçue pour fonctionner hors ligne une fois chargée.'],
        ['8. Responsabilité', 'Dans les limites du droit suisse, l’éditeur n’est pas responsable des décisions prises sur la seule base du contenu, ni d’un résultat d’examen.'],
        ['9. Droit applicable', 'Droit suisse. For : tribunaux compétents du canton de Vaud, sous réserve des fors impératifs.'],
        ['10. Modifications', 'Ces conditions peuvent être mises à jour. La date en tête de page fait foi.'],
      ],
    },
    de: {
      title: 'Nutzungsbedingungen — RH Master CH',
      h1: 'Nutzungsbedingungen — RH Master CH',
      intro: 'Diese Bedingungen gelten für die App RH Master CH und die Seiten dieser Website. Mit der Nutzung akzeptieren Sie sie.',
      sections: [
        ['1. Herausgeber', 'Mohamed El Habib Ba, Chemin de la Suettaz 17, 1008 Prilly, Schweiz. Kontakt: Support-Seite.'],
        ['2. Zweck', 'RH Master CH ist ein Lernwerkzeug zum Wiederholen von Arbeitsrecht und HR in der Schweiz. Es verleiht weder das HRSE-Zertifikat noch den eidgenössischen Fachausweis und ist mit keiner Prüfungsstelle verbunden.'],
        ['3. Keine Rechtsberatung', 'Merkblätter, Fragen, Glossar und Rechner sind Richtwerte. Sie können unvollständig, provisorisch oder überholt sein. Sie ersetzen weder die amtlichen Texte noch eine fachliche Auskunft.'],
        ['4. Nutzung', 'Die Web-App ist ohne Konto nutzbar. Die nativen Versionen für iOS und Android sind «demnächst verfügbar». Der Inhalt darf nicht als offizielle Prüfung oder Rechtsauskunft dargestellt werden.'],
        ['5. Daten', 'Der Herausgeber erhebt keine Personendaten. Einzelheiten stehen in der Datenschutzerklärung. Der lokale Schlüssel rhmaster:v1 bleibt auf Ihrem Gerät.'],
        ['6. Eigentum', 'Name, Oberfläche und eigene Texte der App gehören dem Herausgeber, vorbehältlich zitierter amtlicher Texte, die ihren Urhebern gehören.'],
        ['7. Verfügbarkeit', 'Der Webdienst hängt von GitHub Pages ab. Eine ständige Verfügbarkeit wird nicht zugesichert. Nach dem Laden ist die App für den Offline-Betrieb gebaut.'],
        ['8. Haftung', 'Im Rahmen des Schweizer Rechts haftet der Herausgeber nicht für Entscheide, die allein auf dem Inhalt beruhen, und nicht für ein Prüfungsergebnis.'],
        ['9. Anwendbares Recht', 'Schweizer Recht. Gerichtsstand: zuständige Gerichte des Kantons Waadt, vorbehältlich zwingender Gerichtsstände.'],
        ['10. Änderungen', 'Diese Bedingungen können angepasst werden. Massgebend ist das Datum oben auf der Seite.'],
      ],
    },
    it: {
      title: 'Condizioni d’uso — RH Master CH',
      h1: 'Condizioni d’uso — RH Master CH',
      intro: 'Queste condizioni si applicano all’app RH Master CH e alle pagine di questo sito. Usando l’app, le accetti.',
      sections: [
        ['1. Editore', 'Mohamed El Habib Ba, Chemin de la Suettaz 17, 1008 Prilly, Svizzera. Contatto: pagina di assistenza.'],
        ['2. Oggetto', 'RH Master CH è uno strumento didattico per ripassare diritto del lavoro e HR in Svizzera. Non rilascia né il certificato HRSE né l’attestato federale e non è affiliato ad alcun ente d’esame.'],
        ['3. Non è una consulenza legale', 'Schede, domande, glossario e calcolatori sono indicativi. Possono essere incompleti, provvisori o superati. Non sostituiscono i testi ufficiali né un parere professionale.'],
        ['4. Uso', 'L’app web si usa senza account. Le versioni native iOS e Android sono «presto disponibili». Il contenuto non va presentato come esame ufficiale o parere legale.'],
        ['5. Dati', 'L’editore non raccoglie dati personali. I dettagli sono nell’informativa sulla privacy. La chiave locale rhmaster:v1 resta sul dispositivo.'],
        ['6. Proprietà', 'Nome, interfaccia e testi originali dell’app appartengono all’editore, fatti salvi i testi ufficiali citati, che restano dei rispettivi autori.'],
        ['7. Disponibilità', 'Il servizio web dipende da GitHub Pages. Non è garantita una disponibilità permanente. Dopo il caricamento, l’app è pensata per funzionare offline.'],
        ['8. Responsabilità', 'Nei limiti del diritto svizzero, l’editore non risponde delle decisioni prese solo sulla base del contenuto, né di un risultato d’esame.'],
        ['9. Diritto applicabile', 'Diritto svizzero. Foro: tribunali competenti del Canton Vaud, fatti salvi i fori inderogabili.'],
        ['10. Modifiche', 'Queste condizioni possono essere aggiornate. Fa fede la data in testa alla pagina.'],
      ],
    },
    en: {
      title: 'Terms of use — RH Master CH',
      h1: 'Terms of use — RH Master CH',
      intro: 'These terms apply to the RH Master CH app and to the pages of this site. By using the app, you accept them.',
      sections: [
        ['1. Publisher', 'Mohamed El Habib Ba, Chemin de la Suettaz 17, 1008 Prilly, Switzerland. Contact: support page.'],
        ['2. Purpose', 'RH Master CH is a study tool for Swiss employment law and HR. It awards neither the HRSE certificate nor the federal brevet, and it is not affiliated with any examining body.'],
        ['3. Not legal advice', 'Fact sheets, questions, the glossary and the calculators are indicative. They may be incomplete, provisional or outdated. They replace neither official texts nor professional advice.'],
        ['4. Use', 'The web app works without an account. Native iOS and Android versions are “coming soon”. You may not present the content as an official exam or as legal advice.'],
        ['5. Data', 'The publisher collects no personal data. Details are in the privacy policy. The local key rhmaster:v1 stays on your device.'],
        ['6. Ownership', 'The RH Master CH name, interface and original app texts belong to the publisher, except cited official texts, which remain with their authors.'],
        ['7. Availability', 'The web service depends on GitHub Pages. Continuous availability is not guaranteed. Once loaded, the app is built to work offline.'],
        ['8. Liability', 'To the extent allowed by Swiss law, the publisher is not liable for decisions based only on the content, or for an exam result.'],
        ['9. Governing law', 'Swiss law. Venue: competent courts of the Canton of Vaud, subject to mandatory venues.'],
        ['10. Changes', 'These terms may be updated. The date at the top of the page controls.'],
      ],
    },
  },
};

function legalPage(kind, lang) {
  const c = copy[lang];
  const page = legal[kind][lang];
  const depth = lang === 'fr' ? 1 : 2;
  const updatedLabel = { fr: 'Dernière mise à jour', de: 'Letzte Aktualisierung', it: 'Ultimo aggiornamento', en: 'Last updated' }[lang];
  const sections = page.sections.map(([h, p]) => `<h2>${esc(h)}</h2><p>${p}</p>`).join('\n');
  const body = `${header(lang, depth, kind)}
<main id="contenu" class="legal">
<h1>${esc(page.h1)}</h1>
<p class="muted">${esc(updatedLabel)} : ${esc(UPDATED_I18N[lang])}</p>
<p><strong>${page.intro}</strong></p>
${sections}
<p><a href="${appHref(depth)}">${esc(c.openApp)}</a></p>
</main>
${footer(lang, depth)}`;
  return pageShell({ lang, title: page.title, description: page.intro, depth, kind, body });
}

function write(rel, content) {
  const dest = path.join(publicDir, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, content);
}

write('site/styles.css', CSS);
write('site/index.html', landing('fr'));
for (const lang of ['de', 'it', 'en']) write(`site/${lang}/index.html`, landing(lang));
for (const kind of ['privacy', 'support', 'terms']) {
  write(`${kind}/index.html`, legalPage(kind, 'fr'));
  for (const lang of ['de', 'it', 'en']) write(`${kind}/${lang}/index.html`, legalPage(kind, lang));
}

console.log('Site OK — landing FR/DE/IT/EN, privacy/support/terms FR/DE/IT/EN.');
