// PROJET 12 : Catalogue de produits typé en TypeScript, exécuté nativement par Node
// Lancer : node 12-typescript-natif/projet/app.ts
//
// Structure :
//   types.ts      -> types et interfaces (Produit, Filtre, Tri, Categorie)
//   catalogue.ts  -> classe Catalogue (logique métier)
//   app.ts        -> point d'entrée

import { Catalogue } from './catalogue.ts';
import { Categorie } from './types.ts';
import type { Produit } from './types.ts';

const catalogue = new Catalogue();

catalogue.ajouter({ nom: 'Clavier mécanique', prix: 89, categorie: Categorie.Informatique, stock: 12, tags: ['gaming', 'usb'] });
catalogue.ajouter({ nom: 'Écran 27"', prix: 249, categorie: Categorie.Informatique, stock: 0, tags: ['4k'] });
catalogue.ajouter({ nom: 'Node.js de A à Z', prix: 35, categorie: Categorie.Livre, stock: 40, tags: ['javascript', 'node'] });
catalogue.ajouter({ nom: 'Eloquent JavaScript', prix: 45, categorie: Categorie.Livre, stock: 8, tags: ['javascript'] });
catalogue.ajouter({ nom: 'Lampe de bureau', prix: 29, categorie: Categorie.Maison, stock: 25, tags: ['led'] });

const afficher = (titre: string, produits: Produit[]): void => {
  console.log(`\n${titre}`);
  console.table(produits.map(({ nom, prix, stock }) => ({ nom, prix, stock })));
};

afficher('Tous les produits triés par prix décroissant :', catalogue.rechercher({}, { champ: 'prix', ordre: 'desc' }));
afficher('Informatique en stock :', catalogue.rechercher({ categorie: Categorie.Informatique, enStock: true }));
afficher('Recherche "script" :', catalogue.rechercher({ recherche: 'script' }, { champ: 'nom', ordre: 'asc' }));
afficher('Moins de 40 € :', catalogue.rechercher({ prixMax: 40 }));

console.log('\nValeur du stock par catégorie :', catalogue.valeurParCategorie());

// catalogue.ajouter({ nom: 'X', prix: '10' }); // ❌ l'éditeur signale l'erreur de type
