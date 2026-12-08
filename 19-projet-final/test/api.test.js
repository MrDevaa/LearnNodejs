// Tests d'INTÉGRATION : toute l'application (routeur, services, SQLite en mémoire)
// testée de l'extérieur via de vraies requêtes HTTP.

import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { once } from 'node:events';
import { ouvrirBase } from '../src/database/database.js';
import { creerApplication } from '../src/app.js';

const config = { jwtSecret: 'secret-de-test-assez-long', jwtDureeSecondes: 60, logNiveau: 'silence' };

describe('API Tâches (intégration)', () => {
  let serveur;
  let db;
  let base;

  /** Petit client HTTP de test */
  async function appel(methode, chemin, { corps, jeton } = {}) {
    const rep = await fetch(`${base}${chemin}`, {
      method: methode,
      headers: {
        ...(corps && { 'Content-Type': 'application/json' }),
        ...(jeton && { Authorization: `Bearer ${jeton}` }),
      },
      body: corps ? JSON.stringify(corps) : undefined,
    });
    const texte = await rep.text();
    return { statut: rep.status, corps: texte ? JSON.parse(texte) : null };
  }

  async function creerCompteEtJeton(email) {
    await appel('POST', '/api/auth/inscription', { corps: { email, nom: 'Testeur', motDePasse: 'MotDePasse123' } });
    const { corps } = await appel('POST', '/api/auth/connexion', { corps: { email, motDePasse: 'MotDePasse123' } });
    return corps.jeton;
  }

  before(async () => {
    db = ouvrirBase(':memory:');
    const { gestionnaire } = creerApplication({ db, config });
    serveur = http.createServer(gestionnaire).listen(0);
    await once(serveur, 'listening');
    base = `http://localhost:${serveur.address().port}`;
  });

  after(() => {
    serveur.close();
    db.close();
  });

  describe('santé et routage', () => {
    it('GET /api/sante répond 200', async () => {
      const { statut, corps } = await appel('GET', '/api/sante');
      assert.equal(statut, 200);
      assert.equal(corps.statut, 'ok');
    });

    it('renvoie 404 sur une route inconnue et 405 sur une mauvaise méthode', async () => {
      assert.equal((await appel('GET', '/api/inconnu')).statut, 404);
      assert.equal((await appel('PUT', '/api/sante')).statut, 405);
    });
  });

  describe('authentification', () => {
    it('inscrit un utilisateur sans renvoyer le mot de passe', async () => {
      const { statut, corps } = await appel('POST', '/api/auth/inscription', {
        corps: { email: 'Ana@Ex.com', nom: 'Ana', motDePasse: 'Secret123' },
      });
      assert.equal(statut, 201);
      assert.equal(corps.email, 'ana@ex.com');
      assert.equal(corps.motDePasseHash, undefined);
    });

    it('refuse un email déjà utilisé (409) et un mot de passe faible (400)', async () => {
      const doublon = await appel('POST', '/api/auth/inscription', { corps: { email: 'ana@ex.com', nom: 'Ana', motDePasse: 'Secret123' } });
      assert.equal(doublon.statut, 409);
      const faible = await appel('POST', '/api/auth/inscription', { corps: { email: 'b@ex.com', nom: 'Bob', motDePasse: 'abc' } });
      assert.equal(faible.statut, 400);
      assert.ok(faible.corps.details.motDePasse);
    });

    it('connecte avec les bons identifiants et refuse les mauvais', async () => {
      const bon = await appel('POST', '/api/auth/connexion', { corps: { email: 'ana@ex.com', motDePasse: 'Secret123' } });
      assert.equal(bon.statut, 200);
      assert.match(bon.corps.jeton, /^[\w-]+\.[\w-]+\.[\w-]+$/);
      const mauvais = await appel('POST', '/api/auth/connexion', { corps: { email: 'ana@ex.com', motDePasse: 'Faux12345' } });
      assert.equal(mauvais.statut, 401);
    });

    it('protège les routes : 401 sans jeton ou avec un jeton falsifié', async () => {
      assert.equal((await appel('GET', '/api/taches')).statut, 401);
      assert.equal((await appel('GET', '/api/taches', { jeton: 'a.b.c' })).statut, 401);
    });

    it('GET /api/auth/moi renvoie le profil', async () => {
      const jeton = await creerCompteEtJeton('moi@ex.com');
      const { statut, corps } = await appel('GET', '/api/auth/moi', { jeton });
      assert.equal(statut, 200);
      assert.equal(corps.email, 'moi@ex.com');
    });
  });

  describe('CRUD des tâches', () => {
    let jeton;
    before(async () => {
      jeton = await creerCompteEtJeton('crud@ex.com');
    });

    it('parcours complet : créer, lire, modifier, changer de statut, supprimer', async () => {
      const creation = await appel('POST', '/api/taches', {
        jeton, corps: { titre: 'Finir le cours Node.js', priorite: 'HAUTE', echeance: '2030-06-30' },
      });
      assert.equal(creation.statut, 201);
      const { id } = creation.corps;

      const lecture = await appel('GET', `/api/taches/${id}`, { jeton });
      assert.equal(lecture.corps.titre, 'Finir le cours Node.js');

      const modif = await appel('PATCH', `/api/taches/${id}`, { jeton, corps: { description: 'Module 19' } });
      assert.equal(modif.corps.description, 'Module 19');
      assert.equal(modif.corps.priorite, 'HAUTE');

      assert.equal((await appel('POST', `/api/taches/${id}/demarrer`, { jeton })).corps.statut, 'EN_COURS');
      assert.equal((await appel('POST', `/api/taches/${id}/terminer`, { jeton })).corps.statut, 'TERMINEE');
      assert.equal((await appel('POST', `/api/taches/${id}/terminer`, { jeton })).statut, 422);

      assert.equal((await appel('DELETE', `/api/taches/${id}`, { jeton })).statut, 204);
      assert.equal((await appel('GET', `/api/taches/${id}`, { jeton })).statut, 404);
    });

    it('valide les données (400) et le JSON (400)', async () => {
      const invalide = await appel('POST', '/api/taches', { jeton, corps: { titre: '', priorite: 'X' } });
      assert.equal(invalide.statut, 400);
      assert.deepEqual(Object.keys(invalide.corps.details).sort(), ['priorite', 'titre']);

      const rep = await fetch(`${base}/api/taches`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${jeton}`, 'Content-Type': 'application/json' },
        body: '{pas du json',
      });
      assert.equal(rep.status, 400);
    });

    it('filtre, trie et pagine la liste', async () => {
      for (const [titre, priorite] of [['A', 'BASSE'], ['B', 'HAUTE'], ['C', 'MOYENNE'], ['D', 'HAUTE']]) {
        await appel('POST', '/api/taches', { jeton, corps: { titre, priorite } });
      }
      const hautes = await appel('GET', '/api/taches?priorite=HAUTE', { jeton });
      assert.equal(hautes.corps.total, 2);

      const triees = await appel('GET', '/api/taches?tri=priorite&ordre=desc&taille=2&page=1', { jeton });
      assert.equal(triees.corps.elements.length, 2);
      assert.ok(triees.corps.elements.every((t) => t.priorite === 'HAUTE'));
      assert.equal(triees.corps.pages, 2);

      const stats = await appel('GET', '/api/taches/statistiques', { jeton });
      assert.equal(stats.corps.total, 4);
    });

    it('isole les données entre utilisateurs', async () => {
      const { corps: tache } = await appel('POST', '/api/taches', { jeton, corps: { titre: 'Privée' } });
      const autreJeton = await creerCompteEtJeton('autre@ex.com');
      assert.equal((await appel('GET', `/api/taches/${tache.id}`, { jeton: autreJeton })).statut, 404);
      assert.equal((await appel('GET', '/api/taches', { jeton: autreJeton })).corps.total, 0);
    });
  });
});
