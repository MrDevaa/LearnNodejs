// Lancer : node 07-asynchrone/05-timers-abort.js

import { setTimeout as attendre, setInterval as chaqueIntervalle } from 'node:timers/promises';

// --- timers/promises : des timers utilisables avec await ---
console.log('Attente de 200 ms...');
const valeur = await attendre(200, 'valeur renvoyée');
console.log('Terminé :', valeur);

// setInterval sous forme d'itérateur asynchrone
let n = 0;
for await (const _ of chaqueIntervalle(100)) {
  console.log('tick', ++n);
  if (n === 3) break; // break arrête l'intervalle
}

// --- AbortController : annuler une opération ---
const controleur = new AbortController();
setTimeout(() => controleur.abort(new Error('Annulé par l\'utilisateur')), 100);

try {
  await attendre(5000, null, { signal: controleur.signal });
} catch (err) {
  console.log('Opération annulée :', err.name, '-', err.cause?.message ?? err.message);
}

// --- AbortSignal.timeout : annuler automatiquement après X ms ---
async function tacheLente(signal) {
  await attendre(1000, null, { signal });
  return 'fini';
}

try {
  await tacheLente(AbortSignal.timeout(150));
} catch (err) {
  console.log('Timeout :', err.name); // TimeoutError ou AbortError
}

// --- AbortSignal.any : combiner plusieurs signaux ---
const manuel = new AbortController();
const signal = AbortSignal.any([manuel.signal, AbortSignal.timeout(2000)]);
signal.addEventListener('abort', () => console.log('Signal combiné déclenché :', signal.reason.message));
manuel.abort(new Error('arrêt manuel'));

// --- Écrire une fonction annulable soi-même ---
function telechargerFictif(signal) {
  return new Promise((resolve, reject) => {
    signal?.throwIfAborted(); // déjà annulé ? on arrête tout de suite
    const timer = setTimeout(() => resolve('données'), 500);
    signal?.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(signal.reason);
    }, { once: true });
  });
}
const c2 = new AbortController();
setTimeout(() => c2.abort(new Error('trop long')), 50);
await telechargerFictif(c2.signal).catch((e) => console.log('Téléchargement annulé :', e.message));
