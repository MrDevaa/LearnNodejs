// Règles métier des tâches, en fonctions PURES (aucune base, aucun HTTP) : faciles à tester.
//
//   A_FAIRE ──demarrer──► EN_COURS ──terminer──► TERMINEE
//      └──────────────terminer──────────────────────┘ │
//      ▲─────────────────rouvrir──────────────────────┘

import { ErreurMetier } from '../../erreurs.js';

const TRANSITIONS = {
  demarrer: { depuis: ['A_FAIRE'], vers: 'EN_COURS' },
  terminer: { depuis: ['A_FAIRE', 'EN_COURS'], vers: 'TERMINEE' },
  rouvrir: { depuis: ['TERMINEE'], vers: 'A_FAIRE' },
};

export const ACTIONS = Object.keys(TRANSITIONS);

/** Renvoie le nouveau statut, ou lève une ErreurMetier si la transition est interdite */
export function nouveauStatut(statutActuel, action) {
  const transition = TRANSITIONS[action];
  if (!transition) throw new ErreurMetier(`Action inconnue : ${action}`);
  if (!transition.depuis.includes(statutActuel)) {
    throw new ErreurMetier(`Impossible de "${action}" une tâche au statut ${statutActuel}`);
  }
  return transition.vers;
}

export function verifierModification(tache, changements) {
  if (tache.statut === 'TERMINEE' && Object.keys(changements).some((c) => c !== 'description')) {
    throw new ErreurMetier('Une tâche terminée ne peut plus être modifiée (sauf sa description). Rouvre-la d’abord.');
  }
}

export function estEnRetard(tache, maintenant = new Date()) {
  return tache.statut !== 'TERMINEE' && tache.echeance !== null && new Date(tache.echeance) < maintenant;
}
