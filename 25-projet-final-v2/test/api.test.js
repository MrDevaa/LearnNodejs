// Tests d'INTÉGRATION : la vraie application (Fastify + Drizzle + JWT) sur une base en mémoire,
// interrogée avec app.inject(). Chaque test repart d'une base vide.

import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { construireApp } from '../src/app.js';

const MAINTENANT = new Date('2026-06-01T12:00:00Z');
let app;

beforeEach(async () => {
  app = await construireApp({
    baseDeDonnees: ':memory:',
    niveauLog: 'silence',
    jwtSecret: 'secret-de-test',
    horloge: () => MAINTENANT, // date fixe : tests reproductibles
  });
});
afterEach(() => app.close());

async function appel(methode, url, { corps, jeton } = {}) {
  const rep = await app.inject({
    method: methode,
    url,
    payload: corps,
    headers: jeton ? { authorization: `Bearer ${jeton}` } : {},
  });
  return { statut: rep.statusCode, corps: rep.body ? rep.json() : null, entetes: rep.headers };
}

async function compte(email = 'ana@ex.com') {
  await appel('POST', '/api/auth/inscription', { corps: { email, nom: 'Ana', motDePasse: 'motdepasse123' } });
  const { corps } = await appel('POST', '/api/auth/connexion', { corps: { email, motDePasse: 'motdepasse123' } });
  return corps.jeton;
}

describe('Authentification', () => {
  it('inscrit, connecte et renvoie le profil sans le mot de passe', async () => {
    const inscription = await appel('POST', '/api/auth/inscription', {
      corps: { email: 'Ana@Ex.com', nom: 'Ana', motDePasse: 'motdepasse123' },
    });
    assert.equal(inscription.statut, 201);
    assert.equal(inscription.corps.email, 'ana@ex.com');
    assert.equal(inscription.corps.motDePasseHash, undefined);

    const jeton = await compte('ana@ex.com');
    const moi = await appel('GET', '/api/auth/moi', { jeton });
    assert.equal(moi.statut, 200);
    assert.equal(moi.corps.nom, 'Ana');
  });

  it('refuse un email en double (409), un mauvais mot de passe (401), un jeton absent ou faux (401)', async () => {
    await compte();
    const doublon = await appel('POST', '/api/auth/inscription', { corps: { email: 'ana@ex.com', nom: 'Ana', motDePasse: 'motdepasse123' } });
    assert.equal(doublon.statut, 409);
    assert.equal((await appel('POST', '/api/auth/connexion', { corps: { email: 'ana@ex.com', motDePasse: 'mauvais-mdp' } })).statut, 401);
    assert.equal((await appel('GET', '/api/taches')).statut, 401);
    assert.equal((await appel('GET', '/api/taches', { jeton: 'faux.jeton.ici' })).statut, 401);
  });

  it('valide les données d’inscription (400 avec détails par champ)', async () => {
    const { statut, corps } = await appel('POST', '/api/auth/inscription', { corps: { email: 'pas-un-email', motDePasse: 'court' } });
    assert.equal(statut, 400);
    assert.deepEqual(corps.details.map((d) => d.champ).sort(), ['email', 'motDePasse', 'nom']);
  });
});

