// PROJET 11 : Panier d'achat (écrit en TDD : les tests de panier.test.js d'abord)
// Lancer les tests : node --test 11-tests/projet/

export class Panier {
  #lignes = new Map(); // produitId -> { produit, quantite }
  #codePromo = null;

  static CODES_PROMO = {
    BIENVENUE: { type: 'pourcentage', valeur: 10 },
    MOINS5: { type: 'fixe', valeur: 5 },
  };

  static FRAIS_PORT = 4.99;
  static SEUIL_PORT_GRATUIT = 50;

  ajouter(produit, quantite = 1) {
    if (!Number.isInteger(quantite) || quantite <= 0) {
      throw new RangeError('La quantité doit être un entier positif');
    }
    if (typeof produit?.prix !== 'number' || produit.prix < 0) {
      throw new TypeError('Produit invalide');
    }
    const ligne = this.#lignes.get(produit.id);
    if (ligne) ligne.quantite += quantite;
    else this.#lignes.set(produit.id, { produit, quantite });
  }

  retirer(produitId, quantite = Infinity) {
    const ligne = this.#lignes.get(produitId);
    if (!ligne) return;
    ligne.quantite -= quantite;
    if (ligne.quantite <= 0) this.#lignes.delete(produitId);
  }

  appliquerCode(code) {
    if (!Panier.CODES_PROMO[code]) throw new Error(`Code promo "${code}" invalide`);
    this.#codePromo = code;
  }

  get nombreArticles() {
    let n = 0;
    for (const { quantite } of this.#lignes.values()) n += quantite;
    return n;
  }

  get sousTotal() {
    let total = 0;
    for (const { produit, quantite } of this.#lignes.values()) total += produit.prix * quantite;
    return arrondir(total);
  }

  get remise() {
    if (!this.#codePromo) return 0;
    const { type, valeur } = Panier.CODES_PROMO[this.#codePromo];
    const remise = type === 'pourcentage' ? (this.sousTotal * valeur) / 100 : valeur;
    return arrondir(Math.min(remise, this.sousTotal));
  }

  get fraisPort() {
    if (this.nombreArticles === 0) return 0;
    return this.sousTotal - this.remise >= Panier.SEUIL_PORT_GRATUIT ? 0 : Panier.FRAIS_PORT;
  }

  get total() {
    return arrondir(this.sousTotal - this.remise + this.fraisPort);
  }

  vider() {
    this.#lignes.clear();
    this.#codePromo = null;
  }
}

// Éviter les erreurs de virgule flottante (0.1 + 0.2 = 0.30000000000000004)
const arrondir = (n) => Math.round(n * 100) / 100;
