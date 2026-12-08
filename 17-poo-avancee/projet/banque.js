// La Banque : gère les comptes (composition), crée les comptes (Factory),
// réalise les virements (atomiques) et émet des événements (Observer).

import { EventEmitter } from 'node:events';
import { CompteCourant, CompteEpargne, CompteJeune } from './comptes.js';
import { TypeTransaction } from './transaction.js';
import { CompteIntrouvableException, OperationInvalideException } from './exceptions.js';

export class Banque extends EventEmitter {
  #nom;
  #comptes = new Map(); // numero -> Compte

  static TYPES = { courant: CompteCourant, epargne: CompteEpargne, jeune: CompteJeune };

  constructor(nom) {
    super();
    this.#nom = nom;
  }

  get nom() {
    return this.#nom;
  }

  /** Factory : crée le bon type de compte à partir d'une chaîne */
  ouvrirCompte(type, titulaire, ...options) {
    const Classe = Banque.TYPES[type];
    if (!Classe) throw new OperationInvalideException(`Type de compte inconnu : ${type}`);
    const compte = new Classe(titulaire, ...options);
    this.#comptes.set(compte.numero, compte);
    this.emit('compte-ouvert', compte);
    return compte;
  }

  compte(numero) {
    const c = this.#comptes.get(numero);
    if (!c) throw new CompteIntrouvableException(numero);
    return c;
  }

  comptesDe(titulaire) {
    return [...this.#comptes.values()].filter((c) => c.titulaire === titulaire);
  }

  deposer(numero, montant, libelle) {
    const c = this.compte(numero).deposer(montant, libelle);
    this.emit('operation', { type: 'dépôt', compte: c, montant });
    return c;
  }

  retirer(numero, montant, libelle) {
    const c = this.compte(numero).retirer(montant, libelle);
    this.emit('operation', { type: 'retrait', compte: c, montant });
    if (c.solde < 0) this.emit('alerte-decouvert', c);
    return c;
  }

  /** Virement atomique : si le crédit échoue, le débit est annulé */
  virement(de, vers, montant, libelle = 'virement') {
    if (de === vers) throw new OperationInvalideException('Virement vers le même compte');
    const source = this.compte(de);
    const cible = this.compte(vers); // vérifie que la cible existe AVANT de débiter

    source.retirer(montant, `${libelle} → ${cible.numero}`, TypeTransaction.VIREMENT_EMIS);
    try {
      cible.deposer(montant, `${libelle} ← ${source.numero}`, TypeTransaction.VIREMENT_RECU);
    } catch (err) {
      source.deposer(montant, 'annulation virement'); // compensation
      throw err;
    }
    this.emit('virement', { source, cible, montant });
    if (source.solde < 0) this.emit('alerte-decouvert', source);
  }

  /** Traitement de fin de mois : polymorphisme (seuls les comptes épargne ont des intérêts) */
  finDeMois() {
    let total = 0;
    for (const c of this.#comptes.values()) {
      if (c instanceof CompteEpargne) total += c.appliquerInterets();
    }
    return Math.round(total * 100) / 100;
  }

  get encoursTotal() {
    return [...this.#comptes.values()].reduce((s, c) => s + c.solde, 0);
  }

  *[Symbol.iterator]() {
    yield* this.#comptes.values();
  }
}
