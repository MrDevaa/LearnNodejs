// Test de bout en bout (e2e) : la vraie application Nest, de vraies requêtes HTTP.

import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import type { INestApplication } from '@nestjs/common';
import type { AddressInfo } from 'node:net';
import { creerApplication } from '../app.js';

let app: INestApplication;
let base: string;
const BIBLIO = { 'x-api-key': 'cle-biblio' };
const LECTEUR = { 'x-api-key': 'cle-lecteur' };

async function appel(methode: string, chemin: string, corps?: unknown, entetes: Record<string, string> = {}) {
  const rep = await fetch(base + chemin, {
    method: methode,
    headers: { 'Content-Type': 'application/json', ...entetes },
    body: corps === undefined ? undefined : JSON.stringify(corps),
  });
  const texte = await rep.text();
  return { statut: rep.status, corps: texte ? JSON.parse(texte) : null };
}

describe('API Bibliothèque (NestJS)', () => {
  before(async () => {
    app = await creerApplication({ logs: false });
    await app.listen(0);
    base = `http://localhost:${(app.getHttpServer().address() as AddressInfo).port}`;
  });
  after(() => app.close());

  it('liste les auteurs créés au démarrage', async () => {
    const { statut, corps } = await appel('GET', '/api/auteurs');
    assert.equal(statut, 200);
    assert.deepEqual(corps.map((a: { nom: string }) => a.nom), ['Victor Hugo', 'Albert Camus']);
  });

  it('protège la création par rôle (401, 403, 201)', async () => {
    const livre = { titre: 'Les Misérables', auteurId: 1, isbn: '9782253096344' };
    assert.equal((await appel('POST', '/api/livres', livre)).statut, 401);
    assert.equal((await appel('POST', '/api/livres', livre, LECTEUR)).statut, 403);
    const { statut, corps } = await appel('POST', '/api/livres', livre, BIBLIO);
    assert.equal(statut, 201);
    assert.equal(corps.auteur, 'Victor Hugo');
  });

  it('valide les DTO (400)', async () => {
    const { statut, corps } = await appel('POST', '/api/livres', { titre: '', auteurId: 'un', isbn: '123', extra: 1 }, BIBLIO);
    assert.equal(statut, 400);
    assert.ok(corps.message.length >= 4);
    assert.equal((await appel('GET', '/api/livres/abc')).statut, 400);
  });

  it('emprunte puis rend un livre', async () => {
    const emprunt = await appel('POST', '/api/livres/1/emprunt', { emprunteur: 'Ana' }, LECTEUR);
    assert.equal(emprunt.statut, 201);
    assert.equal((await appel('POST', '/api/livres/1/emprunt', { emprunteur: 'Bob' }, LECTEUR)).statut, 409);
    assert.equal((await appel('GET', '/api/livres?disponible=false')).corps.length, 1);
    assert.equal((await appel('POST', '/api/livres/1/retour', undefined, BIBLIO)).statut, 200);
  });

  it('renvoie 404 pour un auteur inconnu', async () => {
    const { statut } = await appel('POST', '/api/livres', { titre: 'X', auteurId: 99, isbn: '9780000000002' }, BIBLIO);
    assert.equal(statut, 404);
  });
});
