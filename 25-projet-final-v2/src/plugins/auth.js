// Plugin partagé : jetons JWT (@fastify/jwt) + hachage des mots de passe (node:crypto).
// Remplace core/securite.js du module 19 (où le JWT était codé à la main).

import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import fp from 'fastify-plugin';
import jwt from '@fastify/jwt';

const scrypt = promisify(scryptCallback);

export async function hacherMotDePasse(motDePasse) {
  const sel = randomBytes(16);
  const hash = await scrypt(motDePasse, sel, 64);
  return `${sel.toString('hex')}:${hash.toString('hex')}`;
}

export async function verifierMotDePasse(motDePasse, stocke) {
  const [selHex, hashHex] = stocke.split(':');
  const hash = await scrypt(motDePasse, Buffer.from(selHex, 'hex'), 64);
  return timingSafeEqual(hash, Buffer.from(hashHex, 'hex')); // comparaison à temps constant
}

export default fp(
  async (fastify, { secret, duree }) => {
    await fastify.register(jwt, { secret, sign: { expiresIn: duree } });

    // À utiliser en hook onRequest sur les routes protégées
    fastify.decorate('authentifier', async (request, reply) => {
      try {
        await request.jwtVerify(); // lit "Authorization: Bearer ...", remplit request.user
      } catch {
        return reply.code(401).send({ erreur: 'Jeton manquant, invalide ou expiré' });
      }
    });
  },
  { name: 'auth' },
);
