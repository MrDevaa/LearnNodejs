// Lancer : node 16-poo-bases/02-classes.js

class Voiture {
  // Déclaration des champs publics (avec valeur par défaut)
  marque;
  modele;
  vitesse = 0;

  // Le constructeur : appelé par "new". Un seul constructeur par classe en JS.
  constructor(marque, modele, couleur = 'blanche') {
    this.marque = marque;
    this.modele = modele;
    this.couleur = couleur; // on peut aussi créer un champ directement ici
  }

  // Méthodes d'instance
  accelerer(kmh) {
    this.vitesse += kmh;
    return this; // renvoyer this permet le chaînage : v.accelerer(10).freiner(5)
  }

  freiner(kmh) {
    this.vitesse = Math.max(0, this.vitesse - kmh);
    return this;
  }

  decrire() {
    return `${this.marque} ${this.modele} ${this.couleur} roulant à ${this.vitesse} km/h`;
  }

  // toString() : utilisée automatiquement dans les template literals
  toString() {
    return `Voiture(${this.marque} ${this.modele})`;
  }
}

// Instancier
const clio = new Voiture('Renault', 'Clio', 'rouge');
const model3 = new Voiture('Tesla', 'Model 3'); // couleur par défaut

clio.accelerer(50).accelerer(30).freiner(20);
console.log(clio.decrire());
console.log(model3.decrire());
console.log(`toString : ${clio}`);

// Chaque instance a ses propres données, mais partage les méthodes (via le prototype)
console.log('Même méthode partagée ?', clio.accelerer === model3.accelerer);
console.log('clio instanceof Voiture ?', clio instanceof Voiture);
console.log('Nom de la classe :', clio.constructor.name);

// Pas de surcharge en JS : on simule avec des paramètres optionnels / un objet d'options
class Point {
  constructor({ x = 0, y = 0 } = {}) {
    this.x = x;
    this.y = y;
  }
  distance(autre = new Point()) {
    return Math.hypot(this.x - autre.x, this.y - autre.y);
  }
}
const a = new Point({ x: 3, y: 4 });
console.log('Distance à l\'origine :', a.distance());
console.log('Distance à (6,8)      :', a.distance(new Point({ x: 6, y: 8 })));

// Égalité : === compare les RÉFÉRENCES pour les objets, pas leur contenu
const p1 = new Point({ x: 1, y: 1 });
const p2 = new Point({ x: 1, y: 1 });
console.log('p1 === p2 ?', p1 === p2, '(références différentes, il faudrait une méthode equals)');
