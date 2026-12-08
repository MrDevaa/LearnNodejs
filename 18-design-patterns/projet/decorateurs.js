// DECORATOR : on enveloppe un moyen de paiement pour lui ajouter des comportements,
// sans modifier les classes CarteBancaire, Paypal, Virement.

import { ErreurPaiement } from './moyens-paiement.js';

/** Classe de base : délègue tout au moyen de paiement enveloppé */
class DecorateurPaiement {
  constructor(moyen) {
    this.moyen = moyen;
  }
  get nom() {
    return this.moyen.nom;
  }
  frais(montant) {
    return this.moyen.frais(montant);
  }
  payer(montant, client) {
    return this.moyen.payer(montant, client);
  }
}

/** Refuse les paiements suspects */
export class AvecAntiFraude extends DecorateurPaiement {
  #plafond;
  #listeNoire;

  constructor(moyen, { plafond = 5000, listeNoire = [] } = {}) {
    super(moyen);
    this.#plafond = plafond;
    this.#listeNoire = new Set(listeNoire);
  }

  async payer(montant, client) {
    if (this.#listeNoire.has(client)) throw new ErreurPaiement(`Client ${client} bloqué`, 'FRAUDE');
    if (montant > this.#plafond) throw new ErreurPaiement(`Montant suspect (> ${this.#plafond} €)`, 'FRAUDE');
    return super.payer(montant, client);
  }
}

/** Ajoute une remise de fidélité sur les frais */
export class AvecFraisReduits extends DecorateurPaiement {
  #reduction;
  constructor(moyen, reductionPourcent) {
    super(moyen);
    this.#reduction = reductionPourcent;
  }
  frais(montant) {
    return Math.round(super.frais(montant) * (1 - this.#reduction / 100) * 100) / 100;
  }
  get nom() {
    return `${super.nom} (-${this.#reduction} % frais)`;
  }
}

/** Mesure la durée de chaque paiement */
export class AvecChronometre extends DecorateurPaiement {
  async payer(montant, client) {
    const debut = performance.now();
    try {
      return await super.payer(montant, client);
    } finally {
      this.derniereDuree = Math.round(performance.now() - debut);
    }
  }
}
