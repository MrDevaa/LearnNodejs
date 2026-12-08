// Lancer : node 17-poo-avancee/01-abstraction.js

/**
 * Classe ABSTRAITE : on ne peut pas l'instancier directement.
 * Les sous-classes DOIVENT implémenter aire() et perimetre().
 */
class Forme {
  #nom;

  constructor(nom) {
    // new.target = la classe réellement instanciée avec "new"
    if (new.target === Forme) {
      throw new TypeError('Forme est abstraite : instancie Cercle, Rectangle...');
    }
    // Vérifier que les méthodes abstraites sont implémentées (dès la construction)
    for (const methode of ['aire', 'perimetre']) {
      if (this[methode] === Forme.prototype[methode]) {
        throw new TypeError(`${new.target.name} doit implémenter ${methode}()`);
      }
    }
    this.#nom = nom;
  }

  get nom() {
    return this.#nom;
  }

  // Méthodes ABSTRAITES : à redéfinir obligatoirement
  aire() {
    throw new Error('Méthode abstraite');
  }

  perimetre() {
    throw new Error('Méthode abstraite');
  }

  // Méthode CONCRÈTE qui utilise les méthodes abstraites = pattern "Template Method"
  decrire() {
    return `${this.#nom} : aire = ${this.aire().toFixed(2)}, périmètre = ${this.perimetre().toFixed(2)}`;
  }
}

class Cercle extends Forme {
  #rayon;
  constructor(rayon) {
    super('Cercle');
    this.#rayon = rayon;
  }
  aire() {
    return Math.PI * this.#rayon ** 2;
  }
  perimetre() {
    return 2 * Math.PI * this.#rayon;
  }
}

class Rectangle extends Forme {
  constructor(largeur, hauteur, nom = 'Rectangle') {
    super(nom);
    this.largeur = largeur;
    this.hauteur = hauteur;
  }
  aire() {
    return this.largeur * this.hauteur;
  }
  perimetre() {
    return 2 * (this.largeur + this.hauteur);
  }
}

/** Classe FINALE : interdit l'héritage  */
class Carre extends Rectangle {
  constructor(cote) {
    if (new.target !== Carre) throw new TypeError('Carre est final : on ne peut pas en hériter');
    super(cote, cote, 'Carré');
  }
}

// Une sous-classe qui "oublie" d'implémenter une méthode abstraite
class Triangle extends Forme {
  constructor() {
    super('Triangle');
  }
  aire() {
    return 0;
  }
  // perimetre() manquant !
}

const formes = [new Cercle(2), new Rectangle(3, 4), new Carre(5)];
formes.forEach((f) => console.log(f.decrire()));

for (const essai of [
  () => new Forme('x'),
  () => new Triangle(),
  () => new (class SuperCarre extends Carre {})(3),
]) {
  try {
    essai();
  } catch (err) {
    console.log(`❌ ${err.message}`);
  }
}
