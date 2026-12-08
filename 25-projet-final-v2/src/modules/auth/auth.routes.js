// Routes /api/auth : schémas JSON (validation + doc) et appels du service.

import { AuthService } from './auth.service.js';

const utilisateurSchema = {
  type: 'object',
  properties: { id: { type: 'integer' }, email: { type: 'string' }, nom: { type: 'string' }, creeLe: { type: 'string' } },
};

const identifiants = {
  email: { type: 'string', format: 'email', maxLength: 200 },
  motDePasse: { type: 'string', minLength: 8, maxLength: 200 },
};

export default async function routesAuth(fastify) {
  const service = new AuthService(fastify.db);

  fastify.post(
    '/inscription',
    {
      // Limite stricte : 5 inscriptions par minute et par IP (contre les robots)
      config: { rateLimit: { max: 5, timeWindow: '1 minute' } },
      schema: {
        tags: ['auth'],
        summary: 'Créer un compte',
        body: {
          type: 'object',
          required: ['email', 'nom', 'motDePasse'],
          additionalProperties: false,
          properties: { ...identifiants, nom: { type: 'string', minLength: 2, maxLength: 100 } },
        },
        response: { 201: utilisateurSchema },
      },
    },
    async (request, reply) => {
      reply.code(201);
      return service.inscrire(request.body);
    },
  );

  fastify.post(
    '/connexion',
    {
      config: { rateLimit: { max: 10, timeWindow: '1 minute' } },
      schema: {
        tags: ['auth'],
        summary: 'Obtenir un jeton JWT',
        body: { type: 'object', required: ['email', 'motDePasse'], properties: identifiants },
        response: {
          200: { type: 'object', properties: { jeton: { type: 'string' }, utilisateur: utilisateurSchema } },
        },
      },
    },
    async (request) => {
      const utilisateur = await service.verifierIdentifiants(request.body);
      const jeton = fastify.jwt.sign({ sub: utilisateur.id, email: utilisateur.email });
      return { jeton, utilisateur };
    },
  );

  fastify.get(
    '/moi',
    {
      onRequest: fastify.authentifier,
      schema: { tags: ['auth'], summary: 'Mon profil', security: [{ bearer: [] }], response: { 200: utilisateurSchema } },
    },
    async (request) => service.profil(request.user.sub),
  );
}
