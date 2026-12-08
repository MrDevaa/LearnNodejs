// Lancer : node 20-npm-ecosysteme/02-lire-package-json.js [chemin/vers/package.json]
// Analyse un package.json : scripts, dépendances, version de Node requise.

import { readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { styleText } from 'node:util';

const chemin = resolve(process.argv[2] ?? join(import.meta.dirname, '..', '21-express', 'package.json'));
const pkg = JSON.parse(await readFile(chemin, 'utf8'));

console.log(styleText('bold', `📦 ${pkg.name}@${pkg.version}`), `(${chemin})`);
console.log('Type de modules :', pkg.type === 'module' ? 'ESM' : 'CommonJS');
console.log('Node requis     :', pkg.engines?.node ?? 'non précisé', `| Node actuel : ${process.version}`);

console.log(styleText('cyan', '\nScripts :'));
for (const [nom, commande] of Object.entries(pkg.scripts ?? {})) {
  console.log(`  npm run ${nom.padEnd(12)} -> ${commande}`);
}

for (const champ of ['dependencies', 'devDependencies']) {
  const deps = Object.entries(pkg[champ] ?? {});
  console.log(styleText('cyan', `\n${champ} (${deps.length}) :`));
  for (const [nom, plage] of deps) {
    const type = plage.startsWith('^') ? 'mineures et correctifs' : plage.startsWith('~') ? 'correctifs' : 'exacte';
    console.log(`  ${nom.padEnd(22)} ${plage.padEnd(10)} (mises à jour : ${type})`);
  }
}

// Les paquets réellement installés ?
try {
  const lock = JSON.parse(await readFile(join(chemin, '..', 'package-lock.json'), 'utf8'));
  const total = Object.keys(lock.packages ?? {}).filter((p) => p.startsWith('node_modules/')).length;
  console.log(styleText('yellow', `\n➡ ${total} paquets au total dans l'arbre (dépendances des dépendances incluses)`));
} catch {
  console.log(styleText('yellow', '\n➡ Pas de package-lock.json : lance "npm install" dans ce dossier'));
}
