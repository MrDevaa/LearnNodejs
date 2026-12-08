// Tests UNITAIRES de l'entité Tache : aucune base, aucun HTTP.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Tache, StatutTache, Priorite } from '../src/modules/taches/tache.js';
import { ErreurMetier, ErreurValidation } from '../src/core/erreurs.js';

const nouvelleTache = (champs = {}) => new Tache({ utilisateurId: 1, titre: 'Écrire les tests', ...champs });

describe('Tache (entité)', () => {
  it('a des valeurs par défaut', () => {
    const t = nouvelleTache();
    assert.equal(t.statut, StatutTache.A_FAIRE);
    assert.equal(t.priorite, Priorite.MOYENNE);
    assert.equal(t.echeance, null);
    assert.equal(t.id, null);
  });

  it('valide le titre et la priorité', () => {
    assert.throws(() => nouvelleTache({ titre: '   ' }), ErreurValidation);
    assert.throws(() => nouvelleTache({ titre: 'x'.repeat(201) }), ErreurValidation);
    assert.throws(() => nouvelleTache({ priorite: 'URGENTISSIME' }), ErreurValidation);
  });

  it('suit le cycle de vie A_FAIRE -> EN_COURS -> TERMINEE -> A_FAIRE', () => {
    const t = nouvelleTache();
    t.demarrer();
    assert.equal(t.statut, StatutTache.EN_COURS);
    t.terminer();
    assert.ok(t.estTerminee);
    t.rouvrir();
    assert.equal(t.statut, StatutTache.A_FAIRE);
  });

  it('refuse les transitions interdites', () => {
    const t = nouvelleTache();
    assert.throws(() => t.rouvrir(), ErreurMetier);
    t.terminer();
    assert.throws(() => t.terminer(), ErreurMetier);
    assert.throws(() => t.demarrer(), ErreurMetier);
  });

  it('interdit de modifier une tâche terminée', () => {
    const t = nouvelleTache();
    t.terminer();
    assert.throws(() => t.modifier({ titre: 'Nouveau' }), /rouvre/);
  });

  it('modifie uniquement les champs fournis', () => {
    const t = nouvelleTache({ description: 'garder' });
    t.modifier({ titre: 'Nouveau titre' });
    assert.equal(t.titre, 'Nouveau titre');
    assert.equal(t.description, 'garder');
  });

  it('détecte une tâche en retard', () => {
    const hier = new Date(Date.now() - 86_400_000);
    const t = nouvelleTache({ echeance: hier });
    assert.ok(t.estEnRetard);
    t.terminer();
    assert.equal(t.estEnRetard, false);
  });

  it('vérifie le propriétaire', () => {
    assert.ok(nouvelleTache().appartientA(1));
    assert.equal(nouvelleTache().appartientA(2), false);
  });

  it('se sérialise en JSON sans exposer utilisateurId', () => {
    const json = JSON.parse(JSON.stringify(nouvelleTache()));
    assert.equal(json.titre, 'Écrire les tests');
    assert.equal(json.utilisateurId, undefined);
    assert.equal(typeof json.creeLe, 'string');
  });
});
