export const Categorie = {
  Informatique: 'INFORMATIQUE',
  Livre: 'LIVRE',
  Maison: 'MAISON',
} as const;
export type Categorie = (typeof Categorie)[keyof typeof Categorie];

export interface Produit {
  readonly id: string;
  nom: string;
  prix: number;
  categorie: Categorie;
  stock: number;
  tags: string[];
}

export interface Filtre {
  categorie?: Categorie;
  prixMax?: number;
  enStock?: boolean;
  recherche?: string;
}

export type Tri = { champ: 'prix' | 'nom' | 'stock'; ordre: 'asc' | 'desc' };
