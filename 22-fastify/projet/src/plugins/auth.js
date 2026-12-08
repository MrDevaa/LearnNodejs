// Plugin partagé : ajoute app.exigerOrganisateur, un hook réutilisable sur certaines routes.
// (Simplifié : une clé API. Pour de vrais jetons JWT, voir le module 19 ou @fastify/jwt.)

import fp from 'fastify-plugin';

export default fp(
  async (fastify, { cleOrganisateur }) => {
    fastify.decorate('exigerOrganisateur', async (request, reply) => {
      if (request.headers['x-api-key'] !== cleOrganisateur) {
        return reply.code(401).send({ erreur: 'Réservé aux organisateurs (en-tête x-api-key)' });
      }
    });
  },
  { name: 'auth' },
);
