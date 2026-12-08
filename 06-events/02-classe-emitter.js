// Lancer : node 06-events/02-classe-emitter.js
// Le cas le plus courant : une classe métier qui émet ses propres événements.

import { EventEmitter } from 'node:events';

class Minuteur extends EventEmitter {
  #secondesRestantes;
  #intervalle = null;

  constructor(secondes) {
    super(); // obligatoire : appelle le constructeur d'EventEmitter
    this.#secondesRestantes = secondes;
  }

  demarrer() {
    this.emit('demarre', this.#secondesRestantes);
    this.#intervalle = setInterval(() => {
      this.#secondesRestantes--;
      this.emit('tic', this.#secondesRestantes);
      if (this.#secondesRestantes <= 0) {
        clearInterval(this.#intervalle);
        this.emit('termine');
      }
    }, 300); // 300 ms pour la démo
    return this; // permet le chaînage
  }

  stopper() {
    clearInterval(this.#intervalle);
    this.emit('stoppe', this.#secondesRestantes);
  }
}

const minuteur = new Minuteur(5);

minuteur
  .on('demarre', (s) => console.log(`⏱ Démarrage : ${s} secondes`))
  .on('tic', (s) => console.log(`   ... ${s}`))
  .on('termine', () => console.log('🔔 Terminé !'))
  .on('stoppe', (s) => console.log(`⏹ Stoppé à ${s}`));

minuteur.demarrer();
