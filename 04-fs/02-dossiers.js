// Lancer : node 04-fs/02-dossiers.js

import fs from 'node:fs/promises';
import { join } from 'node:path';

const racine = join(import.meta.dirname, 'tmp', 'arborescence');

// Créer une arborescence complète d'un coup
await fs.mkdir(join(racine, 'src', 'models'), { recursive: true });
await fs.mkdir(join(racine, 'src', 'services'), { recursive: true });
await fs.writeFile(join(racine, 'README.md'), '# Projet');
await fs.writeFile(join(racine, 'src', 'index.js'), '');
await fs.writeFile(join(racine, 'src', 'models', 'user.js'), '');
await fs.writeFile(join(racine, 'src', 'services', 'userService.js'), '');

// Lister un dossier (un seul niveau) avec le type de chaque entrée
console.log('--- Contenu de la racine ---');
for (const entree of await fs.readdir(racine, { withFileTypes: true })) {
  console.log(entree.isDirectory() ? '📁' : '📄', entree.name);
}

// Lister récursivement
console.log('\n--- Récursif ---');
const tout = await fs.readdir(racine, { recursive: true });
console.log(tout);

// Parcours récursif "à la main" pour afficher un arbre
async function afficherArbre(dossier, prefixe = '') {
  const entrees = await fs.readdir(dossier, { withFileTypes: true });
  for (const [i, e] of entrees.entries()) {
    const dernier = i === entrees.length - 1;
    console.log(`${prefixe}${dernier ? '└── ' : '├── '}${e.name}`);
    if (e.isDirectory()) {
      await afficherArbre(join(dossier, e.name), prefixe + (dernier ? '    ' : '│   '));
    }
  }
}
console.log('\n--- Arbre ---\narborescence');
await afficherArbre(racine);

// Dossier temporaire unique (utile pour les tests)
const temp = await fs.mkdtemp(join(import.meta.dirname, 'tmp', 'session-'));
console.log('\nDossier temporaire créé :', temp);

// Supprimer récursivement
await fs.rm(temp, { recursive: true, force: true });
await fs.rm(racine, { recursive: true, force: true });
console.log('Nettoyage terminé');
