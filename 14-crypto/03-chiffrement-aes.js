// Lancer : node 14-crypto/03-chiffrement-aes.js
//
// AES-256-GCM : chiffrement symétrique (même clé pour chiffrer et déchiffrer)
// + authentification (on détecte si le message chiffré a été modifié).

import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from 'node:crypto';

// La clé doit faire 32 octets (256 bits). En vrai : depuis une variable d'environnement.
const CLE = randomBytes(32);

function chiffrer(texte, cle) {
  const iv = randomBytes(12); // vecteur d'initialisation : UNIQUE à chaque chiffrement
  const cipher = createCipheriv('aes-256-gcm', cle, iv);
  const chiffre = Buffer.concat([cipher.update(texte, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag(); // 16 octets qui prouvent l'intégrité
  // On stocke tout ensemble : iv + tag + données chiffrées
  return Buffer.concat([iv, tag, chiffre]).toString('base64');
}

function dechiffrer(paquetBase64, cle) {
  const paquet = Buffer.from(paquetBase64, 'base64');
  const iv = paquet.subarray(0, 12);
  const tag = paquet.subarray(12, 28);
  const chiffre = paquet.subarray(28);
  const decipher = createDecipheriv('aes-256-gcm', cle, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(chiffre), decipher.final()]).toString('utf8');
}

const secret = 'Numéro de carte : 4970 1234 5678 9012';
const chiffre = chiffrer(secret, CLE);
console.log('Chiffré    :', chiffre);
console.log('Déchiffré  :', dechiffrer(chiffre, CLE));
console.log('Rechiffré  :', chiffrer(secret, CLE), '(différent grâce à l\'IV aléatoire)');

// --- Mauvaise clé ou données modifiées => erreur ---
try {
  dechiffrer(chiffre, randomBytes(32));
} catch (err) {
  console.log('\nMauvaise clé    ->', err.message);
}
const altere = Buffer.from(chiffre, 'base64');
altere[altere.length - 1] ^= 1; // on modifie 1 bit
try {
  dechiffrer(altere.toString('base64'), CLE);
} catch (err) {
  console.log('Données altérées ->', err.message);
}

// --- Dériver une clé à partir d'un mot de passe ---
const sel = randomBytes(16);
const cleDepuisMotDePasse = scryptSync('mot de passe utilisateur', sel, 32);
console.log('\nClé dérivée d\'un mot de passe :', cleDepuisMotDePasse.toString('hex'));
console.log('Chiffré avec :', chiffrer('hello', cleDepuisMotDePasse));
