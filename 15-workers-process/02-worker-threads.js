// Lancer : node 15-workers-process/02-worker-threads.js

import { Worker, isMainThread } from 'node:worker_threads';
import { join } from 'node:path';

console.log('Thread principal ?', isMainThread);

// Enveloppe un worker dans une Promise
function calculerDansWorker(n) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(join(import.meta.dirname, 'fibonacci-worker.js'), { workerData: { n } });
    worker.once('message', resolve);
    worker.once('error', reject);
    worker.once('exit', (code) => {
      if (code !== 0) reject(new Error(`Worker arrêté avec le code ${code}`));
    });
  });
}

// Le battement de cœur continue pendant le calcul : l'event loop est libre ✅
const debut = Date.now();
const coeur = setInterval(() => console.log(`💓 ${Date.now() - debut} ms`), 200);

console.time('4 calculs en parallèle');
const resultats = await Promise.all([38, 38, 38, 38].map(calculerDansWorker));
console.timeEnd('4 calculs en parallèle');
clearInterval(coeur);
console.table(resultats);

// --- Communication bidirectionnelle avec un worker "inline" ---
const code = `
  const { parentPort } = require('node:worker_threads');
  parentPort.on('message', (msg) => {
    if (msg === 'stop') return process.exit(0);
    parentPort.postMessage(msg.toUpperCase());
  });
`;
const echo = new Worker(code, { eval: true });
echo.on('message', (m) => console.log('Worker répond :', m));
echo.postMessage('bonjour');
echo.postMessage('node.js');
setTimeout(() => echo.postMessage('stop'), 100);

// --- Mémoire partagée : SharedArrayBuffer + Atomics ---
const partage = new SharedArrayBuffer(4);
const compteur = new Int32Array(partage);
const incrementeur = `
  const { workerData } = require('node:worker_threads');
  const c = new Int32Array(workerData);
  for (let i = 0; i < 100000; i++) Atomics.add(c, 0, 1); // opération atomique
`;
await Promise.all(
  Array.from({ length: 4 }, () => new Promise((r) => new Worker(incrementeur, { eval: true, workerData: partage }).on('exit', r))),
);
console.log('Compteur partagé (attendu 400000) :', compteur[0]);
