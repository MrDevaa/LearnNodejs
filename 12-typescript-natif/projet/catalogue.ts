import type { Produit, Filtre, Tri, Categorie } from './types.ts';

export class Catalogue {
  private produits = new Map<string, Produit>();

  ajouter(donnees: Omit<Produit, 'id'>): Produit {
    if (donnees.prix < 0) throw new RangeError('Prix négatif');
    const produit: Produit = { id: crypto.randomUUID().slice(0, 8), ...donnees };
    this.produits.set(produit.id, produit);
    return produit;
  }

  trouver(id: string): Produit | undefined {
    return this.produits.get(id);
  }

  rechercher(filtre: Filtre = {}, tri?: Tri): Produit[] {
    const resultat = [...this.produits.values()].filter((p) => {
      if (filtre.categorie && p.categorie !== filtre.categorie) return false;
      if (filtre.prixMax !== undefined && p.prix > filtre.prixMax) return false;
      if (filtre.enStock && p.stock === 0) return false;
      if (filtre.recherche) {
        const q = filtre.recherche.toLowerCase();
        return p.nom.toLowerCase().includes(q) || p.tags.some((t) => t.includes(q));
      }
      return true;
    });

    if (!tri) return resultat;
    const sens = tri.ordre === 'asc' ? 1 : -1;
    return resultat.toSorted((a, b) => {
      const va = a[tri.champ];
      const vb = b[tri.champ];
      return (typeof va === 'string' ? va.localeCompare(vb as string) : va - (vb as number)) * sens;
    });
  }

  valeurParCategorie(): Partial<Record<Categorie, number>> {
    const totaux: Partial<Record<Categorie, number>> = {};
    for (const p of this.produits.values()) {
      totaux[p.categorie] = (totaux[p.categorie] ?? 0) + p.prix * p.stock;
    }
    return totaux;
  }
}
