// Lancer : node 17-poo-avancee/06-enum-equals-collections.js

// ============ 1) ENUM ============
// Version simple : objet gelé
const Statut = Object.freeze({ EN_ATTENTE: 'EN_ATTENTE', PAYEE: 'PAYEE', EXPEDIEE: 'EXPEDIEE' });
console.log('Enum simple :', Object.values(Statut));

// Version "riche" (avec propriétés et méthodes)
class Planete {
  static MERCURE = new Planete('Mercure', 3.303e23, 2.4397e6);
  static TERRE = new Planete('Terre', 5.976e24, 6.37814e6);
  static JUPITER = new Planete('Jupiter', 1.9e27, 7.1492e7);

  static #G = 6.673e-11;

  static values() {
    return Object.values(Planete).filter((v) => v instanceof Planete);
  }

  static valueOf(nom) {
    const p = Planete.values().find((v) => v.nom.toUpperCase() === nom.toUpperCase());
    if (!p) throw new Error(`Planète inconnue : ${nom}`);
    return p;
  }

  constructor(nom, masse, rayon) {
    this.nom = nom;
    this.masse = masse;
    this.rayon = rayon;
    Object.freeze(this);
  }

  gravite() {
    return (Planete.#G * this.masse) / this.rayon ** 2;
  }

  toString() {
    return this.nom;
  }
}

for (const p of Planete.values()) {
  console.log(`${p} : gravité ${p.gravite().toFixed(2)} m/s² -> 70 kg pèsent ${((70 * p.gravite()) / 9.81).toFixed(1)} kg`);
}
console.log('valueOf("terre") === TERRE ?', Planete.valueOf('terre') === Planete.TERRE);

// ============ 2) equals / hashCode ============
class Point {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    Object.freeze(this);
  }
  equals(autre) {
    return autre instanceof Point && autre.x === this.x && autre.y === this.y;
  }
  // Une "clé" stable pour utiliser les objets comme clés de Map (équivalent de hashCode)
  get cle() {
    return `${this.x},${this.y}`;
  }
}
const a = new Point(1, 2);
const b = new Point(1, 2);
console.log('\na === b ?', a === b, '| a.equals(b) ?', a.equals(b));

// ⚠ Map et Set comparent les OBJETS par référence (pas de hashCode en JS)
console.log('new Set([a, b]).size =', new Set([a, b]).size, '(2 : références différentes)');
const parCle = new Map([[a.cle, a], [b.cle, b]]);
console.log('Map par clé, taille =', parCle.size, '(1 ✅)');

// ============ 3) Comparer et trier des objets ============
class Etudiant {
  constructor(nom, note) {
    this.nom = nom;
    this.note = note;
  }
  // Ordre "naturel" de la classe
  compareTo(autre) {
    return this.note - autre.note;
  }
  // Fonctions de comparaison réutilisables
  static parNom = (a, b) => a.nom.localeCompare(b.nom);
  static parNoteDesc = (a, b) => b.note - a.note;
}

const classe = [new Etudiant('Chloé', 15), new Etudiant('Ana', 18), new Etudiant('Bob', 12), new Etudiant('David', 15)];
console.log('\nOrdre naturel :', classe.toSorted((x, y) => x.compareTo(y)).map((e) => e.nom));
console.log('Par nom       :', classe.toSorted(Etudiant.parNom).map((e) => e.nom));
// Tri multi-critères : si égalité (0), on passe au critère suivant avec ||
const parNoteDescPuisNom = (x, y) => Etudiant.parNoteDesc(x, y) || Etudiant.parNom(x, y);
console.log('Note ↓ puis nom :', classe.toSorted(parNoteDescPuisNom).map((e) => `${e.nom}(${e.note})`));

// ============ 4) Iterable ============
class Intervalle {
  constructor(debut, fin, pas = 1) {
    Object.assign(this, { debut, fin, pas });
  }
  // Symbol.iterator : permet for...of, spread [...], Array.from
  *[Symbol.iterator]() {
    for (let i = this.debut; i <= this.fin; i += this.pas) yield i;
  }
}
console.log('\nIntervalle(0, 10, 2) :', [...new Intervalle(0, 10, 2)]);

// ============ 5) Collections : Array, Map, Set et leurs méthodes ============
const ventes = [
  { produit: 'Clavier', categorie: 'info', montant: 50 },
  { produit: 'Livre', categorie: 'culture', montant: 20 },
  { produit: 'Souris', categorie: 'info', montant: 25 },
  { produit: 'BD', categorie: 'culture', montant: 15 },
];

// Chaîner filter / map / reduce
const totalInfo = ventes.filter((v) => v.categorie === 'info').map((v) => v.montant).reduce((s, m) => s + m, 0);
console.log('\nTotal info :', totalInfo);

// Regrouper par catégorie
console.log('groupBy :', Object.fromEntries(
  Object.entries(Object.groupBy(ventes, (v) => v.categorie)).map(([k, v]) => [k, v.map((x) => x.produit)]),
));

// Iterator helpers (évaluation paresseuse : seulement ce qui est nécessaire)
// Un intervalle INFINI : possible car rien n'est calculé avant toArray()
const infini = new Intervalle(1, Infinity)[Symbol.iterator]();
console.log('Iterator.map/filter/take :', infini.map((n) => n * n).filter((n) => n % 2 === 1).take(5).toArray());
