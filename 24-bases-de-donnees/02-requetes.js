// Lancer : cd 24-bases-de-donnees && node 02-requetes.js
// Filtres, tri, pagination, agrégats, jointures, et SQL brut quand c'est nécessaire.

import { and, or, eq, gt, like, inArray, desc, asc, count, sum, avg, sql, isNotNull } from 'drizzle-orm';
import { connecter, remplir } from './src/db.js';
import { utilisateurs, articles, commentaires } from './src/schema.js';

const { db, fermer } = await connecter();
await remplir(db);

const titre = (t) => console.log(`\n--- ${t} ---`);

titre('Filtres combinés : publiés ET (plus de 50 vues OU titre contenant "stream")');
console.log(
  await db
    .select({ titre: articles.titre, vues: articles.vues })
    .from(articles)
    .where(and(eq(articles.publie, true), or(gt(articles.vues, 50), like(articles.titre, '%stream%')))),
);

titre('inArray + tri décroissant');
console.log(
  await db.select({ nom: utilisateurs.nom }).from(utilisateurs).where(inArray(utilisateurs.role, ['admin', 'auteur'])).orderBy(desc(utilisateurs.nom)),
);

titre('Pagination : page 2, 1 élément par page');
const page = 2;
const taille = 1;
console.log(
  await db.select({ titre: articles.titre }).from(articles).orderBy(asc(articles.id)).limit(taille).offset((page - 1) * taille),
);

titre('Agrégats : nombre d’articles et vues par auteur (JOIN + GROUP BY)');
console.log(
  await db
    .select({
      auteur: utilisateurs.nom,
      articles: count(articles.id),
      vuesTotales: sum(articles.vues).mapWith(Number), // mapWith : convertit le résultat
      vuesMoyennes: avg(articles.vues).mapWith(Number),
    })
    .from(utilisateurs)
    .leftJoin(articles, eq(articles.auteurId, utilisateurs.id)) // LEFT : garde les auteurs sans article
    .groupBy(utilisateurs.id)
    .orderBy(desc(count(articles.id))),
);

titre('Jointure : commentaires avec titre de l’article et nom de l’auteur');
console.log(
  await db
    .select({ article: articles.titre, par: utilisateurs.nom, texte: commentaires.texte })
    .from(commentaires)
    .innerJoin(articles, eq(commentaires.articleId, articles.id))
    .innerJoin(utilisateurs, eq(commentaires.auteurId, utilisateurs.id)),
);

titre('Requête dynamique : on ajoute les conditions selon les filtres reçus');
async function rechercher({ texte, publie, minVues } = {}) {
  const conditions = [
    texte ? like(articles.titre, `%${texte}%`) : undefined,
    publie !== undefined ? eq(articles.publie, publie) : undefined,
    minVues ? gt(articles.vues, minVues) : undefined,
  ];
  return db.select({ titre: articles.titre }).from(articles).where(and(...conditions)); // and() ignore les undefined
}
console.log('publie=false :', await rechercher({ publie: false }));
console.log('texte="Node" :', await rechercher({ texte: 'Node' }));

titre('SQL brut avec le gabarit sql`` (paramètres toujours échappés)');
const minimum = 40;
const resultat = await db.all(sql`SELECT titre, vues FROM ${articles} WHERE ${articles.vues} > ${minimum} AND ${isNotNull(articles.titre)}`);
console.log(resultat);

titre('Voir le SQL sans l’exécuter : .toSQL()');
console.log(db.select().from(articles).where(eq(articles.id, 1)).toSQL());

fermer();
