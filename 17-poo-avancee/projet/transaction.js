// Une transaction : objet IMMUABLE.

export const TypeTransaction = Object.freeze({
  DEPOT: 'DÉPÔT',
  RETRAIT: 'RETRAIT',
  VIREMENT_EMIS: 'VIREMENT ÉMIS',
  VIREMENT_RECU: 'VIREMENT REÇU',
  FRAIS: 'FRAIS',
  INTERETS: 'INTÉRÊTS',
});

export class Transaction {
  static #compteur = 0;

  constructor(type, montant, soldeApres, libelle = '') {
    if (!Object.values(TypeTransaction).includes(type)) throw new TypeError(`Type inconnu : ${type}`);
    this.id = ++Transaction.#compteur;
    this.type = type;
    this.montant = montant;
    this.soldeApres = soldeApres;
    this.libelle = libelle;
    this.date = new Date();
    Object.freeze(this);
  }

  get estCredit() {
    return [TypeTransaction.DEPOT, TypeTransaction.VIREMENT_RECU, TypeTransaction.INTERETS].includes(this.type);
  }

  toString() {
    const signe = this.estCredit ? '+' : '-';
    return `${this.type.padEnd(14)} ${signe}${this.montant.toFixed(2).padStart(9)} €  → ${this.soldeApres.toFixed(2).padStart(9)} €  ${this.libelle}`;
  }
}
