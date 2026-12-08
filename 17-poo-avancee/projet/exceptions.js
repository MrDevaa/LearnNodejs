// Hiérarchie d'exceptions métier de la banque.
//
//   ErreurBancaire
//   ├── SoldeInsuffisantException
//   ├── CompteIntrouvableException
//   └── OperationInvalideException

export class ErreurBancaire extends Error {
  constructor(message, options) {
    super(message, options);
    this.name = this.constructor.name;
  }
}

export class SoldeInsuffisantException extends ErreurBancaire {
  constructor(numero, disponible, demande) {
    super(`Compte ${numero} : solde insuffisant (disponible ${disponible.toFixed(2)} €, demandé ${demande.toFixed(2)} €)`);
    this.disponible = disponible;
    this.demande = demande;
  }
}

export class CompteIntrouvableException extends ErreurBancaire {
  constructor(numero) {
    super(`Compte ${numero} introuvable`);
    this.numero = numero;
  }
}

export class OperationInvalideException extends ErreurBancaire {}
