// PROJET 24 : un blog en ligne de commande, données dans SQLite via Drizzle.
// La base est un FICHIER (data/blog.db) : les données restent entre deux commandes.
//
//   node projet/blog.js demo                        crée des données d'exemple
//   node projet/blog.js liste [--tag node] [--recherche stream] [--tout]
//   node projet/blog.js lire 1
//   node projet/blog.js inscrire "Dan" dan@blog.fr auteur
//   node projet/blog.js ecrire dan@blog.fr "Mon titre" "Mon contenu" --tags node,web
//   node projet/blog.js publier 4
//   node projet/blog.js commenter chloe@blog.fr 1 "Bravo !"
//   node projet/blog.js stats
//   node projet/blog.js reset                       supprime la base
//
// Tests : cd 24-bases-de-donnees && npm test

import { rmSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs, styleText } from 'node:util';
import { connecter, remplir } from '../src/db.js';
import { BlogRepository, ErreurBlog } from './blog-repository.js';

const FICHIER = join(import.meta.dirname, '..', 'data', 'blog.db');

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: {
    tag: { type: 'string' },
    recherche: { type: 'string' },
    tout: { type: 'boolean', default: false },
    tags: { type: 'string', default: '' },
  },
});
const [commande, ...args] = positionals;

if (commande === 'reset') {
  rmSync(FICHIER, { force: true });
  console.log('🗑  Base supprimée');
  process.exit(0);
}

const { db, fermer } = await connecter({ url: `file:${FICHIER}` });
const blog = new BlogRepository(db);

try {
  switch (commande) {
    case 'demo': {
      if ((await blog.lister({ inclureBrouillons: true })).length) throw new ErreurBlog('Données déjà présentes (utilise "reset")');
      await remplir(db);
      console.log('✅ Données de démonstration créées');
      break;
    }
    case 'liste': {
      const liste = await blog.lister({ tag: values.tag, recherche: values.recherche, inclureBrouillons: values.tout });
      console.table(liste.map((a) => ({ ...a, publie: a.publie ? '✔' : 'brouillon' })));
      break;
    }
    case 'lire': {
      const a = await blog.lire(Number(args[0]));
      console.log(styleText('bold', `\n${a.titre}`), styleText('gray', `par ${a.auteur.nom} · ${a.vues} vues · #${a.tags.join(' #')}`));
      console.log(`\n${a.contenu}\n`);
      for (const c of a.commentaires) console.log(styleText('cyan', `  💬 ${c.auteur.nom} :`), c.texte);
      break;
    }
    case 'inscrire': {
      const [nom, email, role] = args;
      console.log('✅ Inscrit :', await blog.creerUtilisateur({ nom, email, role }));
      break;
    }
    case 'ecrire': {
      const [email, titre, contenu] = args;
      const a = await blog.ecrireArticle({ email, titre, contenu, nomsTags: values.tags.split(',') });
      console.log(`✅ Brouillon n°${a.id} créé. Publie-le avec : node projet/blog.js publier ${a.id}`);
      break;
    }
    case 'publier':
      console.log(`✅ "${(await blog.publier(Number(args[0]))).titre}" est publié`);
      break;
    case 'commenter': {
      const [email, id, texte] = args;
      await blog.commenter({ email, articleId: Number(id), texte });
      console.log('✅ Commentaire ajouté');
      break;
    }
    case 'stats':
      console.log(await blog.statistiques());
      break;
    default:
      console.log('Commandes : demo, liste, lire, inscrire, ecrire, publier, commenter, stats, reset');
  }
} catch (err) {
  if (!(err instanceof ErreurBlog)) throw err;
  console.error(styleText('red', `❌ ${err.message}`));
  process.exitCode = 1;
} finally {
  fermer();
}
