// Lancer : node 04-fs/03-glob-stat.js

import fs from 'node:fs/promises';
import { join, relative } from 'node:path';

const racineProjet = join(import.meta.dirname, '..');

// fs.glob : chercher des fichiers par motif (Node 22+), renvoie un itérateur asynchrone
console.log('--- Tous les README du cours ---');
for await (const fichier of fs.glob('*/README.md', { cwd: racineProjet })) {
  console.log(fichier);
}

// Array.fromAsync : transformer un itérateur asynchrone en tableau
const fichiersJs = await Array.fromAsync(
  fs.glob('**/*.js', { cwd: racineProjet, exclude: (f) => f.includes('node_modules') }),
);
console.log(`\n${fichiersJs.length} fichiers .js dans le cours`);

// fs.stat : informations sur un fichier
const cheminPkg = join(racineProjet, 'package.json');
const infos = await fs.stat(cheminPkg);
console.log('\n--- stat(package.json) ---');
console.log('Taille         :', infos.size, 'octets');
console.log('Est un fichier :', infos.isFile());
console.log('Modifié le     :', infos.mtime.toLocaleString('fr-FR'));

// Vérifier l'existence d'un fichier
async function existe(chemin) {
  try {
    await fs.access(chemin);
    return true;
  } catch {
    return false;
  }
}
console.log('\npackage.json existe ?', await existe(cheminPkg));
console.log('inconnu.txt existe ? ', await existe(join(racineProjet, 'inconnu.txt')));

// Taille totale des fichiers .js
let total = 0;
for (const f of fichiersJs) total += (await fs.stat(join(racineProjet, f))).size;
console.log(`Taille totale des .js : ${(total / 1024).toFixed(1)} Ko`);
console.log('Exemple de chemin relatif :', relative(racineProjet, cheminPkg));
