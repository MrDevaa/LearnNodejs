// Les classes du domaine : Employe (classe mère), Developpeur, Manager.

export class Employe {
  static #prochainMatricule = 1000;

  #matricule;
  #nom;
  #salaireBase;
  #dateEmbauche;

  constructor(nom, salaireBase, dateEmbauche = new Date()) {
    if (salaireBase <= 0) throw new RangeError('Le salaire doit être positif');
    this.#matricule = Employe.#prochainMatricule++;
    this.#nom = nom;
    this.#salaireBase = salaireBase;
    this.#dateEmbauche = new Date(dateEmbauche);
  }

  get matricule() { return this.#matricule; }
  get nom() { return this.#nom; }
  get salaireBase() { return this.#salaireBase; }

  get anciennete() {
    const ms = Date.now() - this.#dateEmbauche.getTime();
    return Math.floor(ms / (365.25 * 24 * 3600 * 1000));
  }

  // Méthode destinée à être redéfinie par les sous-classes
  prime() {
    return this.#salaireBase * 0.01 * this.anciennete; // 1 % par année d'ancienneté
  }

  salaireAnnuel() {
    return this.#salaireBase * 12 + this.prime();
  }

  augmenter(pourcentage) {
    if (pourcentage <= 0 || pourcentage > 20) throw new RangeError('Augmentation entre 0 et 20 %');
    this.#salaireBase = Math.round(this.#salaireBase * (1 + pourcentage / 100));
  }

  get poste() {
    return 'Employé';
  }

  toString() {
    return `[${this.#matricule}] ${this.#nom} – ${this.poste}`;
  }
}

export class Developpeur extends Employe {
  #langages;

  constructor(nom, salaireBase, langages = [], dateEmbauche) {
    super(nom, salaireBase, dateEmbauche);
    this.#langages = new Set(langages);
  }

  get langages() {
    return [...this.#langages];
  }

  apprendre(langage) {
    this.#langages.add(langage);
    return this;
  }

  // Redéfinition : prime de base + 500 € par langage maîtrisé
  prime() {
    return super.prime() + this.#langages.size * 500;
  }

  get poste() {
    return `Développeur (${this.langages.join(', ')})`;
  }
}

export class Manager extends Employe {
  #equipe = new Set();

  ajouterMembre(employe) {
    if (employe === this) throw new Error('Un manager ne peut pas se gérer lui-même');
    if (!(employe instanceof Employe)) throw new TypeError('Seul un Employe peut rejoindre une équipe');
    this.#equipe.add(employe);
    return this;
  }

  get equipe() {
    return [...this.#equipe];
  }

  // Redéfinition : prime de base + 10 % du salaire mensuel par membre de l'équipe
  prime() {
    return super.prime() + this.#equipe.size * this.salaireBase * 0.1;
  }

  get poste() {
    return `Manager (équipe de ${this.#equipe.size})`;
  }
}
