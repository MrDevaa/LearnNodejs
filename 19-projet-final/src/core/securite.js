// Outils de sécurité : hachage de mots de passe (scrypt) et jetons signés (format JWT, HS256).

import { scrypt, randomBytes, timingSafeEqual, createHmac } from 'node:crypto';
import { promisify } from 'node:util';
import { ErreurAuthentification } from './erreurs.js';

const scryptAsync = promisify(scrypt);

export async function hacherMotDePasse(motDePasse) {
  const sel = randomBytes(16);
  const hash = await scryptAsync(motDePasse, sel, 64);
  return `${sel.toString('hex')}:${hash.toString('hex')}`;
}

export async function verifierMotDePasse(motDePasse, stocke) {
  const [sel, hash] = stocke.split(':');
  const calcule = await scryptAsync(motDePasse, Buffer.from(sel, 'hex'), 64);
  return timingSafeEqual(calcule, Buffer.from(hash, 'hex'));
}

/** Génère et vérifie des jetons au format JWT signés en HMAC-SHA256 */
export class ServiceJeton {
  #secret;
  #dureeSecondes;

  constructor(secret, dureeSecondes = 3600) {
    if (!secret || secret.length < 16) throw new Error('Le secret JWT doit faire au moins 16 caractères');
    this.#secret = secret;
    this.#dureeSecondes = dureeSecondes;
  }

  generer(payload) {
    const maintenant = Math.floor(Date.now() / 1000);
    const entete = encoder({ alg: 'HS256', typ: 'JWT' });
    const corps = encoder({ ...payload, iat: maintenant, exp: maintenant + this.#dureeSecondes });
    return `${entete}.${corps}.${this.#signer(`${entete}.${corps}`)}`;
  }

  verifier(jeton) {
    const [entete, corps, signature] = String(jeton).split('.');
    if (!entete || !corps || !signature) throw new ErreurAuthentification('Jeton mal formé');

    const attendue = Buffer.from(this.#signer(`${entete}.${corps}`));
    const recue = Buffer.from(signature);
    if (recue.length !== attendue.length || !timingSafeEqual(recue, attendue)) {
      throw new ErreurAuthentification('Signature du jeton invalide');
    }

    const payload = JSON.parse(Buffer.from(corps, 'base64url').toString('utf8'));
    if (payload.exp < Date.now() / 1000) throw new ErreurAuthentification('Jeton expiré');
    return payload;
  }

  #signer(donnees) {
    return createHmac('sha256', this.#secret).update(donnees).digest('base64url');
  }
}

const encoder = (objet) => Buffer.from(JSON.stringify(objet)).toString('base64url');
