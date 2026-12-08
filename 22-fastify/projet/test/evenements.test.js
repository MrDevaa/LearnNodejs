// Tests avec app.inject() : aucun port ouvert, aucune requête réseau.
// Lancer : cd 22-fastify && npm test

import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { construireApp } from '../src/app.js';

const futur = new Date(Date.now() + 86_400_000).toISOString();
const ORGA = { 'x-api-key': 'cle-test' };
let app;

beforeEach(async () => {
  app = await construireApp({
    logger: false,
    cleOrganisateur: 'cle-test',
    evenements: [
      { titre: 'Petit atelier', lieu: 'Lyon', date: futur, places: 1 },
      { titre: 'Grand meetup', lieu: 'Paris', date: futur, places: 100 },
    ],
  });
});
afterEach(() => app.close());

describe('API Événements (Fastify)', () => {
  it('liste et filtre les événements', async () => {
    const tous = await app.inject({ url: '/api/evenements' });
    assert.equal(tous.statusCode, 200);
    assert.equal(tous.json().length, 2);
    const lyon = await app.inject({ url: '/api/evenements?lieu=lyon' });
    assert.deepEqual(lyon.json().map((e) => e.titre), ['Petit atelier']);
  });

  it('protège la création par une clé', async () => {
    const corps = { titre: 'Nouveau', lieu: 'Nantes', date: futur, places: 10 };
    assert.equal((await app.inject({ method: 'POST', url: '/api/evenements', payload: corps })).statusCode, 401);
    const ok = await app.inject({ method: 'POST', url: '/api/evenements', payload: corps, headers: ORGA });
    assert.equal(ok.statusCode, 201);
    assert.equal(ok.json().placesRestantes, 10);
  });

  it('valide le corps avec le schéma', async () => {
    const rep = await app.inject({ method: 'POST', url: '/api/evenements', payload: { titre: 'X', places: 0 }, headers: ORGA });
    assert.equal(rep.statusCode, 400);
    assert.match(rep.json().erreur, /Données invalides/);
  });

  it('refuse une date passée', async () => {
    const passe = { titre: 'Trop tard', lieu: 'Nice', date: '2020-01-01T10:00:00Z', places: 5 };
    const rep = await app.inject({ method: 'POST', url: '/api/evenements', payload: passe, headers: ORGA });
    assert.equal(rep.statusCode, 400);
  });

  it('gère inscription, doublon, complet et désinscription', async () => {
    const inscrire = (email) =>
      app.inject({ method: 'POST', url: '/api/evenements/1/inscriptions', payload: { nom: 'Ana', email } });

    assert.equal((await inscrire('ana@ex.com')).statusCode, 201);
    assert.equal((await inscrire('ANA@ex.com')).json().erreur, 'Déjà inscrit à cet événement');
    assert.equal((await inscrire('bob@ex.com')).json().erreur, 'Événement complet');

    const detail = await app.inject({ url: '/api/evenements/1' });
    assert.equal(detail.json().complet, true);

    const sup = await app.inject({ method: 'DELETE', url: '/api/evenements/1/inscriptions/ana@ex.com' });
    assert.equal(sup.statusCode, 204);
    assert.equal((await inscrire('bob@ex.com')).statusCode, 201);
  });

  it('filtre les champs des participants et exige la clé', async () => {
    await app.inject({ method: 'POST', url: '/api/evenements/2/inscriptions', payload: { nom: 'Ana', email: 'ana@ex.com' } });
    assert.equal((await app.inject({ url: '/api/evenements/2/participants' })).statusCode, 401);
    const rep = await app.inject({ url: '/api/evenements/2/participants', headers: ORGA });
    assert.deepEqual(rep.json(), { evenement: 'Grand meetup', total: 1, participants: [{ nom: 'Ana', email: 'ana@ex.com' }] });
  });

  it('renvoie 404 pour un événement ou une route inconnus', async () => {
    assert.equal((await app.inject({ url: '/api/evenements/99' })).statusCode, 404);
    assert.equal((await app.inject({ url: '/api/rien' })).statusCode, 404);
  });

  it('génère la documentation OpenAPI', async () => {
    await app.ready();
    const doc = app.swagger();
    assert.ok(doc.paths['/api/evenements/{id}/inscriptions']);
  });
});
