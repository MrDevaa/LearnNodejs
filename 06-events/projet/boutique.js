// PROJET 06 : Boutique pilotée par les événements
// Lancer : node 06-events/projet/boutique.js
//
// Idée : la classe Boutique ne connaît PAS les autres services. Elle émet juste
// des événements ("commande-passee", "paiement-refuse"...). Chaque service
// s'abonne à ce qui l'intéresse => code découplé et facile à étendre.

import { EventEmitter } from 'node:events';
import { styleText } from 'node:util';

class Boutique extends EventEmitter {
  #stock = new Map([
    ['clavier', { prix: 49.9, quantite: 3 }],
    ['souris', { prix: 19.9, quantite: 1 }],
    ['ecran', { prix: 199, quantite: 0 }],
  ]);
  #numero = 0;

  commander(client, produit, quantite = 1) {
    const article = this.#stock.get(produit);
    if (!article || article.quantite < quantite) {
      this.emit('rupture', { client, produit });
      return;
    }
    article.quantite -= quantite;
    const commande = {
      id: ++this.#numero,
      client,
      produit,
      quantite,
      total: +(article.prix * quantite).toFixed(2),
    };
    this.emit('commande-passee', commande);
    if (article.quantite === 0) this.emit('stock-epuise', produit);
  }
}

// ----- Les services (abonnés) -----
const boutique = new Boutique();

// Service email
boutique.on('commande-passee', (c) =>
  console.log(styleText('cyan', `📧 [Email] Merci ${c.client}, commande #${c.id} confirmée (${c.total} €)`)),
);

// Service facturation
const factures = [];
boutique.on('commande-passee', (c) => {
  factures.push(c);
  console.log(styleText('green', `🧾 [Facturation] Facture #${c.id} générée`));
});

// Service logistique
boutique.on('commande-passee', (c) =>
  console.log(styleText('magenta', `📦 [Logistique] Préparer ${c.quantite} × ${c.produit}`)),
);

// Service achats
boutique.on('stock-epuise', (produit) =>
  console.log(styleText('yellow', `🏭 [Achats] Réapprovisionner : ${produit}`)),
);

// Service client
boutique.on('rupture', ({ client, produit }) =>
  console.log(styleText('red', `😞 [Service client] Désolé ${client}, "${produit}" indisponible`)),
);

// ----- Scénario -----
boutique.commander('Ana', 'clavier', 2);
console.log();
boutique.commander('Bob', 'souris');
console.log();
boutique.commander('Chloé', 'ecran');
console.log();
boutique.commander('David', 'clavier');

const ca = factures.reduce((s, f) => s + f.total, 0);
console.log(`\n💰 Chiffre d'affaires : ${ca.toFixed(2)} €`);
