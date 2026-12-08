// Worker : compte les nombres premiers dans un intervalle [debut, fin[
import { parentPort } from 'node:worker_threads';

function estPremier(n) {
  if (n < 2) return false;
  if (n % 2 === 0) return n === 2;
  for (let i = 3; i * i <= n; i += 2) if (n % i === 0) return false;
  return true;
}

parentPort.on('message', ({ debut, fin }) => {
  let compte = 0;
  for (let n = debut; n < fin; n++) if (estPremier(n)) compte++;
  parentPort.postMessage(compte);
});
