// Tests UNITAIRES des règles métier : fonctions pures, aucune base, aucun serveur.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { estEnRetard, nouveauStatut, verifierModification } from '../src/modules/taches/taches.regles.js';
import { ErreurMetier } from '../src/erreurs.js';

describe('Règles des tâches', () => {
  it('autorise les transitions valides', () => {
    assert.equal(nouveauStatut('A_FAIRE', 'demarrer'), 'EN_COURS');
    assert.equal(nouveauStatut('A_FAIRE', 'terminer'), 'TERMINEE');
    assert.equal(nouveauStatut('EN_COURS', 'terminer'), 'TERMINEE');
    assert.equal(nouveauStatut('TERMINEE', 'rouvrir'), 'A_FAIRE');
  });

  it('refuse les transitions interdites (422)', () => {
    for (const [statut, action] of [['EN_COURS', 'demarrer'], ['TERMINEE', 'terminer'], ['A_FAIRE', 'rouvrir']]) {
      assert.throws(() => nouveauStatut(statut, action), (e) => e instanceof ErreurMetier && e.statusCode === 422);
    }
  });

  it('bloque la modification d’une tâche terminée, sauf la description', () => {
    const terminee = { statut: 'TERMINEE' };
    assert.throws(() => verifierModification(terminee, { titre: 'X' }), ErreurMetier);
    assert.doesNotThrow(() => verifierModification(terminee, { description: 'note' }));
  });

  it('détecte les retards', () => {
    const maintenant = new Date('2026-06-01T12:00:00Z');
    assert.equal(estEnRetard({ statut: 'A_FAIRE', echeance: '2026-05-01T00:00:00Z' }, maintenant), true);
    assert.equal(estEnRetard({ statut: 'TERMINEE', echeance: '2026-05-01T00:00:00Z' }, maintenant), false);
    assert.equal(estEnRetard({ statut: 'A_FAIRE', echeance: null }, maintenant), false);
  });
});
