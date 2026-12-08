// Lancer : node --test 11-tests/03-async-http.test.js

import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { once } from 'node:events';

// --- Le serveur à tester ---
function creerServeur() {
  return http.createServer((req, res) => {
    if (req.url === '/sante') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ statut: 'ok' }));
    }
    res.writeHead(404).end();
  });
}

describe('API HTTP', () => {
  let serveur;
  let base;

  before(async () => {
    serveur = creerServeur();
    serveur.listen(0); // port 0 = l'OS choisit un port libre (pas de conflit)
    await once(serveur, 'listening');
    base = `http://localhost:${serveur.address().port}`;
  });

  after(() => serveur.close());

  it('GET /sante renvoie 200 et { statut: "ok" }', async () => {
    const rep = await fetch(`${base}/sante`);
    assert.equal(rep.status, 200);
    assert.match(rep.headers.get('content-type'), /json/);
    assert.deepEqual(await rep.json(), { statut: 'ok' });
  });

  it('une route inconnue renvoie 404', async () => {
    const rep = await fetch(`${base}/inconnu`);
    assert.equal(rep.status, 404);
  });
});

describe('code asynchrone', () => {
  const attendre = (ms, v) => new Promise((r) => setTimeout(() => r(v), ms));

  it('attend une Promise', async () => {
    assert.equal(await attendre(10, 42), 42);
  });

  it('vérifie qu\'une Promise est rejetée', async () => {
    await assert.rejects(Promise.reject(new TypeError('non')), TypeError);
  });

  it('échoue si trop long (timeout)', { timeout: 1000 }, async () => {
    await attendre(10);
  });

  // Les sous-tests : t.test()
  it('peut contenir des sous-tests', async (t) => {
    await t.test('sous-test 1', () => assert.ok(true));
    await t.test('sous-test 2', () => assert.ok(true));
  });
});
