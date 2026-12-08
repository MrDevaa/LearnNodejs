// Lancer : node 16-poo-bases/05-heritage.js

class Animal {
  #nom;

  constructor(nom) {
    this.#nom = nom;
  }

  get nom() {
    return this.#nom;
  }

  manger() {
    return `${this.#nom} mange`;
  }

  crier() {
    return `${this.#nom} fait un bruit`;
  }

  toString() {
    return `${this.constructor.name}(${this.#nom})`;
  }
}

class Chien extends Animal {
  #race;

  constructor(nom, race) {
    super(nom); // OBLIGATOIRE avant d'utiliser this 
    this.#race = race;
  }

  // Redéfinition (override)
  crier() {
    return `${this.nom} aboie : Wouf !`;
  }

  // Nouvelle méthode propre à Chien
  rapporter() {
    return `${this.nom} le ${this.#race} rapporte la balle`;
  }
}

class Chat extends Animal {
  crier() {
    return `${this.nom} miaule`;
  }

  // Appeler la méthode du parent avec super.methode()
  manger() {
    return `${super.manger()} délicatement 🐟`;
  }
}

// Héritage sur plusieurs niveaux
class ChiotGuide extends Chien {
  constructor(nom) {
    super(nom, 'Labrador');
  }
  crier() {
    return `${super.crier()} (doucement)`;
  }
}

const animaux = [new Animal('Bestiole'), new Chien('Rex', 'Berger'), new Chat('Félix'), new ChiotGuide('Max')];

for (const a of animaux) {
  console.log(`${a} -> ${a.crier()} | ${a.manger()}`);
}

const rex = animaux[1];
console.log('\n' + rex.rapporter());

// instanceof suit toute la chaîne d'héritage
const max = animaux[3];
console.log('\nmax instanceof ChiotGuide ?', max instanceof ChiotGuide);
console.log('max instanceof Chien ?     ', max instanceof Chien);
console.log('max instanceof Animal ?    ', max instanceof Animal);
console.log('max instanceof Chat ?      ', max instanceof Chat);

// La chaîne de prototypes (ce que fait extends sous le capot)
const chaine = [];
for (let p = Object.getPrototypeOf(max); p; p = Object.getPrototypeOf(p)) chaine.push(p.constructor.name);
console.log('Chaîne :', chaine.join(' -> '));

// Hériter d'une classe native
class ErreurValidation extends Error {
  constructor(champ, message) {
    super(message);
    this.name = 'ErreurValidation';
    this.champ = champ;
  }
}
const e = new ErreurValidation('email', 'Email invalide');
console.log(`\n${e.name} sur "${e.champ}" : ${e.message} | instanceof Error : ${e instanceof Error}`);

class Pile extends Array {
  sommet() {
    return this.at(-1);
  }
}
const pile = Pile.of(1, 2, 3);
console.log('Pile hérite d\'Array : sommet =', pile.sommet(), '| longueur =', pile.length);
