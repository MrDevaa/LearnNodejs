import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { Panier } from './panier.js';

const livre = { id: 'livre', nom: 'Livre Node.js', prix: 29.9 };
const stylo = { id: 'stylo', nom: 'Stylo', prix: 1.5 };

describe('Panier', () => {
  let panier;
  beforeEach(() => {
    panier = new Panier();
  });

  describe('ajout et retrait', () => {
    it('est vide au départ', () => {
      assert.equal(panier.nombreArticles, 0);
      assert.equal(panier.total, 0);
    });

    it('ajoute des produits et cumule les quantités', () => {
      panier.ajouter(livre);
      panier.ajouter(stylo, 3);
      panier.ajouter(stylo, 2);
      assert.equal(panier.nombreArticles, 6);
      assert.equal(panier.sousTotal, 37.4);
    });

    it('refuse une quantité invalide', () => {
      assert.throws(() => panier.ajouter(livre, 0), RangeError);
      assert.throws(() => panier.ajouter(livre, 1.5), RangeError);
    });

    it('refuse un produit invalide', () => {
      assert.throws(() => panier.ajouter({ id: 'x' }), TypeError);
    });

    it('retire une partie ou la totalité d\'un produit', () => {
      panier.ajouter(stylo, 5);
      panier.retirer('stylo', 2);
      assert.equal(panier.nombreArticles, 3);
      panier.retirer('stylo');
      assert.equal(panier.nombreArticles, 0);
    });

    it('ignore le retrait d\'un produit absent', () => {
      assert.doesNotThrow(() => panier.retirer('inexistant'));
    });
  });

  describe('frais de port', () => {
    it('ajoute 4,99 € sous le seuil de 50 €', () => {
      panier.ajouter(livre);
      assert.equal(panier.fraisPort, 4.99);
      assert.equal(panier.total, 34.89);
    });

    it('offre le port à partir de 50 €', () => {
      panier.ajouter(livre, 2);
      assert.equal(panier.fraisPort, 0);
      assert.equal(panier.total, 59.8);
    });
  });

  describe('codes promo', () => {
    it('applique un pourcentage', () => {
      panier.ajouter(livre, 2); // 59.80
      panier.appliquerCode('BIENVENUE'); // -10 % = -5.98
      assert.equal(panier.remise, 5.98);
      assert.equal(panier.total, 53.82);
    });

    it('applique une remise fixe sans passer sous zéro', () => {
      panier.ajouter(stylo); // 1.50
      panier.appliquerCode('MOINS5');
      assert.equal(panier.remise, 1.5);
    });

    it('refuse un code inconnu', () => {
      assert.throws(() => panier.appliquerCode('GRATUIT'), /invalide/);
    });

    it('recalcule le port après remise', () => {
      panier.ajouter(livre); panier.ajouter(stylo, 14); // 29.90 + 21 = 50.90
      assert.equal(panier.fraisPort, 0);
      panier.appliquerCode('MOINS5'); // 45.90 < 50
      assert.equal(panier.fraisPort, 4.99);
    });
  });

  it('vider remet tout à zéro', () => {
    panier.ajouter(livre);
    panier.appliquerCode('BIENVENUE');
    panier.vider();
    assert.equal(panier.total, 0);
    assert.equal(panier.remise, 0);
  });
});
