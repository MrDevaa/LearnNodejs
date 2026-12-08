// STRATEGY : chaque moyen de paiement implémente la même "interface" :
//   nom: string
//   async payer(montant, client) -> { reference }
//   frais(montant) -> number
// FACTORY : MoyenPaiementFactory crée le bon moyen à partir d'un type.

export class ErreurPaiement extends Error {
  constructor(message, code) {
    super(message);
    this.name = 'ErreurPaiement';
    this.code = code;
  }
}

const attendre = (ms) => new Promise((r) => setTimeout(r, ms));

export class CarteBancaire {
  nom = 'Carte bancaire';
  #numero;

  constructor({ numero }) {
    if (!/^\d{16}$/.test(numero)) throw new ErreurPaiement('Numéro de carte invalide', 'CARTE_INVALIDE');
    this.#numero = numero;
  }

  frais(montant) {
    return Math.round(montant * 0.015 * 100) / 100; // 1,5 %
  }

  async payer(montant) {
    await attendre(30);
    if (this.#numero.startsWith('0000')) throw new ErreurPaiement('Carte refusée par la banque', 'REFUS_BANCAIRE');
    return { reference: `CB-****${this.#numero.slice(-4)}-${Date.now() % 100000}` };
  }
}

export class Paypal {
  nom = 'PayPal';
  #email;

  constructor({ email }) {
    if (!email?.includes('@')) throw new ErreurPaiement('Email PayPal invalide', 'EMAIL_INVALIDE');
    this.#email = email;
  }

  frais(montant) {
    return Math.round((montant * 0.029 + 0.35) * 100) / 100;
  }

  async payer() {
    await attendre(50);
    return { reference: `PP-${this.#email.split('@')[0].toUpperCase()}-${Date.now() % 100000}` };
  }
}

export class Virement {
  nom = 'Virement';
  #iban;

  constructor({ iban }) {
    if (!/^FR\d{2}/.test(iban ?? '')) throw new ErreurPaiement('IBAN invalide', 'IBAN_INVALIDE');
    this.#iban = iban;
  }

  frais() {
    return 0;
  }

  async payer(montant) {
    await attendre(20);
    if (montant > 10_000) throw new ErreurPaiement('Virement limité à 10 000 €', 'PLAFOND');
    return { reference: `VIR-${this.#iban.slice(0, 4)}-${Date.now() % 100000}` };
  }
}

// FACTORY avec registre extensible
export class MoyenPaiementFactory {
  static #types = new Map([
    ['carte', CarteBancaire],
    ['paypal', Paypal],
    ['virement', Virement],
  ]);

  static enregistrer(type, Classe) {
    MoyenPaiementFactory.#types.set(type, Classe);
  }

  static creer(type, donnees) {
    const Classe = MoyenPaiementFactory.#types.get(type);
    if (!Classe) throw new ErreurPaiement(`Moyen de paiement inconnu : ${type}`, 'TYPE_INCONNU');
    return new Classe(donnees);
  }

  static get typesDisponibles() {
    return [...MoyenPaiementFactory.#types.keys()];
  }
}
