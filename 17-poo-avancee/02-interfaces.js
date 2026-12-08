// Lancer : node 17-poo-avancee/02-interfaces.js
//
// JavaScript n'a pas de mot-clé "interface". Trois approches :
//   1. Duck typing  : "si ça marche comme un canard et cancane comme un canard..."
//   2. Contrat vérifié à l'exécution (ci-dessous : la classe Interface)
//   3. Mixins       : pour "implémenter" plusieurs comportements avec du code partagé
// (Et TypeScript offre de vraies interfaces : voir 08-version-typescript.ts)

// --- 1) Duck typing : on ne vérifie pas le type, juste la présence de la méthode ---
function faireVoler(objet) {
  if (typeof objet.voler !== 'function') throw new TypeError('Cet objet ne sait pas voler');
  return objet.voler();
}
const oiseau = { voler: () => 'L\'oiseau bat des ailes' };
const avion = { voler: () => 'L\'avion décolle' };
console.log(faireVoler(oiseau), '|', faireVoler(avion));

// --- 2) Une petite classe "Interface" qui vérifie un contrat ---
class Interface {
  constructor(nom, ...methodes) {
    this.nom = nom;
    this.methodes = methodes;
  }

  /** Vérifie qu'un objet respecte le contrat (sinon lève une erreur) */
  verifier(objet) {
    const manquantes = this.methodes.filter((m) => typeof objet?.[m] !== 'function');
    if (manquantes.length) {
      throw new TypeError(`${objet?.constructor?.name} n'implémente pas ${this.nom} : manque ${manquantes.join(', ')}`);
    }
    return objet;
  }

  /** Permet d'écrire : objet instanceof Comparable */
  [Symbol.hasInstance](objet) {
    return this.methodes.every((m) => typeof objet?.[m] === 'function');
  }
}

const Payable = new Interface('Payable', 'payer', 'rembourser');
const Imprimable = new Interface('Imprimable', 'imprimer');

class CarteBancaire {
  payer(montant) { return `💳 ${montant} € payés par carte`; }
  rembourser(montant) { return `💳 ${montant} € remboursés sur la carte`; }
  imprimer() { return 'Ticket carte bancaire'; }
}

class Paypal {
  payer(montant) { return `🅿️ ${montant} € payés via PayPal`; }
  rembourser(montant) { return `🅿️ ${montant} € remboursés sur PayPal`; }
}

class BonCadeau {
  payer(montant) { return `🎁 ${montant} € payés avec un bon`; }
  // rembourser manquant : un bon cadeau n'est pas remboursable
}

// Le code client dépend de l'INTERFACE, pas des classes concrètes
function encaisser(moyen, montant) {
  Payable.verifier(moyen);
  return moyen.payer(montant);
}

for (const moyen of [new CarteBancaire(), new Paypal(), new BonCadeau()]) {
  try {
    console.log(encaisser(moyen, 50));
  } catch (err) {
    console.log('❌', err.message);
  }
}

const carte = new CarteBancaire();
console.log('\ncarte instanceof Payable    ?', carte instanceof Payable);
console.log('carte instanceof Imprimable ?', carte instanceof Imprimable);
console.log('paypal instanceof Imprimable?', new Paypal() instanceof Imprimable);

// --- 3) Mixins : combiner plusieurs comportements (Volant + Nageant) avec leur code
const Volant = (Base) =>
  class extends Base {
    voler() { return `${this.nom} vole`; }
  };

const Nageant = (Base) =>
  class extends Base {
    nager() { return `${this.nom} nage`; }
  };

class Animal {
  constructor(nom) { this.nom = nom; }
}

class Canard extends Nageant(Volant(Animal)) {
  cancaner() { return `${this.nom} : Coin coin !`; }
}

const donald = new Canard('Donald');
console.log(`\n${donald.voler()}, ${donald.nager()}, ${donald.cancaner()}`);
console.log('donald instanceof Animal ?', donald instanceof Animal);
