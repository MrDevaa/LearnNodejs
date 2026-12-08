// Lancer : node 14-crypto/01-hash-hmac.js

import crypto from 'node:crypto';
import fs from 'node:fs';
import { pipeline } from 'node:stream/promises';

// --- Hachage : même entrée => même empreinte. Une lettre change => tout change ---
const h1 = crypto.createHash('sha256').update('Bonjour').digest('hex');
const h2 = crypto.createHash('sha256').update('bonjour').digest('hex');
console.log('SHA-256("Bonjour") :', h1);
console.log('SHA-256("bonjour") :', h2);

// Raccourci en une ligne (Node 21.7+)
console.log('crypto.hash        :', crypto.hash('sha256', 'Bonjour'));
console.log('MD5 (⚠ obsolète pour la sécurité) :', crypto.hash('md5', 'Bonjour'));
console.log('Algorithmes dispo  :', crypto.getHashes().length);

// --- Empreinte d'un fichier en stream (fonctionne pour des fichiers de plusieurs Go) ---
async function empreinteFichier(chemin) {
  const hash = crypto.createHash('sha256');
  await pipeline(fs.createReadStream(chemin), hash);
  return hash.digest('hex');
}
console.log('\nSHA-256 de ce fichier :', await empreinteFichier(import.meta.filename));

// --- HMAC : hachage + clé secrète => prouve que le message vient de quelqu'un qui a la clé ---
// Exemple réel : vérifier un webhook GitHub/Stripe
const SECRET = 'cle-secrete-partagee';
const corps = JSON.stringify({ evenement: 'paiement', montant: 42 });
const signature = crypto.createHmac('sha256', SECRET).update(corps).digest('hex');
console.log('\nSignature HMAC envoyée :', signature);

function verifierWebhook(corpsRecu, signatureRecue) {
  const attendue = crypto.createHmac('sha256', SECRET).update(corpsRecu).digest();
  const recue = Buffer.from(signatureRecue, 'hex');
  // timingSafeEqual : comparaison en temps constant (pas de fuite d'info par le temps)
  return recue.length === attendue.length && crypto.timingSafeEqual(recue, attendue);
}

console.log('Webhook authentique ?', verifierWebhook(corps, signature));
console.log('Webhook falsifié ?   ', verifierWebhook(corps.replace('42', '4200'), signature));
