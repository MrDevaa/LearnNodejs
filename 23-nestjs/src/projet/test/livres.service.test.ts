// Test UNITAIRE du service avec le module de test de Nest.
// On remplace AuteursService par un faux (overrideProvider) : seul LivresService est testé.

import 'reflect-metadata';
import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AuteursService } from '../auteurs/auteurs.service.js';
import { DUREE_EMPRUNT_JOURS, LivresService } from '../livres/livres.service.js';

const fauxAuteurs = {
  obtenir: (id: number) => {
    if (id !== 1) throw new NotFoundException();
    return { id: 1, nom: 'Auteur Test' };
  },
};

describe('LivresService', () => {
  let service: LivresService;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [LivresService, { provide: AuteursService, useValue: fauxAuteurs }],
    }).compile();
    service = module.get(LivresService);
  });

  it('crée un livre avec le nom de son auteur', () => {
    const livre = service.creer({ titre: 'Test', auteurId: 1, isbn: '9780000000001' });
    assert.equal(livre.auteur, 'Auteur Test');
    assert.equal(livre.emprunt, null);
  });

  it('refuse un auteur inconnu et un ISBN en double', () => {
    assert.throws(() => service.creer({ titre: 'X', auteurId: 2, isbn: '9780000000001' }), NotFoundException);
    service.creer({ titre: 'A', auteurId: 1, isbn: '9780000000001' });
    assert.throws(() => service.creer({ titre: 'B', auteurId: 1, isbn: '9780000000001' }), ConflictException);
  });

  it('gère emprunt, double emprunt, retour et retards', () => {
    const { id } = service.creer({ titre: 'A', auteurId: 1, isbn: '9780000000001' });
    const debut = new Date('2026-01-01T10:00:00Z');
    const emprunte = service.emprunter(id, 'Ana', debut);
    assert.equal(emprunte.emprunt?.emprunteur, 'Ana');
    assert.throws(() => service.emprunter(id, 'Bob'), ConflictException);

    const apresDelai = new Date(debut.getTime() + (DUREE_EMPRUNT_JOURS + 1) * 86_400_000);
    assert.equal(service.enRetard(apresDelai).length, 1);
    assert.equal(service.enRetard(debut).length, 0);

    service.rendre(id);
    assert.equal(service.lister({ disponible: true }).length, 1);
    assert.throws(() => service.rendre(id), ConflictException);
  });
});
