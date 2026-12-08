// Routes /api/taches : toutes protégées par le hook "authentifier" (encapsulation du plugin).

import * as schemas from './taches.schemas.js';
import { TachesService } from './taches.service.js';

export default async function routesTaches(fastify, { horloge }) {
  const service = new TachesService(fastify.db, horloge);

  // Ce hook s'applique à TOUTES les routes de ce plugin, et seulement à elles
  fastify.addHook('onRequest', fastify.authentifier);

  const moi = (request) => request.user.sub; // id de l'utilisateur, lu dans le jeton

  fastify.get('/', { schema: schemas.lister }, (request) => service.lister(moi(request), request.query));

  fastify.get('/statistiques', { schema: schemas.statistiques }, (request) => service.statistiques(moi(request)));

  fastify.get('/:id', { schema: schemas.obtenir }, (request) => service.obtenir(moi(request), request.params.id));

  fastify.post('/', { schema: schemas.creer }, async (request, reply) => {
    const tache = await service.creer(moi(request), request.body);
    reply.code(201).header('Location', `/api/taches/${tache.id}`);
    return tache;
  });

  fastify.patch('/:id', { schema: schemas.modifier }, (request) => service.modifier(moi(request), request.params.id, request.body));

  // Une seule route pour les 3 actions : POST /api/taches/:id/demarrer | terminer | rouvrir
  fastify.post('/:id/:action', { schema: schemas.changerStatut }, (request) =>
    service.changerStatut(moi(request), request.params.id, request.params.action),
  );

  fastify.delete('/:id', { schema: schemas.supprimer }, async (request, reply) => {
    await service.supprimer(moi(request), request.params.id);
    reply.code(204);
  });
}
