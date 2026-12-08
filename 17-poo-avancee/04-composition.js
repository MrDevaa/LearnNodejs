// Lancer : node 17-poo-avancee/04-composition.js
//
// « Préférer la composition à l'héritage » (un principe classique de conception objet)
//   Héritage   : une Voiture EST UN Vehicule      (relation "is-a")
//   Composition: une Voiture A UN Moteur          (relation "has-a")

// --- ❌ Le problème de l'héritage : l'explosion de classes ---
// VoitureEssence, VoitureElectrique, VoitureEssenceAutomatique, VoitureElectriqueManuelle...
// Chaque nouvelle combinaison = une nouvelle classe.

// --- ✅ La composition : on assemble des composants interchangeables ---
class MoteurEssence {
  demarrer() { return 'Vroum 🔥'; }
  get autonomieKm() { return 700; }
}

class MoteurElectrique {
  demarrer() { return 'Bzzz ⚡'; }
  get autonomieKm() { return 450; }
}

class BoiteManuelle {
  passerVitesse(n) { return `Embrayage, vitesse ${n}`; }
}

class BoiteAutomatique {
  passerVitesse() { return 'La boîte s\'en occupe'; }
}

class GPS {
  itineraire(destination) { return `Itinéraire vers ${destination} calculé`; }
}

class Voiture {
  #moteur;
  #boite;
  #options;

  // Les composants sont INJECTÉS (injection de dépendances par le constructeur)
  constructor({ moteur, boite, options = [] }) {
    this.#moteur = moteur;
    this.#boite = boite;
    this.#options = options;
  }

  demarrer() {
    return this.#moteur.demarrer();
  }

  accelerer() {
    return this.#boite.passerVitesse(2);
  }

  // Délégation : la voiture délègue au composant
  get autonomie() {
    return this.#moteur.autonomieKm;
  }

  // On peut même changer de composant à l'exécution (impossible avec l'héritage)
  changerMoteur(moteur) {
    this.#moteur = moteur;
  }

  option(Classe) {
    return this.#options.find((o) => o instanceof Classe);
  }
}

const citadine = new Voiture({ moteur: new MoteurElectrique(), boite: new BoiteAutomatique() });
const sportive = new Voiture({ moteur: new MoteurEssence(), boite: new BoiteManuelle(), options: [new GPS()] });

console.log('Citadine :', citadine.demarrer(), '|', citadine.accelerer(), '|', citadine.autonomie, 'km');
console.log('Sportive :', sportive.demarrer(), '|', sportive.accelerer(), '|', sportive.autonomie, 'km');
console.log('GPS      :', sportive.option(GPS)?.itineraire('Lyon') ?? 'pas de GPS');
console.log('GPS citadine :', citadine.option(GPS)?.itineraire('Lyon') ?? 'pas de GPS');

citadine.changerMoteur(new MoteurEssence());
console.log('Citadine après changement de moteur :', citadine.demarrer());

// --- Le "piège" classique de l'héritage : Carré extends Rectangle (principe de Liskov) ---
class Rectangle {
  constructor(l, h) { this.l = l; this.h = h; }
  setLargeur(l) { this.l = l; }
  aire() { return this.l * this.h; }
}
class CarreHerite extends Rectangle {
  constructor(c) { super(c, c); }
  setLargeur(l) { this.l = l; this.h = l; } // doit garder un carré...
}
function agrandir(rect) {
  rect.setLargeur(10);
  return rect.aire(); // on s'attend à 10 × hauteur
}
console.log('\nRectangle(2,5) agrandi :', agrandir(new Rectangle(2, 5)), '(attendu 50 ✅)');
console.log('Carré(5) agrandi       :', agrandir(new CarreHerite(5)), '(attendu 50 ❌ -> l\'héritage était une mauvaise idée)');
