// Lancer : cd 24-bases-de-donnees && node 03-relations.js
// L'API "query" de Drizzle : récupérer des objets IMBRIQUÉS grâce aux relations du schéma,
// sans écrire les jointures à la main.

import { desc, eq } from 'drizzle-orm';
import { connecter, remplir } from './src/db.js';
import { articles } from './src/schema.js';

const { db, fermer } = await connecter();
await remplir(db);

const afficher = (titre, valeur) => console.log(`\n--- ${titre} ---\n${JSON.stringify(valeur, null, 2)}`);

// one-to-many : un utilisateur et ses articles
afficher(
  'Bob et ses articles',
  await db.query.utilisateurs.findFirst({
    where: (u, { eq }) => eq(u.nom, 'Bob'),
    columns: { id: true, nom: true },
    with: { articles: { columns: { titre: true, publie: true } } },
  }),
);

// Plusieurs niveaux : article -> auteur, commentaires -> auteur du commentaire, tags
const article = await db.query.articles.findFirst({
  where: eq(articles.id, 1),
  columns: { id: true, titre: true },
  with: {
    auteur: { columns: { nom: true } },
    commentaires: {
      columns: { texte: true },
      with: { auteur: { columns: { nom: true } } },
      orderBy: (c, { asc }) => asc(c.id),
    },
    articlesTags: { with: { tag: true } },
  },
});
// On "aplatit" la table de liaison pour obtenir une simple liste de tags
afficher('Article complet', { ...article, articlesTags: undefined, tags: article.articlesTags.map((at) => at.tag.nom) });

// findMany avec filtre, tri et limite
afficher(
  'Articles publiés, les plus vus d’abord, avec le nombre de commentaires',
  (
    await db.query.articles.findMany({
      where: eq(articles.publie, true),
      orderBy: desc(articles.vues),
      columns: { titre: true, vues: true },
      with: { commentaires: { columns: { id: true } } },
    })
  ).map((a) => ({ titre: a.titre, vues: a.vues, commentaires: a.commentaires.length })),
);

// Suppression en cascade : supprimer un article supprime ses commentaires et ses tags associés
await db.delete(articles).where(eq(articles.id, 1));
const restants = await db.query.commentaires.findMany({ columns: { texte: true } });
afficher('Commentaires après suppression de l’article 1 (ON DELETE CASCADE)', restants);

fermer();
