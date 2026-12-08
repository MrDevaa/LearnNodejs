// Lancer : node 14-crypto/02-mots-de-passe.js
//
// scrypt est volontairement LENT et gourmand en mémoire : un attaquant qui vole la base
// ne peut tester que quelques milliers de mots de passe par seconde au lieu de milliards.

import { scrypt, randomBytes, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(scrypt);
const LONGUEUR_CLE = 64;

/** Renvoie une chaîne à stocker en base : "sel:hash" */
async function hacherMotDePasse(motDePasse) {
  const sel = randomBytes(16); // sel unique par utilisateur
  const hash = await scryptAsync(motDePasse, sel, LONGUEUR_CLE);
  return `${sel.toString('hex')}:${hash.toString('hex')}`;
}

async function verifierMotDePasse(motDePasse, stocke) {
  const [selHex, hashHex] = stocke.split(':');
  const hashAttendu = Buffer.from(hashHex, 'hex');
  const hashCalcule = await scryptAsync(motDePasse, Buffer.from(selHex, 'hex'), LONGUEUR_CLE);
  return timingSafeEqual(hashAttendu, hashCalcule);
}

console.time('hachage');
const enBase = await hacherMotDePasse('MonSuperMotDePasse!2026');
console.timeEnd('hachage');
console.log('Stocké en base :', enBase);

// Même mot de passe, sel différent => hash différent (les rainbow tables ne servent à rien)
console.log('Deuxième hachage :', (await hacherMotDePasse('MonSuperMotDePasse!2026')).slice(0, 40) + '…');

console.log('\nBon mot de passe     ->', await verifierMotDePasse('MonSuperMotDePasse!2026', enBase));
console.log('Mauvais mot de passe ->', await verifierMotDePasse('motdepasse', enBase));

// ❌ À NE PAS FAIRE :
//   - stocker le mot de passe en clair
//   - crypto.hash('sha256', motDePasse)  -> beaucoup trop rapide à casser
//   - un sel identique pour tout le monde
