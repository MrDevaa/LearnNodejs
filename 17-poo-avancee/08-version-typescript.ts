// Lancer : node 17-poo-avancee/08-version-typescript.ts
//
// TypeScript ajoute à la POO JavaScript : interface, implements, abstract,
// public/private/protected et génériques.
// (Node efface les types à l'exécution ; l'éditeur, lui, vérifie tout.)

// --- Interfaces ---
interface Identifiable {
  readonly id: string;
}

interface Comparable<T> {
  compareTo(autre: T): number;
}

interface Affichable {
  afficher(): string;
}

// --- Classe abstraite qui implémente plusieurs interfaces ---
abstract class Produit implements Identifiable, Comparable<Produit>, Affichable {
  readonly id: string;
  protected readonly nom: string; // protected : accessible dans les sous-classes
  private prixHt: number;

  constructor(nom: string, prixHt: number) {
    this.id = crypto.randomUUID().slice(0, 8);
    this.nom = nom;
    this.prixHt = prixHt;
  }

  protected abstract tauxTva(): number; // méthode abstraite

  get prixTtc(): number {
    return Math.round(this.prixHt * (1 + this.tauxTva()) * 100) / 100;
  }

  compareTo(autre: Produit): number {
    return this.prixTtc - autre.prixTtc;
  }

  afficher(): string {
    return `${this.nom} : ${this.prixTtc} € TTC (TVA ${this.tauxTva() * 100} %)`;
  }
}

class Livre extends Produit {
  protected tauxTva(): number {
    return 0.055;
  }
}

class Electronique extends Produit {
  private garantieAns: number;

  constructor(nom: string, prixHt: number, garantieAns: number) {
    super(nom, prixHt);
    this.garantieAns = garantieAns;
  }

  protected tauxTva(): number {
    return 0.2;
  }

  override afficher(): string {
    return `${super.afficher()} – garantie ${this.garantieAns} an(s)`;
  }
}

// --- Classe générique avec contrainte : T doit être Identifiable ET Comparable ---
class Repository<T extends Identifiable & Comparable<T>> {
  private elements = new Map<string, T>();

  sauvegarder(element: T): T {
    this.elements.set(element.id, element);
    return element;
  }

  trouverParId(id: string): T | undefined {
    return this.elements.get(id);
  }

  trouverTousTries(): T[] {
    return [...this.elements.values()].sort((a, b) => a.compareTo(b));
  }
}

// --- Exception personnalisée typée ---
class ProduitIntrouvableException extends Error {
  readonly id: string;
  constructor(id: string) {
    super(`Produit ${id} introuvable`);
    this.name = 'ProduitIntrouvableException';
    this.id = id;
  }
}

// --- Utilisation ---
const repo = new Repository<Produit>();
repo.sauvegarder(new Electronique('Casque', 80, 2));
const livre = repo.sauvegarder(new Livre('Eloquent JavaScript', 42));
repo.sauvegarder(new Livre('Clean Code', 30));

for (const p of repo.trouverTousTries()) console.log(p.afficher());

function trouverOuEchouer(id: string): Produit {
  const p = repo.trouverParId(id);
  if (!p) throw new ProduitIntrouvableException(id);
  return p;
}

console.log('\nTrouvé :', trouverOuEchouer(livre.id).afficher());
try {
  trouverOuEchouer('inexistant');
} catch (e) {
  if (e instanceof ProduitIntrouvableException) console.log(`❌ ${e.name} : ${e.message}`);
}

// new Produit('x', 1);        // ❌ erreur éditeur : classe abstraite
// livre.prixHt;               // ❌ erreur éditeur : private
// repo.sauvegarder({ id: 'x' }); // ❌ erreur éditeur : n'implémente pas Comparable
