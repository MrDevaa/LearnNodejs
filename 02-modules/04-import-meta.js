// Lancer : node 02-modules/04-import-meta.js

import { join } from 'node:path';
import { readFile } from 'node:fs/promises';

// En ESM, __dirname n'existe pas. On utilise import.meta (Node 20.11+)
console.log('import.meta.url      :', import.meta.url);
console.log('import.meta.dirname  :', import.meta.dirname);
console.log('import.meta.filename :', import.meta.filename);

// Construire un chemin relatif AU FICHIER (et non au dossier d'où on lance node)
const cheminPackage = join(import.meta.dirname, '..', 'package.json');

// Méthode 1 : lire et parser un JSON
const pkg = JSON.parse(await readFile(cheminPackage, 'utf8'));
console.log('Nom du projet :', pkg.name);

// Méthode 2 : import attributes (import d'un JSON comme un module)
const { default: pkg2 } = await import('../package.json', { with: { type: 'json' } });
console.log('Version :', pkg2.version);

// Savoir si ce fichier est le point d'entrée (équivalent de "if __name__ == '__main__'")
const estPrincipal = import.meta.main ?? process.argv[1] === import.meta.filename;
console.log('Exécuté directement ?', estPrincipal);
