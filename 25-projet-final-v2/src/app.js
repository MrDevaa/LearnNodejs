// Assemble l'application : plugins de l'écosystème, nos plugins, modules, erreurs.
// Comparer avec 19-projet-final/src/app.js : Fastify fait le routage, la validation,
// le JSON, les logs et le JWT ; il ne reste que le code MÉTIER.

import Fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import { config as configParDefaut } from './config.js';
import db from './plugins/db.js';
import auth from './plugins/auth.js';
import routesAuth from './modules/auth/auth.routes.js';
import routesTaches from './modules/taches/taches.routes.js';
import { tacheSchema } from './modules/taches/taches.schemas.js';

export async function construireApp(surcharges = {}) {
  const config = { ...configParDefaut, ...surcharges };

  const app = Fastify({
    logger: config.niveauLog === 'silence' ? false : { level: config.niveauLog },
    // removeAdditional: false => un champ inconnu (additionalProperties: false) est REFUSÉ (400) au lieu d'être retiré
    ajv: { customOptions: { allErrors: true, removeAdditional: false } },
    bodyLimit: 100 * 1024, // 413 au-delà de 100 Ko
  });

  // --- Erreurs (avant les plugins de routes, voir module 22) ---
  app.setErrorHandler((err, request, reply) => {
    if (err.validation) {
      return reply.code(400).send({
        erreur: 'Données invalides',
        details: err.validation.map((v) => ({
          champ: (v.instancePath.slice(1) || v.params?.missingProperty || v.params?.additionalProperty || '').replaceAll('/', '.'),
          message: v.message,
        })),
      });
    }
    const statut = err.statusCode ?? 500;
    if (statut >= 500) request.log.error(err);
    reply.code(statut).send({ erreur: statut >= 500 ? 'Erreur interne du serveur' : err.message });
  });
  app.setNotFoundHandler((request, reply) => reply.code(404).send({ erreur: `Route ${request.method} ${request.url} introuvable` }));

  // --- Sécurité et documentation ---
  await app.register(helmet, { contentSecurityPolicy: false });
  await app.register(cors);
  await app.register(rateLimit, { max: config.limiteRequetes ?? 200, timeWindow: '1 minute' });
  await app.register(swagger, {
    openapi: {
      info: { title: 'API Tâches v2', version: '2.0.0', description: 'Fastify + Drizzle + JWT' },
      components: { securitySchemes: { bearer: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } } },
    },
  });
  await app.register(swaggerUi, { routePrefix: '/docs' });

  // --- Infrastructure ---
  await app.register(db, { url: config.baseDeDonnees });
  await app.register(auth, { secret: config.jwtSecret, duree: config.jwtDuree });
  app.addSchema(tacheSchema);

  // --- Modules ---
  app.get('/api/sante', { schema: { hide: true } }, async () => ({ statut: 'ok', version: '2.0.0' }));
  await app.register(routesAuth, { prefix: '/api/auth' });
  await app.register(routesTaches, { prefix: '/api/taches', horloge: config.horloge });

  return app;
}
