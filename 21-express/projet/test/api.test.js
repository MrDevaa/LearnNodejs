// Tests d'intégration de l'API Express (node:test + fetch, sans dépendance de test)
// Lancer : cd 21-express && npm test

import { describe, it, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { creerApp } from '../src/app.js';

let serveur;
let base;

async function demarrer(produits) {
  serveur?.close();
  serveur = creerApp({ produits, journaliser: false }).listen(0);
  await once(serveur, 'listening');
  base = `http://localhost:${serveur.address().port}/api/produits`;
}

async function appel(methode, chemin = '', corps) {
  const rep = await fetch(base + chemin, {
    method: methode,
    headers: corps ? { 'Content-Type': 'application/json' } : {},
    body: corps ? JSON.stringify(corps) : undefined,
  });
  const texte = await rep.text();
  return { statut: rep.status, corps: texte ? JSON.parse(texte) : null };
}

const clavier = { nom: 'Clavier', prix: 50, categorie: 'informatique', stock: 3 };

describe('API Produits (Express)', () => {
  before(() => demarrer([]));
  after(() => serveur.close());
  beforeEach(() => demarrer([clavier, { nom: 'Lampe', prix: 20, categorie: 'maison', stock: 0 }]));

  it('liste les produits avec pagination', async () => {
    const { statut, corps } = await appel('GET');
    assert.equal(statut, 200);
    assert.equal(corps.total, 2);
    assert.deepEqual(corps.elements.map((p) => p.nom), ['Clavier', 'Lampe']);
  });

  it('filtre et trie', async () => {
    const { corps } = await appel('GET', '?enStock=true');
    assert.deepEqual(corps.elements.map((p) => p.nom), ['Clavier']);
    const tri = await appel('GET', '?tri=prix&ordre=asc');
    assert.equal(tri.corps.elements[0].nom, 'Lampe');
  });

  it('rejette des filtres invalides', async () => {
    const { statut, corps } = await appel('GET', '?categorie=voitures');
    assert.equal(statut, 400);
    assert.equal(corps.details[0].champ, 'categorie');
  });

  it('crée un produit (201) avec les valeurs par défaut', async () => {
    const { statut, corps } = await appel('POST', '', { nom: '  Tapis  ', prix: 15, categorie: 'sport' });
    assert.equal(statut, 201);
    assert.equal(corps.nom, 'Tapis');
    assert.equal(corps.stock, 0);
    assert.ok(corps.id);
  });

  it('valide le corps (400) et refuse les doublons (409)', async () => {
    const invalide = await appel('POST', '', { nom: 'X', prix: -5 });
    assert.equal(invalide.statut, 400);
    assert.deepEqual(invalide.corps.details.map((d) => d.champ).sort(), ['categorie', 'nom', 'prix']);
    assert.equal((await appel('POST', '', clavier)).statut, 409);
  });

  it('lit, modifie et supprime', async () => {
    assert.equal((await appel('GET', '/1')).corps.nom, 'Clavier');
    const modif = await appel('PATCH', '/1', { prix: 45 });
    assert.equal(modif.corps.prix, 45);
    assert.equal(modif.corps.nom, 'Clavier');
    assert.equal(modif.corps.stock, 3, 'les autres champs ne doivent pas changer');
    assert.equal((await appel('PATCH', '/1', {})).statut, 400);
    assert.equal((await appel('DELETE', '/1')).statut, 204);
    assert.equal((await appel('GET', '/1')).statut, 404);
  });

  it('gère les ids invalides, le JSON invalide et les routes inconnues', async () => {
    assert.equal((await appel('GET', '/abc')).statut, 400);
    const rep = await fetch(base, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{oups' });
    assert.equal(rep.status, 400);
    assert.equal((await fetch(base.replace('/produits', '/inconnu'))).status, 404);
  });

  it('calcule les statistiques', async () => {
    const { corps } = await appel('GET', '/statistiques');
    assert.deepEqual(corps, { total: 2, valeurStock: 150, ruptures: 1, parCategorie: { informatique: 1, maison: 1 } });
  });
});
