// Le modèle de permissions de Node : limiter ce qu'un script peut faire.
//
// 1) Sans restriction :
//      node 14-crypto/05-permissions.js
// 2) Avec restrictions (lecture autorisée uniquement dans 14-crypto/) :
//      node --permission --allow-fs-read=14-crypto/ 14-crypto/05-permissions.js
//
// Options : --allow-fs-read, --allow-fs-write, --allow-child-process,
//           --allow-worker, --allow-addons, --allow-wasi

import fs from 'node:fs';
import { execSync } from 'node:child_process';

const tester = (nom, fn) => {
  try {
    fn();
    console.log(`✅ ${nom} : autorisé`);
  } catch (err) {
    console.log(`⛔ ${nom} : refusé (${err.code ?? err.message})`);
  }
};

console.log('Modèle de permissions actif ?', process.permission ? 'oui' : 'non');
if (process.permission) {
  console.log('Lecture de ce dossier autorisée ?', process.permission.has('fs.read', import.meta.dirname));
  console.log('Écriture autorisée ?', process.permission.has('fs.write'));
}

tester('Lire un fichier de 14-crypto/', () => fs.readFileSync(import.meta.filename));
tester('Lire package.json (hors dossier)', () => fs.readFileSync('package.json'));
tester('Écrire un fichier', () => fs.writeFileSync('14-crypto/tmp-test.txt', 'x'));
tester('Lancer un processus', () => execSync('node --version'));

// Nettoyage (lui aussi refusé si l'écriture est interdite)
try {
  fs.rmSync('14-crypto/tmp-test.txt', { force: true });
} catch {}
