// Lancer : node 18-design-patterns/07-observer.js
// OBSERVER : un sujet notifie automatiquement ses observateurs quand son état change.

import { EventEmitter } from 'node:events';

// --- 1) Implémentation "à la main"  ---
class Sujet {
  #observateurs = new Set();

  abonner(observateur) {
    this.#observateurs.add(observateur);
    return () => this.#observateurs.delete(observateur); // renvoie une fonction de désabonnement
  }

  notifier(evenement) {
    for (const o of this.#observateurs) o.mettreAJour(evenement);
  }
}

class ActionBourse extends Sujet {
  #prix;
  constructor(symbole, prix) {
    super();
    this.symbole = symbole;
    this.#prix = prix;
  }
  get prix() {
    return this.#prix;
  }
  set prix(nouveau) {
    const ancien = this.#prix;
    this.#prix = nouveau;
    this.notifier({ symbole: this.symbole, ancien, nouveau, variation: ((nouveau - ancien) / ancien) * 100 });
  }
}

class Afficheur {
  mettreAJour({ symbole, nouveau, variation }) {
    console.log(`  📺 ${symbole} : ${nouveau} € (${variation >= 0 ? '+' : ''}${variation.toFixed(1)} %)`);
  }
}

class Alerte {
  constructor(seuil) { this.seuil = seuil; }
  mettreAJour({ symbole, variation }) {
    if (Math.abs(variation) >= this.seuil) console.log(`  🚨 ALERTE : ${symbole} a bougé de ${variation.toFixed(1)} % !`);
  }
}

class Historique {
  valeurs = [];
  mettreAJour({ nouveau }) { this.valeurs.push(nouveau); }
}

const node = new ActionBourse('NODE', 100);
const historique = new Historique();
node.abonner(new Afficheur());
const desabonnerAlerte = node.abonner(new Alerte(5));
node.abonner(historique);

console.log('Variation 1 :'); node.prix = 102;
console.log('Variation 2 :'); node.prix = 110;
desabonnerAlerte();
console.log('Variation 3 (alerte désabonnée) :'); node.prix = 90;
console.log('Historique :', historique.valeurs);

// --- 2) En Node.js, on utilise directement EventEmitter (déjà un Observer) ---
class Panier extends EventEmitter {
  #articles = [];
  ajouter(article) {
    this.#articles.push(article);
    this.emit('article-ajoute', article, this.#articles.length);
    if (this.#articles.length === 3) this.emit('panier-plein');
  }
}

const panier = new Panier();
panier.on('article-ajoute', (a, n) => console.log(`\n🛒 ${a} ajouté (${n} article(s))`));
panier.once('panier-plein', () => console.log('🎉 3 articles : livraison offerte !'));
['Livre', 'Stylo', 'Cahier'].forEach((a) => panier.ajouter(a));
