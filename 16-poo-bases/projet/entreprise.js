import { Employe } from './employes.js';

export class Entreprise {
  #nom;
  #employes = new Map(); // matricule -> Employe

  constructor(nom) {
    this.#nom = nom;
  }

  embaucher(...employes) {
    for (const e of employes) {
      if (!(e instanceof Employe)) throw new TypeError(`${JSON.stringify(e)} n'est pas un Employe`);
      this.#employes.set(e.matricule, e);
    }
    return this;
  }

  licencier(matricule) {
    return this.#employes.delete(matricule);
  }

  trouver(matricule) {
    return this.#employes.get(matricule);
  }

  // Polymorphisme : on appelle salaireAnnuel() sans savoir si c'est un Developpeur ou un Manager
  get masseSalariale() {
    let total = 0;
    for (const e of this.#employes.values()) total += e.salaireAnnuel();
    return total;
  }

  parPoste() {
    return Object.groupBy(this.#employes.values(), (e) => e.constructor.name);
  }

  classementParSalaire() {
    return [...this.#employes.values()].toSorted((a, b) => b.salaireAnnuel() - a.salaireAnnuel());
  }

  // Rend l'objet itérable avec for...of grâce à Symbol.iterator
  *[Symbol.iterator]() {
    yield* this.#employes.values();
  }

  toString() {
    return `${this.#nom} (${this.#employes.size} employés)`;
  }
}
