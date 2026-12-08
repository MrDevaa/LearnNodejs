// Connexion à la base + application des migrations.
// url ':memory:' = base temporaire en mémoire (exemples, tests) ; 'file:data/blog.db' = fichier.

import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';
import { migrate } from 'drizzle-orm/libsql/migrator';
import * as schema from './schema.js';

const DOSSIER_MIGRATIONS = join(import.meta.dirname, '..', 'drizzle');

export async function connecter({ url = ':memory:', journaliser = false } = {}) {
  if (url.startsWith('file:')) mkdirSync(join(url.slice(5), '..'), { recursive: true });

  const client = createClient({ url });
  // logger: true affiche chaque requête SQL générée par Drizzle (très instructif !)
  const db = drizzle(client, { schema, logger: journaliser });

  await db.run('PRAGMA foreign_keys = ON'); // SQLite n'active pas les clés étrangères par défaut
  await migrate(db, { migrationsFolder: DOSSIER_MIGRATIONS }); // applique les migrations manquantes

  return { db, fermer: () => client.close() };
}

/** Données de démonstration */
export async function remplir(db) {
  const { utilisateurs, articles, commentaires, tags, articlesTags } = schema;

  const [ana, bob, chloe] = await db
    .insert(utilisateurs)
    .values([
      { nom: 'Ana', email: 'ana@blog.fr', role: 'admin' },
      { nom: 'Bob', email: 'bob@blog.fr', role: 'auteur' },
      { nom: 'Chloé', email: 'chloe@blog.fr' },
    ])
    .returning(); // renvoie les lignes insérées (avec leur id)

  const [a1, a2, a3] = await db
    .insert(articles)
    .values([
      { titre: 'Débuter avec Node.js', contenu: 'Node.js exécute du JavaScript côté serveur...', publie: true, vues: 120, auteurId: ana.id },
      { titre: 'Les streams expliqués', contenu: 'Un stream traite les données morceau par morceau...', publie: true, vues: 45, auteurId: bob.id },
      { titre: 'Brouillon : Drizzle ORM', contenu: 'À terminer...', auteurId: bob.id },
    ])
    .returning();

  await db.insert(commentaires).values([
    { texte: 'Super clair, merci !', articleId: a1.id, auteurId: chloe.id },
    { texte: 'Et pour les modules ESM ?', articleId: a1.id, auteurId: bob.id },
    { texte: 'pipeline() m’a sauvé la vie', articleId: a2.id, auteurId: chloe.id },
  ]);

  const [tNode, tDebutant, tAvance] = await db
    .insert(tags)
    .values([{ nom: 'node' }, { nom: 'débutant' }, { nom: 'avancé' }])
    .returning();

  await db.insert(articlesTags).values([
    { articleId: a1.id, tagId: tNode.id },
    { articleId: a1.id, tagId: tDebutant.id },
    { articleId: a2.id, tagId: tNode.id },
    { articleId: a2.id, tagId: tAvance.id },
    { articleId: a3.id, tagId: tNode.id },
  ]);

  return { ana, bob, chloe, a1, a2, a3 };
}
