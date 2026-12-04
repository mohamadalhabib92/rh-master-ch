import type { Drill, DrillItem, ExamSim } from '../curriculum/types';

export const FULL_MOCK_ID = 'ex-complet';
export const FULL_MOCK_MINUTES = 180;

export type SourcedItem = DrillItem & { sourceName?: string };

/**
 * Séance de 3 heures. Les questions sont celles des exercices déjà dans le parcours.
 * La source de chaque item est copiée depuis l’exercice, sans en inventer.
 */
export function buildFullMock(drills: readonly Drill[], consultedAt: string): ExamSim {
  const items: SourcedItem[] = drills.flatMap((drill) =>
    drill.items.map((item) => ({
      ...item,
      id: `${drill.id}-${item.id}`,
      sourceName: drill.source.name,
    })),
  );
  return {
    id: FULL_MOCK_ID,
    title: 'Entraînement complet — 3 heures',
    de: { title: 'Übung 3 Stunden' },
    format: 'seance-3h',
    minutes: FULL_MOCK_MINUTES,
    track: 'certificat',
    intro:
      'Trois heures, sur les exercices déjà dans le parcours, avec marque et relecture. Ce n’est pas un sujet officiel et cela ne délivre aucun titre. Les blancs courts restent disponibles.',
    items,
    source: {
      name: 'Sources déjà citées sur les exercices du parcours',
      url: 'https://www.fedlex.admin.ch/',
      consultedAt,
    },
  };
}

export function readSourceName(item: DrillItem): string | undefined {
  const named = (item as SourcedItem).sourceName;
  return typeof named === 'string' ? named : undefined;
}
