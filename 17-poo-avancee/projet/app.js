// PROJET 17 : Système bancaire orienté objet
// Lancer : node 17-poo-avancee/projet/app.js
// Tests  : node --test 17-poo-avancee/projet/
//
//   exceptions.js  -> hiérarchie d'exceptions métier
//   transaction.js -> Transaction immuable + "enum" TypeTransaction
//   compte.js      -> classe ABSTRAITE Compte (template method + hooks)
//   comptes.js     -> CompteCourant, CompteEpargne, CompteJeune (héritage + polymorphisme)
//   banque.js      -> Banque (composition, factory, virement atomique, événements)

import { styleText } from 'node:util';
import { Banque } from './banque.js';
import { ErreurBancaire } from './exceptions.js';

const banque = new Banque('NodeBank');

// Observer : on réagit aux événements de la banque
banque.on('compte-ouvert', (c) => console.log(styleText('green', `🆕 Ouverture : ${c}`)));
banque.on('virement', ({ source, cible, montant }) =>
  console.log(styleText('cyan', `💸 Virement de ${montant} € : ${source.titulaire} → ${cible.titulaire}`)),
);
banque.on('alerte-decouvert', (c) => console.log(styleText('yellow', `⚠️  ${c.titulaire} est à découvert (${c.solde} €)`)));

// Factory
const anaCourant = banque.ouvrirCompte('courant', 'Ana', 300);
const anaEpargne = banque.ouvrirCompte('epargne', 'Ana', 0.04);
const bobCourant = banque.ouvrirCompte('courant', 'Bob');
const leaJeune = banque.ouvrirCompte('jeune', 'Léa');
console.log();

banque.deposer(anaCourant.numero, 1500, 'salaire');
banque.deposer(anaEpargne.numero, 10000, 'épargne initiale');
banque.deposer(bobCourant.numero, 200);
banque.deposer(leaJeune.numero, 50, 'argent de poche');

banque.virement(anaCourant.numero, bobCourant.numero, 250, 'remboursement resto');
banque.virement(anaEpargne.numero, anaCourant.numero, 1000, 'projet vacances');
banque.retirer(bobCourant.numero, 500, 'courses'); // passe à découvert

// Frais : à partir du 4e retrait sur un compte courant
for (let i = 1; i <= 4; i++) banque.retirer(anaCourant.numero, 20, `retrait DAB n°${i}`);

console.log(`\n🏦 Intérêts versés en fin de mois : ${banque.finDeMois()} €\n`);

// Gestion des exceptions métier
const operationsInvalides = [
  ['Retrait trop gros sur compte jeune', () => banque.retirer(leaJeune.numero, 150)],
  ['Découvert dépassé', () => banque.retirer(bobCourant.numero, 1000)],
  ['Retrait > 50 % sur épargne', () => banque.retirer(anaEpargne.numero, 8000)],
  ['Compte inexistant', () => banque.virement(anaCourant.numero, 'FR76-999999', 10)],
  ['Montant négatif', () => banque.deposer(anaCourant.numero, -50)],
  ['Type de compte inconnu', () => banque.ouvrirCompte('crypto', 'Zoé')],
];
for (const [titre, operation] of operationsInvalides) {
  try {
    operation();
  } catch (err) {
    if (!(err instanceof ErreurBancaire)) throw err;
    console.log(styleText('red', `❌ ${titre} → ${err.name} : ${err.message}`));
  }
}

console.log('\n' + anaCourant.releve());
console.log('\n📋 Tous les comptes :');
for (const c of banque) console.log(`  ${c}`);
console.log(`\n💰 Encours total : ${banque.encoursTotal.toFixed(2)} €`);
