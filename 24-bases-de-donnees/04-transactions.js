// Lancer : cd 24-bases-de-donnees && node 04-transactions.js
// Une transaction : plusieurs requêtes qui réussissent TOUTES ou sont TOUTES annulées.
// Exemple : publier un article avec ses tags ; si un tag est invalide, rien n'est enregistré.

import { eq, inArray } from 'drizzle-orm';
import { connecter, remplir } from './src/db.js';
import { articles, tags, articlesTags } from './src/schema.js';

const { db, fermer } = await connecter();
const { bob } = await remplir(db);

async function publierAvecTags({ titre, contenu, auteurId, nomsTags }) {
  return db.transaction(async (tx) => {
    // tx s'utilise exactement comme db, mais dans la transaction
    const [article] = await tx.insert(articles).values({ titre, contenu, auteurId, publie: true }).returning();

    const trouves = await tx.select().from(tags).where(inArray(tags.nom, nomsTags));
    const manquants = nomsTags.filter((n) => !trouves.some((t) => t.nom === n));
    if (manquants.length) {
      // Lever une erreur annule TOUTE la transaction (ROLLBACK), y compris l'article inséré
      throw new Error(`Tags inconnus : ${manquants.join(', ')}`);
    }

    await tx.insert(articlesTags).values(trouves.map((t) => ({ articleId: article.id, tagId: t.id })));
    return article;
  });
}

const compterArticles = async () => (await db.select().from(articles)).length;

console.log('Articles au départ :', await compterArticles());

const ok = await publierAvecTags({ titre: 'Les workers', contenu: '...', auteurId: bob.id, nomsTags: ['node', 'avancé'] });
console.log(`✅ "${ok.titre}" publié. Articles :`, await compterArticles());

try {
  await publierAvecTags({ titre: 'Article raté', contenu: '...', auteurId: bob.id, nomsTags: ['node', 'inexistant'] });
} catch (err) {
  console.log(`❌ ${err.message}`);
}
const rate = await db.select().from(articles).where(eq(articles.titre, 'Article raté'));
console.log('Articles :', await compterArticles(), '| "Article raté" en base ?', rate.length > 0, '(annulé par ROLLBACK)');

// db.batch : envoie plusieurs requêtes d'un coup, elles aussi exécutées en une transaction
const [nbTags, nbArticles] = await db.batch([db.select().from(tags), db.select().from(articles)]);
console.log(`\nbatch : ${nbTags.length} tags, ${nbArticles.length} articles`);

fermer();
