// Un pool de workers réutilisables .
// Créer un worker coûte cher : on en garde N en vie et on leur distribue les tâches.

import { Worker } from 'node:worker_threads';
import os from 'node:os';

export class PoolDeWorkers {
  #libres = [];
  #tous = [];
  #file = [];

  constructor(script, taille = os.availableParallelism()) {
    for (let i = 0; i < taille; i++) {
      const worker = new Worker(script);
      this.#tous.push(worker);
      this.#libres.push(worker);
    }
  }

  get taille() {
    return this.#tous.length;
  }

  executer(donnees) {
    return new Promise((resolve, reject) => {
      this.#file.push({ donnees, resolve, reject });
      this.#distribuer();
    });
  }

  #distribuer() {
    while (this.#libres.length > 0 && this.#file.length > 0) {
      const worker = this.#libres.pop();
      const { donnees, resolve, reject } = this.#file.shift();

      const surMessage = (resultat) => { nettoyer(); resolve(resultat); };
      const surErreur = (err) => { nettoyer(); reject(err); };
      const nettoyer = () => {
        worker.off('message', surMessage);
        worker.off('error', surErreur);
        this.#libres.push(worker);
        this.#distribuer();
      };

      worker.on('message', surMessage);
      worker.on('error', surErreur);
      worker.postMessage(donnees);
    }
  }

  async fermer() {
    await Promise.all(this.#tous.map((w) => w.terminate()));
  }
}
