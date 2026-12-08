// Chaque test reçoit une base NEUVE en mémoire (migrations appliquées) : tests isolés et rapides.

import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { connecter, remplir } from '../../src/db.js';
import { BlogRepository, ErreurBlog } from '../blog-repository.js';

let connexion;
let blog;

beforeEach(async () => {
  connexion = await connecter(); // ':memory:'
  await remplir(connexion.db);
  blog = new BlogRepository(connexion.db);
});
afterEach(() => connexion.fermer());

describe('BlogRepository', () => {
  it('liste les articles publiés, triés par vues', async () => {
    const liste = await blog.lister();
    assert.deepEqual(liste.map((a) => a.titre), ['Débuter avec Node.js', 'Les streams expliqués']);
    assert.equal(liste[0].commentaires, 2);
    assert.equal((await blog.lister({ inclureBrouillons: true })).length, 3);
  });

  it('filtre par tag et par recherche', async () => {
    assert.deepEqual((await blog.lister({ tag: 'AVANCÉ' })).map((a) => a.titre), ['Les streams expliqués']);
    assert.equal((await blog.lister({ recherche: 'node' })).length, 1);
  });

  it('écrit un article avec des tags (nouveaux ou existants) en transaction', async () => {
    const a = await blog.ecrireArticle({ email: 'bob@blog.fr', titre: 'Fastify', contenu: '...', nomsTags: ['node', ' Web ', 'web'] });
    await blog.publier(a.id);
    const lu = await blog.lire(a.id);
    assert.deepEqual(lu.tags.toSorted(), ['node', 'web']);
  });

  it('refuse un lecteur comme auteur et un email inconnu', async () => {
    await assert.rejects(blog.ecrireArticle({ email: 'chloe@blog.fr', titre: 'X', contenu: 'Y' }), /rôle lecteur/);
    await assert.rejects(blog.ecrireArticle({ email: 'inconnu@blog.fr', titre: 'X', contenu: 'Y' }), ErreurBlog);
  });

  it('incrémente les vues à chaque lecture et refuse les brouillons', async () => {
    await blog.lire(2);
    const lu = await blog.lire(2);
    assert.equal(lu.vues, 47);
    assert.equal(lu.auteur.nom, 'Bob');
    await assert.rejects(blog.lire(3), /non publié/);
  });

  it('gère les commentaires', async () => {
    await blog.commenter({ email: 'ana@blog.fr', articleId: 2, texte: 'Merci' });
    assert.equal((await blog.lire(2)).commentaires.at(-1).texte, 'Merci');
    await assert.rejects(blog.commenter({ email: 'ana@blog.fr', articleId: 3, texte: 'X' }), /publié/);
  });

  it('refuse un email déjà utilisé', async () => {
    await assert.rejects(blog.creerUtilisateur({ nom: 'X', email: 'ana@blog.fr' }), /déjà utilisé/);
  });

  it('calcule les statistiques', async () => {
    const stats = await blog.statistiques();
    assert.equal(stats.articles, 3);
    assert.equal(stats.publies, 2);
    assert.equal(stats.vues, 165);
    assert.deepEqual(stats.tagsPopulaires[0], { tag: 'node', articles: 3 });
  });
});
