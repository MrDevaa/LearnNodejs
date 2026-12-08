// PROJET 16 : Gestion des employés d'une entreprise
// Lancer : node 16-poo-bases/projet/app.js
//
// Structure :
//   employes.js   -> Employe (mère), Developpeur, Manager (héritage + redéfinition de prime())
//   entreprise.js -> Entreprise (composition : contient des employés, itérable)
//   app.js        -> scénario
//
// Notions : classes, #privé, getters, static, héritage, super, polymorphisme, Symbol.iterator

import { Employe, Developpeur, Manager } from './employes.js';
import { Entreprise } from './entreprise.js';

const euros = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });

const ana = new Developpeur('Ana', 3500, ['JavaScript', 'Node.js'], '2020-03-01');
const bob = new Developpeur('Bob', 3200, ['TypeScript'], '2023-09-15');
const chloe = new Employe('Chloé', 2400, '2018-01-10');
const david = new Manager('David', 4800, '2015-06-01');

david.ajouterMembre(ana).ajouterMembre(bob);
bob.apprendre('SQL').apprendre('Node.js');

const boite = new Entreprise('NodeCorp').embaucher(ana, bob, chloe, david);
console.log(`🏢 ${boite}\n`);

// Itération grâce à Symbol.iterator
for (const e of boite) {
  console.log(`${e}`);
  console.log(`   ancienneté ${e.anciennete} an(s) | prime ${euros.format(e.prime())} | annuel ${euros.format(e.salaireAnnuel())}`);
}

console.log('\n📊 Classement par salaire annuel :');
console.table(boite.classementParSalaire().map((e) => ({
  matricule: e.matricule, nom: e.nom, classe: e.constructor.name, annuel: euros.format(e.salaireAnnuel()),
})));

console.log('Masse salariale :', euros.format(boite.masseSalariale));
console.log('Répartition :', Object.fromEntries(Object.entries(boite.parPoste()).map(([k, v]) => [k, v.length])));

// Augmentation + gestion d'erreurs
chloe.augmenter(5);
console.log(`\n📈 Chloé augmentée : ${euros.format(chloe.salaireBase)} / mois`);
for (const essai of [() => chloe.augmenter(50), () => david.ajouterMembre(david), () => boite.embaucher({ nom: 'Faux' })]) {
  try {
    essai();
  } catch (err) {
    console.log(`❌ ${err.message}`);
  }
}
