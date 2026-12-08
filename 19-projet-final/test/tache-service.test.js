// Tests du SERVICE avec un FAUX repository en mémoire.
// C'est le bénéfice direct de l'injection de dépendances : pas besoin de base de données.

import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { TacheService } from '../src/modules/taches/tache-service.js';
import { ErreurIntrouvable, ErreurValidation, ErreurMetier } from '../src/core/erreurs.js';

class FauxTacheRepository {
  #taches = new Map();
  #prochainId = 1;

  sauvegarder(tache) {
    if (tache.id === null) tache.attribuerId(this.#prochainId++);
    this.#taches.set(tache.id, tache);
    return tache;
  }
  trouverParId(id) { return this.#taches.get(id) ?? null; }
  supprimerParId(id) { return this.#taches.delete(id); }
  rechercher(uid) {
    const elements = [...this.#taches.values()].filter((t) => t.appartientA(uid));
    return { elements, total: elements.length };
  }
}

describe('TacheService', () => {
  let service;
  beforeEach(() => {
    service = new TacheService({ tacheRepository: new FauxTacheRepository() });
  });

  it('crée une tâche valide', () => {
    const t = service.creer(1, { titre: '  Apprendre Node  ', priorite: 'HAUTE', echeance: '2030-01-01' });
    assert.equal(t.id, 1);
    assert.equal(t.titre, 'Apprendre Node');
    assert.equal(t.priorite, 'HAUTE');
    assert.ok(t.echeance instanceof Date);
  });

  it('rejette des données invalides avec le détail des erreurs', () => {
    assert.throws(
      () => service.creer(1, { priorite: 'ENORME', echeance: 'demain' }),
      // la fonction doit renvoyer exactement true
      (err) => err instanceof ErreurValidation && ['titre', 'priorite', 'echeance'].every((c) => c in err.details),
    );
  });

  it('isole les tâches entre utilisateurs', () => {
    const t = service.creer(1, { titre: 'Secrète' });
    assert.throws(() => service.obtenir(2, t.id), ErreurIntrouvable);
    assert.throws(() => service.supprimer(2, t.id), ErreurIntrouvable);
    assert.equal(service.lister(2).total, 0);
    assert.equal(service.lister(1).total, 1);
  });

  it('exécute les actions de cycle de vie', () => {
    const t = service.creer(1, { titre: 'X' });
    assert.equal(service.executerAction(1, t.id, 'demarrer').statut, 'EN_COURS');
    assert.equal(service.executerAction(1, t.id, 'terminer').statut, 'TERMINEE');
    assert.throws(() => service.executerAction(1, t.id, 'terminer'), ErreurMetier);
    assert.throws(() => service.executerAction(1, t.id, 'supprimerTout'), ErreurValidation);
  });

  it('refuse une modification vide', () => {
    const t = service.creer(1, { titre: 'X' });
    assert.throws(() => service.modifier(1, t.id, {}), /Aucun champ/);
  });

  it('valide les filtres de liste', () => {
    assert.throws(() => service.lister(1, { statut: 'PERDU' }), ErreurValidation);
    assert.throws(() => service.lister(1, { taille: '1000' }), ErreurValidation);
    assert.equal(service.lister(1, { page: '2', taille: '5' }).page, 2);
  });
});
