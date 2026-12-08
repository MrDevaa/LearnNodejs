// Lancer : node 05-path-url-os/02-url.js

import { fileURLToPath, pathToFileURL } from 'node:url';

// --- Décomposer une URL ---
const url = new URL('https://ana:secret@api.exemple.com:8080/v1/users?page=2&tri=nom#haut');
console.log({
  protocol: url.protocol, // 'https:'
  username: url.username,
  hostname: url.hostname,
  port: url.port,
  pathname: url.pathname,
  search: url.search,
  hash: url.hash,
  origin: url.origin,
});

// --- Paramètres de requête ---
console.log('page =', url.searchParams.get('page'));
url.searchParams.set('page', '3');
url.searchParams.append('filtre', 'actif');
url.searchParams.delete('tri');
console.log('URL modifiée :', url.href);

for (const [cle, valeur] of url.searchParams) console.log(`  ${cle} = ${valeur}`);

// --- Construire une query string proprement (encode les caractères spéciaux) ---
const params = new URLSearchParams({ q: 'node js & typescript', langue: 'fr' });
console.log('Query encodée :', params.toString());

// --- URL relative résolue par rapport à une base ---
console.log('Relative :', new URL('../images/logo.png', 'https://site.fr/blog/article/').href);

// --- Valider une URL sans try/catch ---
console.log('URL.canParse("pas une url") :', URL.canParse('pas une url'));
console.log('URL.parse renvoie null si invalide :', URL.parse('???'));

// --- URLPattern : faire correspondre des routes (global depuis Node 24) ---
const route = new URLPattern({ pathname: '/users/:id/articles/:articleId' });
const resultat = route.exec('https://site.fr/users/42/articles/7');
console.log('URLPattern params :', resultat?.pathname.groups);
console.log('Correspond à /users/42 ?', route.test('https://site.fr/users/42'));

// --- Convertir chemin fichier <-> URL file:// ---
console.log('fileURLToPath :', fileURLToPath(import.meta.url));
console.log('pathToFileURL :', pathToFileURL(import.meta.filename).href);
