// Service : la logique métier. Ne connaît ni Express ni HTTP (seulement HttpError).

import { HttpError } from '../erreurs.js';

export class ProduitsService {
  #repo;

  constructor(repository) {
    this.#repo = repository;
  }

  lister({ categorie, q, prixMax, enStock, tri, ordre, page, taille }) {
    let produits = this.#repo.tous().filter(
      (p) =>
        (!categorie || p.categorie === categorie) &&
        (!q || p.nom.toLowerCase().includes(q.toLowerCase())) &&
        (prixMax === undefined || p.prix <= prixMax) &&
        (enStock === undefined || (p.stock > 0) === enStock),
    );
    const sens = ordre === 'asc' ? 1 : -1;
    produits = produits.toSorted((a, b) =>
      (typeof a[tri] === 'string' ? a[tri].localeCompare(b[tri]) : a[tri] - b[tri]) * sens,
    );
    const total = produits.length;
    return {
      elements: produits.slice((page - 1) * taille, page * taille),
      total,
      page,
      pages: Math.ceil(total / taille),
    };
  }

  obtenir(id) {
    const produit = this.#repo.parId(id);
    if (!produit) throw HttpError.introuvable(`Produit ${id} introuvable`);
    return produit;
  }

  creer(donnees) {
    if (this.#repo.parNom(donnees.nom)) throw HttpError.conflit(`Un produit "${donnees.nom}" existe déjà`);
    return this.#repo.creer(donnees);
  }

  modifier(id, changements) {
    this.obtenir(id);
    if (changements.nom) {
      const existant = this.#repo.parNom(changements.nom);
      if (existant && existant.id !== id) throw HttpError.conflit(`Un produit "${changements.nom}" existe déjà`);
    }
    return this.#repo.modifier(id, changements);
  }

  supprimer(id) {
    this.obtenir(id);
    this.#repo.supprimer(id);
  }

  statistiques() {
    const produits = this.#repo.tous();
    const parCategorie = Object.groupBy(produits, (p) => p.categorie);
    return {
      total: produits.length,
      valeurStock: Math.round(produits.reduce((s, p) => s + p.prix * p.stock, 0) * 100) / 100,
      ruptures: produits.filter((p) => p.stock === 0).length,
      parCategorie: Object.fromEntries(Object.entries(parCategorie).map(([c, l]) => [c, l.length])),
    };
  }
}
