// PROJET 18 : Système de paiement combinant plusieurs design patterns
// Lancer : node 18-design-patterns/projet/app.js
//
//   Strategy  -> CarteBancaire, Paypal, Virement (même interface payer/frais)
//   Factory   -> MoyenPaiementFactory.creer('carte', {...})
//   Decorator -> AvecAntiFraude, AvecFraisReduits, AvecChronometre
//   Observer  -> ServicePaiement émet paiement-reussi / paiement-echoue
//   DI        -> ServicePaiement reçoit son JournalPaiements
//   Singleton -> le module "config" ci-dessous (un objet partagé)

import { styleText } from 'node:util';
import { MoyenPaiementFactory, ErreurPaiement } from './moyens-paiement.js';
import { AvecAntiFraude, AvecFraisReduits, AvecChronometre } from './decorateurs.js';
import { ServicePaiement, JournalPaiements } from './service-paiement.js';

const config = Object.freeze({ plafondAntiFraude: 3000, listeNoire: ['fraudeur@ex.com'], reductionVip: 50 });

// Injection de dépendances
const journal = new JournalPaiements();
const service = new ServicePaiement({ journal });

// Observers
service.on('paiement-reussi', (p) =>
  console.log(styleText('green', `✅ ${p.client} a payé ${p.montant} € (+${p.frais} € frais) par ${p.moyen} – réf. ${p.reference}`)),
);
service.on('paiement-echoue', (p) =>
  console.log(styleText('red', `❌ ${p.client} : échec ${p.moyen} – ${p.erreur} [${p.code}]`)),
);
// Un deuxième observer indépendant : statistiques
const stats = { reussis: 0, echoues: 0 };
service.on('paiement-reussi', () => stats.reussis++);
service.on('paiement-echoue', () => stats.echoues++);

/** Construit un moyen de paiement décoré selon le profil du client */
function preparerMoyen(type, donnees, { vip = false } = {}) {
  let moyen = MoyenPaiementFactory.creer(type, donnees); // Factory
  moyen = new AvecAntiFraude(moyen, { plafond: config.plafondAntiFraude, listeNoire: config.listeNoire });
  if (vip) moyen = new AvecFraisReduits(moyen, config.reductionVip);
  return new AvecChronometre(moyen);
}

const scenarios = [
  { client: 'ana@ex.com', montant: 120, type: 'carte', donnees: { numero: '4970123456789012' } },
  { client: 'bob@ex.com', montant: 59.9, type: 'paypal', donnees: { email: 'bob@ex.com' }, vip: true },
  { client: 'chloe@ex.com', montant: 2500, type: 'virement', donnees: { iban: 'FR7612345678901234567890123' } },
  { client: 'david@ex.com', montant: 80, type: 'carte', donnees: { numero: '0000111122223333' } },
  { client: 'fraudeur@ex.com', montant: 10, type: 'paypal', donnees: { email: 'fraudeur@ex.com' } },
  { client: 'eve@ex.com', montant: 4000, type: 'carte', donnees: { numero: '4970123456789012' } },
  { client: 'zoe@ex.com', montant: 30, type: 'carte', donnees: { numero: '123' } },
  { client: 'max@ex.com', montant: 30, type: 'bitcoin', donnees: {} },
];

console.log(`Moyens disponibles : ${MoyenPaiementFactory.typesDisponibles.join(', ')}\n`);

for (const { client, montant, type, donnees, vip } of scenarios) {
  try {
    const moyen = preparerMoyen(type, donnees, { vip });
    await service.payer({ client, montant, moyen });
  } catch (err) {
    if (!(err instanceof ErreurPaiement)) throw err;
    // Les erreurs de création (Factory) n'ont pas émis d'événement : on les affiche ici
    if (['CARTE_INVALIDE', 'TYPE_INCONNU', 'EMAIL_INVALIDE', 'IBAN_INVALIDE'].includes(err.code)) {
      console.log(styleText('yellow', `⚠️  ${client} : ${err.message}`));
    }
  }
}

console.log(`\n📊 ${stats.reussis} réussis, ${stats.echoues} échoués`);
console.log(`💰 Total encaissé : ${journal.totalEncaisse().toFixed(2)} €`);
console.table(journal.tous().map(({ client, montant, moyen, statut }) => ({ client, montant, moyen, statut })));