describe('Tâches', () => {
  it('crée une tâche avec les valeurs par défaut et l’en-tête Location', async () => {
    const jeton = await compte();
    const { statut, corps, entetes } = await appel('POST', '/api/taches', { jeton, corps: { titre: '  Écrire le cours  ' } });
    assert.equal(statut, 201);
    assert.equal(corps.titre, 'Écrire le cours');
    assert.equal(corps.statut, 'A_FAIRE');
    assert.equal(corps.priorite, 'MOYENNE');
    assert.equal(entetes.location, `/api/taches/${corps.id}`);
  });

  it('refuse un titre vide, des champs inconnus et un PATCH vide', async () => {
    const jeton = await compte();
    assert.equal((await appel('POST', '/api/taches', { jeton, corps: { titre: '   ' } })).statut, 400);
    assert.equal((await appel('POST', '/api/taches', { jeton, corps: { titre: 'X', pirate: true } })).statut, 400);
    const { corps } = await appel('POST', '/api/taches', { jeton, corps: { titre: 'X' } });
    assert.equal((await appel('PATCH', `/api/taches/${corps.id}`, { jeton, corps: {} })).statut, 400);
  });

  it('filtre, trie par priorité et pagine', async () => {
    const jeton = await compte();
    for (const [titre, priorite] of [['A', 'BASSE'], ['B', 'HAUTE'], ['C', 'MOYENNE']]) {
      await appel('POST', '/api/taches', { jeton, corps: { titre, priorite } });
    }
    const tri = await appel('GET', '/api/taches?tri=priorite&ordre=desc', { jeton });
    assert.deepEqual(tri.corps.elements.map((t) => t.titre), ['B', 'C', 'A']);

    const page = await appel('GET', '/api/taches?taille=2&page=2', { jeton });
    assert.equal(page.corps.total, 3);
    assert.equal(page.corps.pages, 2);
    assert.equal(page.corps.elements.length, 1);

    const recherche = await appel('GET', '/api/taches?priorite=HAUTE', { jeton });
    assert.deepEqual(recherche.corps.elements.map((t) => t.titre), ['B']);
  });

  it('applique le cycle de vie et les règles métier (422)', async () => {
    const jeton = await compte();
    const { corps: t } = await appel('POST', '/api/taches', { jeton, corps: { titre: 'Cycle' } });
    assert.equal((await appel('POST', `/api/taches/${t.id}/demarrer`, { jeton })).corps.statut, 'EN_COURS');
    assert.equal((await appel('POST', `/api/taches/${t.id}/demarrer`, { jeton })).statut, 422);
    assert.equal((await appel('POST', `/api/taches/${t.id}/terminer`, { jeton })).corps.statut, 'TERMINEE');
    assert.equal((await appel('PATCH', `/api/taches/${t.id}`, { jeton, corps: { titre: 'Nouveau' } })).statut, 422);
    assert.equal((await appel('PATCH', `/api/taches/${t.id}`, { jeton, corps: { description: 'ok' } })).statut, 200);
    assert.equal((await appel('POST', `/api/taches/${t.id}/rouvrir`, { jeton })).corps.statut, 'A_FAIRE');
    assert.equal((await appel('POST', `/api/taches/${t.id}/voler`, { jeton })).statut, 400);
  });

  it('isole les données de chaque utilisateur (404 chez les autres)', async () => {
    const ana = await compte('ana@ex.com');
    const bob = await compte('bob@ex.com');
    const { corps: t } = await appel('POST', '/api/taches', { jeton: ana, corps: { titre: 'Secret' } });
    assert.equal((await appel('GET', `/api/taches/${t.id}`, { jeton: bob })).statut, 404);
    assert.equal((await appel('DELETE', `/api/taches/${t.id}`, { jeton: bob })).statut, 404);
    assert.equal((await appel('GET', '/api/taches', { jeton: bob })).corps.total, 0);
    assert.equal((await appel('DELETE', `/api/taches/${t.id}`, { jeton: ana })).statut, 204);
  });

  it('calcule les statistiques et les retards', async () => {
    const jeton = await compte();
    await appel('POST', '/api/taches', { jeton, corps: { titre: 'En retard', echeance: '2026-05-01T00:00:00Z' } });
    await appel('POST', '/api/taches', { jeton, corps: { titre: 'Future', echeance: '2026-07-01T00:00:00Z' } });
    const { corps: t } = await appel('POST', '/api/taches', { jeton, corps: { titre: 'Finie' } });
    await appel('POST', `/api/taches/${t.id}/terminer`, { jeton });

    const stats = await appel('GET', '/api/taches/statistiques', { jeton });
    assert.deepEqual(stats.corps, { total: 3, parStatut: { A_FAIRE: 2, EN_COURS: 0, TERMINEE: 1 }, enRetard: 1, tauxCompletion: 33 });

    const liste = await appel('GET', '/api/taches?tri=titre&ordre=asc', { jeton });
    assert.deepEqual(liste.corps.elements.map((x) => [x.titre, x.enRetard]), [['En retard', true], ['Finie', false], ['Future', false]]);
  });
});

describe('Divers', () => {
  it('route inconnue (404), corps trop gros (413), documentation OpenAPI', async () => {
    assert.equal((await appel('GET', '/api/rien')).statut, 404);
    const jeton = await compte();
    const gros = await appel('POST', '/api/taches', { jeton, corps: { titre: 'x', description: 'a'.repeat(200_000) } });
    assert.equal(gros.statut, 413);
    await app.ready();
    assert.ok(app.swagger().paths['/api/taches/{id}/{action}']);
  });
});
