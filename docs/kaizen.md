# Kaizen

Petites améliorations sur `release/next`. Rien n’est fusionné dans `main`. La clé `rhmaster:v1` n’est pas modifiée : les marques de relecture restent dans l’écran.

## 2026-11-23

Écart visé : un entraînement au format d’un examen HRSE (minuté, relecture, source nommée). Ce n’est pas un sujet officiel et l’app ne délivre aucun titre.

### 1. Examen blanc : marque et relecture

Avant : le blanc était déjà minuté. On voyait l’explication au fil de l’eau, puis une note. Impossible de marquer une question ni de relire le sujet à la fin.

Après : un bouton marque la question en cours. À la fin (rendu ou temps écoulé), une relecture liste chaque item, les marqués d’abord, avec le statut correct, incorrect ou sans réponse, l’explication et la source. Les marques ne sont pas écrites dans `rhmaster:v1`. `saveMock` enregistre toujours seulement l’identifiant, la note et la date.

Fichiers : `src/app/mock/[id].tsx`, `src/lib/exam-session.ts`, `src/i18n/strings.ts`.

Tests : `src/lib/exam-session.test.ts` (ordre de relecture).

### 2. Source nommée, sinon « à vérifier »

Avant : le quiz affichait `YOUR_LEGAL_SOURCE` quand le code de loi n’était pas dans le dictionnaire. Les items d’un blanc, d’un exercice ou d’un cas ne montraient pas la source déjà portée par l’épreuve.

Après : si le code est dans `LAWS` (CO, LTr, etc.), le nom déjà écrit s’affiche. Si l’épreuve a déjà un `source.name` (CO, LTr, règlement HRSE lu dans le catalogue), ce nom s’affiche. Sinon : « à vérifier ». Aucun numéro d’article n’est ajouté.

Fichiers : `src/lib/exam-session.ts`, `src/app/quiz/[id].tsx`, `src/app/drill/[id].tsx`, `src/app/case/[id].tsx`.

Tests : `src/lib/exam-session.test.ts` (source connue, placeholder, absence d’article inventé).

### 3. Horloge lisible

Avant : le temps restant était arrondi à la minute supérieure (`Math.ceil`), donc « 1 min » jusqu’à la dernière seconde.

Après : l’horloge est `mm:ss`, en titre, et passe à la couleur danger dans la dernière minute. Le mouvement du blanc n’est pas ajouté : seul le texte change.

Fichiers : `src/app/mock/[id].tsx`, `src/lib/exam-session.ts`.

Tests : `src/lib/exam-session.test.ts` (`formatClock`).

## 2026-12-04

### 1. Séance de 3 heures

Avant : les blancs duraient 12, 15 ou 20 minutes. Le minuteur, la marque et la relecture existaient déjà.

Après : une séance « Entraînement complet — 3 heures » reprend les exercices déjà dans le parcours, avec le même minuteur, la même marque et la même relecture. Les trois blancs courts restent. `saveMock` ajoute seulement une ligne `{ examId, note, at }` comme avant. Aucune clé de `rhmaster:v1` n’est renommée.

Fichiers : `src/lib/full-mock.ts`, `src/curriculum/catalog.ts`, `src/curriculum/validate.ts`, `src/app/mock/[id].tsx`.

Tests : `src/lib/full-mock.test.ts`.

### 2. Source sur chaque explication

Avant : la source était en tête d’exercice ou d’examen. L’explication elle-même n’avait pas toujours de ligne de source.

Après : chaque explication affiche le nom déjà porté par l’exercice, la question ou le blanc. S’il n’y en a pas, la ligne dit « à vérifier ». Aucune source nouvelle n’est inventée. La séance de 3 heures recopie la source de l’exercice d’origine.

Fichiers : `src/components/Practice.tsx`, `src/app/drill/[id].tsx`, `src/app/mock/[id].tsx`, `src/lib/exam-session.ts`.

Tests : `src/lib/full-mock.test.ts`, `src/lib/exam-session.test.ts`.

## 2026-12-21

### 1. Copie avant restauration, et annulation

Avant : « Restaurer cette sauvegarde » réécrivait `rhmaster:v1` sans garder l’état d’avant. La copie `rhmaster:v1:before-rewrite` restait celle de la première réécriture.

Après : avant cet écrasement, l’état courant est écrit sous `rhmaster:v1:before-restore`, relu, et refusé si l’empreinte SHA-256 ou les comptes ne tiennent pas. Dans ce cas `rhmaster:v1` n’est pas modifié. Réglages affiche « Annuler la dernière restauration » tant que cette copie est valide. L’annulation réécrit la clé principale et garde la copie. Le format `rhmaster:v1` et `before-rewrite` ne changent pas.

Fichiers : `src/lib/persist.ts`, `src/lib/progress-export.ts`, `src/components/HealthyBackup.tsx`, `src/i18n/strings.ts`.

Tests : `src/lib/persist.test.ts`.

### 2. Enregistrement au passage en arrière-plan

Avant : une modification attendait 150 ms. Un passage en arrière-plan ou une fermeture d’onglet pouvait laisser l’écriture tomber. Un échec de `setItem` restait silencieux.

Après : `AppState` (`background`, `inactive`), `pagehide` et `visibilitychange` (onglet caché) vident ce délai. Un échec d’écriture reste affiché et la prochaine tentative réécrit le même état.

Fichiers : `src/lib/persist.ts`, `src/lib/persist-lifecycle.ts`, `src/app/_layout.tsx`, `src/app/(tabs)/settings.tsx`.

Tests : `src/lib/persist.test.ts`, `src/lib/persist-lifecycle.test.ts`.
