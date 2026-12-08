// Code exécuté DANS le worker (un autre thread).
import { parentPort, workerData, threadId } from 'node:worker_threads';

function fibonacci(n) {
  return n < 2 ? n : fibonacci(n - 1) + fibonacci(n - 2);
}

const debut = Date.now();
const resultat = fibonacci(workerData.n);
parentPort.postMessage({ threadId, n: workerData.n, resultat, duree: Date.now() - debut });
