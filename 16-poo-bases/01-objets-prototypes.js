// Lancer : node 16-poo-bases/01-objets-prototypes.js
// Avant les classes : comprendre les objets et les prototypes de JavaScript.

// --- 1) Objet littéral : un objet créé directement, sans classe ---
const chat = {
  nom: 'Félix',
  age: 3,
  miauler() {
    return `${this.nom} dit miaou`; // this = l'objet sur lequel on appelle la méthode
  },
};
console.log(chat.miauler());
chat.couleur = 'noir'; // on peut ajouter des propriétés à la volée
delete chat.age;
console.log(chat);

// --- 2) Le piège de "this" ---
const methodeSeule = chat.miauler;
try {
  console.log(methodeSeule()); // this est undefined en mode strict (ESM) !
} catch (err) {
  console.log('Piège de this :', err.message);
}
console.log('Avec bind :', chat.miauler.bind(chat)());

// Les fonctions fléchées n'ont PAS leur propre this : elles prennent celui du contexte
const minuteur = {
  secondes: 0,
  demarrer() {
    const id = setInterval(() => {
      this.secondes++; // this = minuteur grâce à la fonction fléchée
      if (this.secondes === 2) {
        clearInterval(id);
        console.log('Minuteur : 2 ticks (this conservé par la fonction fléchée)');
      }
    }, 10);
  },
};
minuteur.demarrer();

// --- 3) Les prototypes : le vrai mécanisme d'héritage de JavaScript ---
// Chaque objet a un lien caché vers un autre objet : son prototype.
// Si une propriété n'est pas trouvée sur l'objet, JS la cherche dans le prototype, etc.
const animal = {
  respirer() {
    return `${this.nom} respire`;
  },
};
const chien = Object.create(animal); // chien a pour prototype animal
chien.nom = 'Rex';
console.log(chien.respirer()); // trouvé dans le prototype
console.log('Prototype de chien === animal ?', Object.getPrototypeOf(chien) === animal);

// --- 4) L'ancienne façon d'écrire une "classe" (avant 2015) ---
function Personne(nom) {
  this.nom = nom;
}
Personne.prototype.saluer = function () {
  return `Bonjour, je suis ${this.nom}`;
};
const p = new Personne('Ana');
console.log(p.saluer());

// --- 5) La syntaxe class fait EXACTEMENT la même chose, en plus lisible ---
class PersonneModerne {
  constructor(nom) {
    this.nom = nom;
  }
  saluer() {
    return `Bonjour, je suis ${this.nom}`;
  }
}
console.log(typeof PersonneModerne); // 'function' : une classe EST une fonction
console.log('saluer est sur le prototype ?', Object.hasOwn(PersonneModerne.prototype, 'saluer'));
