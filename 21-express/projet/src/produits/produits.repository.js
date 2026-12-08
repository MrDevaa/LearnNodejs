// Repository en mémoire (on pourrait le remplacer par SQLite ou un ORM, voir module 24,
// sans toucher au service ni au contrôleur).

export class ProduitsRepository {
  #produits = new Map();
  #prochainId = 1;

  constructor(produitsInitiaux = []) {
    for (const p of produitsInitiaux) this.creer(p);
  }

  tous() {
    return [...this.#produits.values()];
  }

  parId(id) {
    return this.#produits.get(id) ?? null;
  }

  parNom(nom) {
    return this.tous().find((p) => p.nom.toLowerCase() === nom.toLowerCase()) ?? null;
  }

  creer(donnees) {
    const maintenant = new Date().toISOString();
    const produit = { id: this.#prochainId++, ...donnees, creeLe: maintenant, modifieLe: maintenant };
    this.#produits.set(produit.id, produit);
    return produit;
  }

  modifier(id, changements) {
    const produit = this.#produits.get(id);
    Object.assign(produit, changements, { modifieLe: new Date().toISOString() });
    return produit;
  }

  supprimer(id) {
    return this.#produits.delete(id);
  }
}
