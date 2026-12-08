// Les comptes concrets : chacun redéfinit les hooks de Compte (polymorphisme).

import { Compte } from './compte.js';
import { TypeTransaction } from './transaction.js';
import { OperationInvalideException } from './exceptions.js';

/** Compte courant : découvert autorisé + frais de 1 € par retrait au-delà de 3 retraits gratuits */
export class CompteCourant extends Compte {
  #decouvert;
  static RETRAITS_GRATUITS = 3;
  static FRAIS_RETRAIT = 1;

  constructor(titulaire, decouvert = 200) {
    super(titulaire);
    this.#decouvert = decouvert;
  }

  get decouvertAutorise() {
    return this.#decouvert;
  }

  fraisRetrait() {
    const retraits = this.transactions.filter((t) => t.type === TypeTransaction.RETRAIT).length;
    return retraits >= CompteCourant.RETRAITS_GRATUITS ? CompteCourant.FRAIS_RETRAIT : 0;
  }
}

/** Compte épargne : pas de découvert, intérêts, et retrait limité à 50 % du solde par opération */
export class CompteEpargne extends Compte {
  #taux;

  constructor(titulaire, tauxAnnuel = 0.03) {
    super(titulaire);
    this.#taux = tauxAnnuel;
  }

  get taux() {
    return this.#taux;
  }

  verifierRetrait(montant) {
    if (montant > this.solde * 0.5) {
      throw new OperationInvalideException(`Épargne : retrait limité à 50 % du solde (${(this.solde * 0.5).toFixed(2)} €)`);
    }
  }

  /** Verse les intérêts mensuels */
  appliquerInterets() {
    const interets = Math.round(((this.solde * this.#taux) / 12) * 100) / 100;
    if (interets > 0) this.deposer(interets, `intérêts ${(this.#taux * 100).toFixed(1)} %/an`, TypeTransaction.INTERETS);
    return interets;
  }
}

/** Compte jeune : pas de découvert, retrait max 100 € par opération */
export class CompteJeune extends Compte {
  static PLAFOND = 100;

  verifierRetrait(montant) {
    if (montant > CompteJeune.PLAFOND) {
      throw new OperationInvalideException(`Compte jeune : retrait max ${CompteJeune.PLAFOND} €`);
    }
  }
}
