// PROJET 15 : Comptage parallèle de nombres premiers
// Lancer : node 15-workers-process/projet/app.js [limite] [nbWorkers]
//   ex :   node 15-workers-process/projet/app.js 20000000 8
//
// On découpe [0, limite[ en morceaux, distribués à un pool de workers.
// Notions : worker_threads, pool, Promise.all, mesure de performance

import { join } from 'node:path';
import os from 'node:os';
import { PoolDeWorkers } from './pool.js';

const LIMITE = Number(process.argv[2] ?? 10_000_000);
const NB_WORKERS = Number(process.argv[3] ?? os.availableParallelism());
const SCRIPT = join(import.meta.dirname, 'premiers-worker.js');

async function compter(nbWorkers) {
  const pool = new PoolDeWorkers(SCRIPT, nbWorkers);
  const nbMorceaux = nbWorkers * 4; // plus de morceaux que de workers = meilleur équilibrage
  const taille = Math.ceil(LIMITE / nbMorceaux);

  const debut = performance.now();
  const comptes = await Promise.all(
    Array.from({ length: nbMorceaux }, (_, i) =>
      pool.executer({ debut: i * taille, fin: Math.min((i + 1) * taille, LIMITE) }),
    ),
  );
  const duree = performance.now() - debut;
  await pool.fermer();
  return { total: comptes.reduce((a, b) => a + b, 0), duree };
}

console.log(`🔢 Nombres premiers inférieurs à ${LIMITE.toLocaleString('fr-FR')}\n`);

const mono = await compter(1);
console.log(`1 worker   : ${mono.total.toLocaleString('fr-FR')} premiers en ${mono.duree.toFixed(0)} ms`);

const multi = await compter(NB_WORKERS);
console.log(`${NB_WORKERS} workers  : ${multi.total.toLocaleString('fr-FR')} premiers en ${multi.duree.toFixed(0)} ms`);

console.log(`\n🚀 Accélération : × ${(mono.duree / multi.duree).toFixed(2)}`);
