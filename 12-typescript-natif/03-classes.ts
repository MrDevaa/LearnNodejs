// Lancer : node 12-typescript-natif/03-classes.ts
// Avec TypeScript, les classes deviennent typées : modificateurs, abstract, implements.

interface Affichable {
  afficher(): string;
}

abstract class Vehicule implements Affichable {
  // Modificateurs d'accès (vérifiés par l'éditeur uniquement)
  protected readonly marque: string;
  private kilometrage: number = 0;
  static nombreCrees: number = 0;

  // ⚠ "constructor(private marque: string)" n'est PAS supporté par le type stripping :
  // on déclare les champs puis on les assigne.
  constructor(marque: string) {
    this.marque = marque;
    Vehicule.nombreCrees++;
  }

  rouler(km: number): void {
    if (km <= 0) throw new RangeError('km doit être positif');
    this.kilometrage += km;
  }

  get km(): number {
    return this.kilometrage;
  }

  abstract nombreRoues(): number; // à implémenter dans les sous-classes

  afficher(): string {
    return `${this.constructor.name} ${this.marque} (${this.nombreRoues()} roues, ${this.km} km)`;
  }
}

class Voiture extends Vehicule {
  nombreRoues(): number {
    return 4;
  }
}

class Moto extends Vehicule {
  #casqueFourni: boolean; // champ privé JavaScript : vraiment privé à l'exécution

  constructor(marque: string, casqueFourni: boolean) {
    super(marque);
    this.#casqueFourni = casqueFourni;
  }

  nombreRoues(): number {
    return 2;
  }

  override afficher(): string {
    return `${super.afficher()}${this.#casqueFourni ? ' + casque' : ''}`;
  }
}

// Classe générique
class Garage<T extends Vehicule> {
  private vehicules: T[] = [];

  garer(v: T): this {
    this.vehicules.push(v);
    return this;
  }

  inventaire(): string[] {
    return this.vehicules.map((v) => v.afficher());
  }
}

const garage = new Garage<Vehicule>();
const clio = new Voiture('Renault');
clio.rouler(120);
garage.garer(clio).garer(new Moto('Yamaha', true));

console.log(garage.inventaire());
console.log('Véhicules créés :', Vehicule.nombreCrees);
// new Vehicule('X'); // ❌ classe abstraite (erreur éditeur)
