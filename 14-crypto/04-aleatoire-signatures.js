// Lancer : node 14-crypto/04-aleatoire-signatures.js

import crypto from 'node:crypto';

// --- Aléatoire cryptographiquement sûr ---
console.log('randomUUID   :', crypto.randomUUID());
console.log('randomBytes  :', crypto.randomBytes(16).toString('hex'));
console.log('jeton URL    :', crypto.randomBytes(32).toString('base64url'));
console.log('randomInt    :', crypto.randomInt(1, 7), '(dé à 6 faces)');

function genererMotDePasse(longueur = 16) {
  const caracteres = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%&*-_';
  return Array.from({ length: longueur }, () => caracteres[crypto.randomInt(caracteres.length)]).join('');
}
console.log('mot de passe :', genererMotDePasse());

// --- Signature asymétrique : clé PRIVÉE pour signer, clé PUBLIQUE pour vérifier ---
const { privateKey, publicKey } = crypto.generateKeyPairSync('ed25519');

const document = 'Je soussigné(e) accepte le contrat.';
const signature = crypto.sign(null, Buffer.from(document), privateKey);
console.log('\nSignature Ed25519 :', signature.toString('base64'));
console.log('Signature valide ?        ', crypto.verify(null, Buffer.from(document), publicKey, signature));
console.log('Document modifié valide ? ', crypto.verify(null, Buffer.from(document + '!'), publicKey, signature));

// Exporter une clé publique au format PEM (pour la partager)
console.log('\n' + publicKey.export({ type: 'spki', format: 'pem' }));

// --- Mini-JWT (JSON Web Token) signé en HMAC-SHA256, pour comprendre le principe ---
const b64url = (obj) => Buffer.from(JSON.stringify(obj)).toString('base64url');

function creerJwt(payload, secret, dureeSecondes = 3600) {
  const entete = b64url({ alg: 'HS256', typ: 'JWT' });
  const corps = b64url({ ...payload, exp: Math.floor(Date.now() / 1000) + dureeSecondes });
  const sig = crypto.createHmac('sha256', secret).update(`${entete}.${corps}`).digest('base64url');
  return `${entete}.${corps}.${sig}`;
}

function verifierJwt(jeton, secret) {
  const [entete, corps, sig] = jeton.split('.');
  const attendue = crypto.createHmac('sha256', secret).update(`${entete}.${corps}`).digest('base64url');
  if (sig.length !== attendue.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(attendue))) {
    throw new Error('Signature invalide');
  }
  const payload = JSON.parse(Buffer.from(corps, 'base64url').toString());
  if (payload.exp < Date.now() / 1000) throw new Error('Jeton expiré');
  return payload;
}

const jwt = creerJwt({ sub: 42, role: 'admin' }, 'secret-du-serveur');
console.log('JWT :', jwt);
console.log('Vérifié :', verifierJwt(jwt, 'secret-du-serveur'));
try {
  verifierJwt(jwt, 'mauvais-secret');
} catch (err) {
  console.log('Avec un mauvais secret :', err.message);
}
