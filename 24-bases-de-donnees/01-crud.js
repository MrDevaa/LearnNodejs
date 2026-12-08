// Lancer : cd 24-bases-de-donnees && npm install && node 01-crud.js
// CRUD avec Drizzle : insert, select, update, delete. Les requêtes SQL générées sont affichées.

import { eq } from 'drizzle-orm';
import { connecter } from './src/db.js';
import { utilisateurs } from './src/schema.js';

const { db, fermer } = await connecter({ journaliser: true }); // journaliser : affiche le SQL

console.log('\n=== CREATE ===');
const [ana] = await db.insert(utilisateurs).values({ nom: 'Ana', email: 'ana@blog.fr', role: 'admin' }).returning();
await db.insert(utilisateurs).values([
  { nom: 'Bob', email: 'bob@blog.fr' },
  { nom: 'Chloé', email: 'chloe@blog.fr', role: 'auteur' },
]);
console.log('Créée :', ana);

console.log('\n=== READ ===');
console.log('Tous :', await db.select().from(utilisateurs));

// Choisir les colonnes
const noms = await db.select({ id: utilisateurs.id, nom: utilisateurs.nom }).from(utilisateurs);
console.log('Colonnes choisies :', noms);

// Une seule ligne
const [bob] = await db.select().from(utilisateurs).where(eq(utilisateurs.email, 'bob@blog.fr'));
console.log('Bob :', bob);

console.log('\n=== UPDATE ===');
const [modifie] = await db
  .update(utilisateurs)
  .set({ role: 'auteur' })
  .where(eq(utilisateurs.id, bob.id))
  .returning();
console.log('Modifié :', modifie);

console.log('\n=== DELETE ===');
const supprimes = await db.delete(utilisateurs).where(eq(utilisateurs.nom, 'Chloé')).returning({ id: utilisateurs.id });
console.log('Supprimés :', supprimes);

console.log('\n=== Contrainte UNIQUE ===');
try {
  await db.insert(utilisateurs).values({ nom: 'Ana bis', email: 'ana@blog.fr' });
} catch (err) {
  console.log('❌ Refusé par la base :', err.cause?.message ?? err.message);
}

// ✅ Injection SQL impossible : les valeurs sont toujours envoyées en paramètres (?)
const saisie = "' OR 1=1 --";
console.log('\nRecherche malveillante :', await db.select().from(utilisateurs).where(eq(utilisateurs.nom, saisie)));

fermer();
