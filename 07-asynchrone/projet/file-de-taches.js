// PROJET 07 : File de tâches avec limite de concurrence et nouvelles tentatives
// Lancer : node 07-asynchrone/projet/file-de-taches.js
//
// Problème réel : tu dois appeler une API 20 fois, mais elle n'accepte que
// 3 requêtes simultanées et échoue parfois. Promise.all lancerait tout d'un coup.
//
// Notions : Promises, async/await, concurrence, retry avec backoff exponentiel, événements

import { EventEmitter } from 'node:events';
import { setTimeout as attendre } from 'node:timers/promises';

class FileDeTaches extends EventEmitter {
  #concurrence;
  #essaisMax;
  #enAttente = [];
  #enCours = 0;

  constructor({ concurrence = 3, essaisMax = 3 } = {}) {
    super();
    this.#concurrence = concurrence;
    this.#essaisMax = essaisMax;
  }

  /** Ajoute une tâche (fonction async) et renvoie une Promise de son résultat */
  ajouter(nom, tache) {
    const { promise, resolve, reject } = Promise.withResolvers();
    this.#enAttente.push({ nom, tache, resolve, reject });
    this.#suivante();
    return promise;
  }

  async #suivante() {
    if (this.#enCours >= this.#concurrence || this.#enAttente.length === 0) return;
    const { nom, tache, resolve, reject } = this.#enAttente.shift();
    this.#enCours++;
    this.emit('debut', nom, this.#enCours);
    try {
      resolve(await this.#avecRetry(nom, tache));
      this.emit('succes', nom);
    } catch (err) {
      reject(err);
      this.emit('echec', nom, err);
    } finally {
      this.#enCours--;
      this.#suivante();
    }
  }

  async #avecRetry(nom, tache) {
    for (let essai = 1; ; essai++) {
      try {
        return await tache();
      } catch (err) {
        if (essai >= this.#essaisMax) throw err;
        const delai = 100 * 2 ** (essai - 1); // 100, 200, 400 ms... (backoff exponentiel)
        this.emit('retry', nom, essai, delai);
        await attendre(delai);
      }
    }
  }
}

// ----- Simulation d'une API capricieuse -----
async function appelApi(id) {
  await attendre(100 + Math.random() * 300);
  if (Math.random() < 0.3) throw new Error(`Erreur réseau sur ${id}`);
  return { id, donnees: `résultat-${id}` };
}

// ----- Utilisation -----
const file = new FileDeTaches({ concurrence: 3, essaisMax: 3 });
file.on('debut', (nom, enCours) => console.log(`▶ ${nom} (en cours : ${enCours})`));
file.on('retry', (nom, essai, delai) => console.log(`  ↻ ${nom} essai ${essai} échoué, nouvel essai dans ${delai} ms`));
file.on('echec', (nom) => console.log(`  ✖ ${nom} abandonnée`));

console.time('durée totale');
const promesses = Array.from({ length: 10 }, (_, i) =>
  file.ajouter(`tâche-${i + 1}`, () => appelApi(i + 1)),
);
const bilans = await Promise.allSettled(promesses);
console.timeEnd('durée totale');

const ok = bilans.filter((b) => b.status === 'fulfilled').length;
console.log(`\n✅ ${ok} réussies / ❌ ${bilans.length - ok} échouées`);
