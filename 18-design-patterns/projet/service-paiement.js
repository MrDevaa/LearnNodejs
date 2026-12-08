// OBSERVER : le service émet des événements (paiement-reussi, paiement-echoue...)
// INJECTION DE DÉPENDANCES : le service reçoit son journal (repository) et son horloge.

import { EventEmitter } from 'node:events';
import { ErreurPaiement } from './moyens-paiement.js';

/** Stockage des paiements en mémoire (remplaçable par une vraie base) */
export class JournalPaiements {
  #paiements = [];
  ajouter(paiement) {
    this.#paiements.push(Object.freeze({ ...paiement }));
  }
  tous() {
    return [...this.#paiements];
  }
  totalEncaisse() {
    return this.#paiements.filter((p) => p.statut === 'REUSSI').reduce((s, p) => s + p.montant, 0);
  }
}

export class ServicePaiement extends EventEmitter {
  #journal;
  #horloge;

  constructor({ journal, horloge = () => new Date() }) {
    super();
    this.#journal = journal;
    this.#horloge = horloge;
  }

  async payer({ client, montant, moyen }) {
    if (!(montant > 0)) throw new ErreurPaiement('Montant invalide', 'MONTANT');
    const frais = moyen.frais(montant);
    const base = { client, montant, frais, moyen: moyen.nom, date: this.#horloge().toISOString() };

    this.emit('paiement-demarre', base);
    try {
      const { reference } = await moyen.payer(montant + frais, client);
      const paiement = { ...base, reference, statut: 'REUSSI' };
      this.#journal.ajouter(paiement);
      this.emit('paiement-reussi', paiement);
      return paiement;
    } catch (err) {
      const paiement = { ...base, statut: 'ECHOUE', erreur: err.message, code: err.code };
      this.#journal.ajouter(paiement);
      this.emit('paiement-echoue', paiement);
      throw err;
    }
  }
}
