// Lancer : node 16-poo-bases/04-static.js
// Les membres "static" appartiennent à la CLASSE, pas aux instances.

class Utilisateur {
  // Champ statique public
  static ROLES = Object.freeze(['admin', 'editeur', 'lecteur']);
  // Champ statique privé
  static #prochainId = 1;
  static #instances = new Map();

  // Bloc statique : exécuté une fois au chargement de la classe
  static {
    console.log('🔧 Bloc statique : classe Utilisateur initialisée');
  }

  #id;
  constructor(nom, role = 'lecteur') {
    if (!Utilisateur.ROLES.includes(role)) throw new Error(`Rôle inconnu : ${role}`);
    this.#id = Utilisateur.#prochainId++;
    this.nom = nom;
    this.role = role;
    Utilisateur.#instances.set(this.#id, this);
  }

  get id() {
    return this.#id;
  }

  // Méthodes statiques "fabriques" : plusieurs façons de créer un objet (JS n'a qu'un constructeur)
  static admin(nom) {
    return new Utilisateur(nom, 'admin');
  }

  static depuisJson(json) {
    const { nom, role } = JSON.parse(json);
    return new Utilisateur(nom, role);
  }

  static trouverParId(id) {
    return Utilisateur.#instances.get(id) ?? null;
  }

  static get nombre() {
    return Utilisateur.#instances.size;
  }
}

const ana = Utilisateur.admin('Ana');
const bob = new Utilisateur('Bob');
const chloe = Utilisateur.depuisJson('{"nom":"Chloé","role":"editeur"}');

console.log([ana, bob, chloe].map((u) => `#${u.id} ${u.nom} (${u.role})`));
console.log('Nombre d\'utilisateurs :', Utilisateur.nombre);
console.log('Trouver #2 :', Utilisateur.trouverParId(2)?.nom);
console.log('Rôles :', Utilisateur.ROLES);
console.log('Accessible depuis une instance ?', ana.ROLES); // undefined : static = classe uniquement

// --- Une classe utilitaire 100 % statique (comme l'objet Math) ---
class MathUtils {
  constructor() {
    throw new Error('MathUtils ne s\'instancie pas');
  }
  static clamp(valeur, min, max) {
    return Math.min(max, Math.max(min, valeur));
  }
  static moyenne(...nombres) {
    return nombres.reduce((a, b) => a + b, 0) / nombres.length;
  }
}
console.log('clamp(150, 0, 100) :', MathUtils.clamp(150, 0, 100));
console.log('moyenne(1,2,3,4)   :', MathUtils.moyenne(1, 2, 3, 4));
try {
  new MathUtils();
} catch (err) {
  console.log('❌', err.message);
}

// En JavaScript, un simple module avec des fonctions exportées est souvent plus idiomatique
// qu'une classe 100 % statique : export function clamp(...) {}
