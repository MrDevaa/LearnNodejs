// Lancer : node 05-path-url-os/01-path.js

import path from 'node:path';

const fichier = '/home/ana/projets/app/src/index.test.js';

console.log('basename        :', path.basename(fichier)); // index.test.js
console.log('basename sans ext:', path.basename(fichier, '.js')); // index.test
console.log('dirname         :', path.dirname(fichier));
console.log('extname         :', path.extname(fichier)); // .js
console.log('parse           :', path.parse(fichier));

// join : assemble et normalise (gère les "..", les "/" en double)
console.log('join            :', path.join('src', 'models', '..', 'services', 'user.js'));

// resolve : produit TOUJOURS un chemin absolu (à partir de process.cwd())
console.log('resolve         :', path.resolve('src', 'index.js'));

// relative : chemin pour aller de A vers B
console.log('relative        :', path.relative('/data/a/b', '/data/c/d.txt'));

// normalize : nettoie un chemin
console.log('normalize       :', path.normalize('/a//b/../c/./d'));

// format : l'inverse de parse
console.log('format          :', path.format({ dir: '/tmp', name: 'rapport', ext: '.pdf' }));

console.log('isAbsolute      :', path.isAbsolute('/x'), path.isAbsolute('x'));
console.log('séparateur      :', JSON.stringify(path.sep), '| délimiteur PATH :', path.delimiter);

// Forcer un style précis, quel que soit l'OS
console.log('posix.join      :', path.posix.join('a', 'b'));
console.log('win32.join      :', path.win32.join('C:', 'Users', 'ana'));

// Chemin relatif au fichier courant (le bon réflexe en ESM)
console.log('Dossier du script :', import.meta.dirname);
console.log('Fichier voisin    :', path.join(import.meta.dirname, '02-url.js'));

// matchesGlob : tester un chemin contre un motif
console.log('matchesGlob     :', path.matchesGlob('src/utils/date.js', 'src/**/*.js'));
