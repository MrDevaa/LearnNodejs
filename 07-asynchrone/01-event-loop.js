// Lancer : node 07-asynchrone/01-event-loop.js
// Devine l'ordre AVANT de lancer !
//
// Note : au niveau principal, l'ordre entre setTimeout(0), setImmediate et le
// callback I/O (lignes "7-9") n'est PAS garanti : il dépend de la vitesse de la
// machine. Tout le reste est déterministe.

import { readFile } from 'node:fs';

console.log('1. Synchrone : début');

setTimeout(() => console.log('7-9. setTimeout 0 (phase timers)'), 0);

setImmediate(() => console.log('7-9. setImmediate (phase check)'));

readFile(import.meta.filename, () => {
  console.log('7-9. Callback I/O (phase poll)');
  // Dans un callback I/O, setImmediate passe TOUJOURS avant setTimeout
  setTimeout(() => console.log('11. setTimeout dans I/O'), 0);
  setImmediate(() => console.log('10. setImmediate dans I/O'));
});

Promise.resolve().then(() => console.log('5. Promise.then (microtâche)'));

queueMicrotask(() => console.log('6. queueMicrotask (microtâche)'));

process.nextTick(() => console.log('4. process.nextTick (prioritaire sur les Promises)'));

(async () => {
  console.log('2. Début de la fonction async (synchrone jusqu\'au 1er await)');
  await null;
  console.log('5bis. Après await (microtâche)');
})();

console.log('3. Synchrone : fin');

// ⚠ Bloquer l'event loop : tant que ce code tourne, RIEN d'autre ne s'exécute
// (ni timers, ni requêtes HTTP...). Décommente pour tester :
// const fin = Date.now() + 3000; while (Date.now() < fin) {}
