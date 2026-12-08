// Lancer : node 01-introduction/04-globals.js
// Objets disponibles partout, sans import.

// globalThis : l'objet global (équivalent de "window" dans le navigateur)
console.log('globalThis est un objet :', typeof globalThis);

// process : infos sur le programme en cours (voir module 03)
console.log('PID :', process.pid);

// Timers
setTimeout(() => console.log('setTimeout : 100 ms plus tard'), 100);
setImmediate(() => console.log('setImmediate : au prochain tour de boucle'));
queueMicrotask(() => console.log('queueMicrotask : juste après le code synchrone'));

// structuredClone : copie profonde d'un objet
const original = { user: { nom: 'Ana', roles: ['admin'] }, cree: new Date() };
const copie = structuredClone(original);
copie.user.roles.push('dev');
console.log('original :', original.user.roles, '| copie :', copie.user.roles);

// APIs Web disponibles nativement dans Node
console.log('crypto.randomUUID() :', crypto.randomUUID());
console.log('fetch existe :', typeof fetch === 'function');
console.log('URL :', new URL('https://nodejs.org/fr/docs?v=26').searchParams.get('v'));
console.log('TextEncoder :', new TextEncoder().encode('Hé'));
console.log('AbortController :', typeof AbortController);

// Fonctions JS modernes (ES2023-2025) supportées par Node récent
const nombres = [5, 1, 4, 2, 3];
console.log('toSorted (ne modifie pas) :', nombres.toSorted(), nombres);
console.log('at(-1) :', nombres.at(-1));
console.log(
  'Object.groupBy :',
  Object.groupBy(nombres, (n) => (n % 2 === 0 ? 'pairs' : 'impairs')),
);
const a = new Set([1, 2, 3]);
const b = new Set([2, 3, 4]);
console.log('Set.union :', a.union(b), 'intersection :', a.intersection(b));
