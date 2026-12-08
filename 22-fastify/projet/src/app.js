// Construit l'application Fastify (sans écouter de port) : réutilisée par server.js et les tests.

import Fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import stockage from './plugins/stockage.js';
import auth from './plugins/auth.js';
import routesEvenements from './evenements/routes.js';
import { evenementSchema, erreurSchema } from './evenements/schemas.js';

const dansJours = (n) => new Date(Date.now() + n * 86_400_000).toISOString();

export const EVENEMENTS_DEMO = [
  { titre: 'Meetup Node.js', lieu: 'Paris', date: dansJours(7), places: 50 },
  { titre: 'Atelier Fastify', lieu: 'Lyon', date: dansJours(14), places: 2 },
  { titre: 'Conférence JavaScript', lieu: 'Paris', date: dansJours(30), places: 300 },
];

export async function construireApp({ logger = true, evenements = EVENEMENTS_DEMO, cleOrganisateur = 'orga-secret' } = {}) {
  const app = Fastify({
    logger: logger && { level: 'info' },
    ajv: { customOptions: { allErrors: true } },
  });

  // --- Erreurs ---
  // ⚠ À déclarer AVANT d'enregistrer les plugins de routes : un plugin chargé avant
  // garderait le gestionnaire d'erreurs par défaut (encapsulation).
  app.setErrorHandler((err, request, reply) => {
    if (err.validation) {
      return reply.code(400).send({
        erreur: `Données invalides : ${err.validation.map((v) => `${v.instancePath || v.params?.missingProperty} ${v.message}`).join(', ')}`,
      });
    }
    const statut = err.statusCode ?? 500;
    if (statut >= 500) request.log.error(err);
    reply.code(statut).send({ erreur: statut >= 500 ? 'Erreur interne du serveur' : err.message });
  });

  app.setNotFoundHandler((request, reply) => reply.code(404).send({ erreur: `Route ${request.method} ${request.url} introuvable` }));

  // --- Plugins de l'écosystème ---
  await app.register(helmet, { contentSecurityPolicy: false }); // CSP désactivée pour l'interface Swagger
  await app.register(cors);
  await app.register(swagger, {
    openapi: {
      info: { title: 'API Événements', version: '1.0.0', description: 'Projet du module 22 (Fastify)' },
      components: { securitySchemes: { cleApi: { type: 'apiKey', in: 'header', name: 'x-api-key' } } },
    },
  });
  await app.register(swaggerUi, { routePrefix: '/docs' }); // documentation interactive

  // --- Nos plugins ---
  app.addSchema(evenementSchema);
  app.addSchema(erreurSchema);
  await app.register(stockage, { evenements });
  await app.register(auth, { cleOrganisateur });
  await app.register(routesEvenements, { prefix: '/api/evenements' });

  app.get('/api/sante', { schema: { hide: true } }, async () => ({ statut: 'ok' }));

  return app;
}
