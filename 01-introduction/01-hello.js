// Lancer : node 01-introduction/01-hello.js

console.log('Bonjour Node.js !');
console.log('Version de Node :', process.version);
console.log('Plateforme :', process.platform);

// --- Les différentes méthodes de console ---
console.info('Une information');
console.warn('Un avertissement (écrit sur stderr)');
console.error('Une erreur (écrit sur stderr)');

// Afficher un tableau proprement
console.table([
  { langage: 'JavaScript', runtime: 'Node.js', typage: 'dynamique' },
  { langage: 'TypeScript', runtime: 'Node.js', typage: 'statique' },
]);

// Grouper des messages
console.group('Groupe');
console.log('ligne indentée 1');
console.log('ligne indentée 2');
console.groupEnd();

// Mesurer le temps
console.time('boucle');
let total = 0;
for (let i = 0; i < 1_000_000; i++) total += i;
console.timeEnd('boucle');

// Afficher un objet imbriqué en entier
const config = { serveur: { http: { port: 3000, options: { ssl: false } } } };
console.dir(config, { depth: null });

// Template literals (chaînes avec ${})
const nom = 'Développeur';
console.log(`Bienvenue ${nom}, 2 + 3 = ${2 + 3}`);
