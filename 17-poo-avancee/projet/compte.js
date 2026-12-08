// Classe ABSTRAITE Compte : le comportement commun à tous les comptes.
// Les sous-classes précisent les règles (découvert, frais, plafonds) en redéfinissant
// les "hooks" : decouvertAutorise, fraisRetrait(), verifierRetrait().

import { Transaction, TypeTransaction } from './transaction.js';
import { SoldeInsuffisantException, OperationInvalideException } from './exceptions.js';

export class Compte {
  static #prochainNumero = 1;

  #numero;
  #titulaire;
  #solde = 0;
  #transactions = [];

  constructor(titulaire) {
    if (new.target === Compte) throw new TypeError('Compte est une classe abstraite');
    if (!titulaire?.trim()) throw new OperationInvalideException('Titulaire obligatoire');
    this.#numero = `FR76-${String(Compte.#prochainNumero++).padStart(6, '0')}`;
    this.#titulaire = titulaire.trim();
  }

  // ---------- Accesseurs ----------
  get numero() { return this.#numero; }
  get titulaire() { return this.#titulaire; }
  get solde() { return this.#solde; }
  get transactions() { return [...this.#transactions]; }
  get type() { return this.constructor.name; }

  // ---------- Hooks redéfinissables (équivalent de méthodes "protected") ----------
  /** Montant du découvert autorisé (0 par défaut) */
  get decouvertAutorise() { return 0; }

  /** Frais appliqués à un retrait (0 par défaut) */
  fraisRetrait(_montant) { return 0; }

  /** Règles supplémentaires avant un retrait : lever une exception pour refuser */
  verifierRetrait(_montant) {}

  // ---------- Opérations (template methods : non destinées à être redéfinies) ----------
  deposer(montant, libelle = '', type = TypeTransaction.DEPOT) {
    Compte.#verifierMontant(montant);
    this.#solde = Compte.#arrondir(this.#solde + montant);
    this.#enregistrer(type, montant, libelle);
    return this;
  }

  retirer(montant, libelle = '', type = TypeTransaction.RETRAIT) {
    Compte.#verifierMontant(montant);
    this.verifierRetrait(montant); // hook
    const frais = this.fraisRetrait(montant); // hook
    const disponible = this.#solde + this.decouvertAutorise; // hook
    if (montant + frais > disponible) {
      throw new SoldeInsuffisantException(this.#numero, disponible, montant + frais);
    }
    this.#solde = Compte.#arrondir(this.#solde - montant);
    this.#enregistrer(type, montant, libelle);
    if (frais > 0) {
      this.#solde = Compte.#arrondir(this.#solde - frais);
      this.#enregistrer(TypeTransaction.FRAIS, frais, `frais sur ${type.toLowerCase()}`);
    }
    return this;
  }

  releve() {
    const lignes = this.#transactions.map((t) => `  ${t}`);
    return [`Relevé ${this} `, ...lignes].join('\n');
  }

  toString() {
    return `${this.type} ${this.#numero} (${this.#titulaire}) : ${this.#solde.toFixed(2)} €`;
  }

  // ---------- Privé ----------
  #enregistrer(type, montant, libelle) {
    this.#transactions.push(new Transaction(type, montant, this.#solde, libelle));
  }

  static #verifierMontant(montant) {
    if (!Number.isFinite(montant) || montant <= 0) {
      throw new OperationInvalideException(`Montant invalide : ${montant}`);
    }
  }

  static #arrondir(n) {
    return Math.round(n * 100) / 100;
  }
}
