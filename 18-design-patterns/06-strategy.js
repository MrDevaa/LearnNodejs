// Lancer : node 18-design-patterns/06-strategy.js
// STRATEGY : une famille d'algorithmes interchangeables, choisis à l'exécution.
// Chaque stratégie a la même méthode : calculer(commande)

// --- Version avec des classes ---
class LivraisonStandard {
  nom = 'Standard (3-5 j)';
  calculer({ poidsKg, total }) {
    return total >= 50 ? 0 : 4.99 + poidsKg * 0.5;
  }
}

class LivraisonExpress {
  nom = 'Express (24 h)';
  calculer({ poidsKg }) {
    return 12.9 + poidsKg * 1.2;
  }
}

class RetraitMagasin {
  nom = 'Retrait en magasin';
  calculer() {
    return 0;
  }
}

// Le "contexte" utilise une stratégie sans savoir laquelle
class Commande {
  #strategie;
  constructor(articles, strategie = new LivraisonStandard()) {
    this.articles = articles;
    this.#strategie = strategie;
  }
  set strategie(s) {
    this.#strategie = s; // on peut changer de stratégie à tout moment
  }
  get total() {
    return this.articles.reduce((s, a) => s + a.prix, 0);
  }
  get poidsKg() {
    return this.articles.reduce((s, a) => s + a.poids, 0);
  }
  resume() {
    const frais = this.#strategie.calculer(this);
    return `${this.#strategie.nom.padEnd(20)} : frais ${frais.toFixed(2).padStart(6)} € -> total ${(this.total + frais).toFixed(2)} €`;
  }
}

const commande = new Commande([{ nom: 'Livre', prix: 25, poids: 0.8 }, { nom: 'Lampe', prix: 18, poids: 2 }]);
for (const s of [new LivraisonStandard(), new LivraisonExpress(), new RetraitMagasin()]) {
  commande.strategie = s;
  console.log(commande.resume());
}

// --- Version JavaScript idiomatique : les stratégies sont de simples fonctions ---
const strategiesDeTri = {
  prixCroissant: (a, b) => a.prix - b.prix,
  prixDecroissant: (a, b) => b.prix - a.prix,
  alphabetique: (a, b) => a.nom.localeCompare(b.nom),
  popularite: (a, b) => b.ventes - a.ventes,
};

const produits = [
  { nom: 'Clavier', prix: 49, ventes: 120 },
  { nom: 'Souris', prix: 19, ventes: 300 },
  { nom: 'Écran', prix: 199, ventes: 45 },
];

for (const [nom, comparateur] of Object.entries(strategiesDeTri)) {
  console.log(`${nom.padEnd(16)} :`, produits.toSorted(comparateur).map((p) => p.nom).join(', '));
}
