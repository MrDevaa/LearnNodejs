// Lancer : node 22-fastify/02-schemas.js
// Tester :
//   curl -X POST http://localhost:3000/utilisateurs -H "Content-Type: application/json" -d "{\"nom\":\"Ana\",\"email\":\"ana@ex.com\",\"age\":30,\"motDePasse\":\"secret123\"}"
//   curl -X POST http://localhost:3000/utilisateurs -H "Content-Type: application/json" -d "{\"nom\":\"A\",\"age\":\"trente\"}"
//   curl "http://localhost:3000/utilisateurs?page=2&role=admin"
//   curl http://localhost:3000/utilisateurs/abc
//
// Fastify valide les entrées avec JSON Schema (bibliothèque Ajv) AVANT d'appeler le handler,
// et sérialise les réponses selon le schéma "response" (plus rapide, et filtre les champs !).

import Fastify from 'fastify';

const app = Fastify({
  ajv: { customOptions: { allErrors: true } }, // signaler toutes les erreurs, pas seulement la 1re
});

const utilisateurs = [];

// Un schéma partagé, référencé par son $id
app.addSchema({
  $id: 'utilisateur',
  type: 'object',
  properties: {
    id: { type: 'integer' },
    nom: { type: 'string' },
    email: { type: 'string' },
    age: { type: 'integer' },
    role: { type: 'string' },
  },
});

app.post(
  '/utilisateurs',
  {
    schema: {
      body: {
        type: 'object',
        required: ['nom', 'email', 'motDePasse'],
        additionalProperties: false, // par défaut Fastify RETIRE silencieusement les champs inconnus
        properties: {
          nom: { type: 'string', minLength: 2, maxLength: 50 },
          email: { type: 'string', format: 'email' },
          age: { type: 'integer', minimum: 18 },
          motDePasse: { type: 'string', minLength: 8 },
          role: { type: 'string', enum: ['admin', 'lecteur'], default: 'lecteur' },
        },
      },
      response: {
        201: { $ref: 'utilisateur#' }, // ⚠ motDePasse n'est pas dans le schéma : il ne sera JAMAIS envoyé
      },
    },
  },
  async (request, reply) => {
    // Ici, request.body est GARANTI valide (et role a sa valeur par défaut)
    const utilisateur = { id: utilisateurs.length + 1, ...request.body };
    utilisateurs.push(utilisateur);
    reply.code(201);
    return utilisateur; // contient motDePasse, mais la sérialisation le retire
  },
);

app.get(
  '/utilisateurs',
  {
    schema: {
      querystring: {
        type: 'object',
        properties: {
          page: { type: 'integer', minimum: 1, default: 1 }, // "2" (texte) est converti en 2
          role: { type: 'string', enum: ['admin', 'lecteur'] },
        },
      },
      response: {
        200: {
          type: 'object',
          properties: {
            page: { type: 'integer' },
            elements: { type: 'array', items: { $ref: 'utilisateur#' } },
          },
        },
      },
    },
  },
  async (request) => {
    const { page, role } = request.query;
    return { page, elements: utilisateurs.filter((u) => !role || u.role === role) };
  },
);

app.get(
  '/utilisateurs/:id',
  {
    schema: {
      params: { type: 'object', properties: { id: { type: 'integer' } } },
      // ⚠ Sans ce schéma de réponse, l'objet serait envoyé tel quel... AVEC le mot de passe !
      response: { 200: { $ref: 'utilisateur#' } },
    },
  },
  async (request, reply) => {
    const u = utilisateurs.find((x) => x.id === request.params.id);
    if (!u) return reply.code(404).send({ erreur: 'Introuvable' });
    return u;
  },
);

await app.listen({ port: 3000 });
console.log('🚀 http://localhost:3000/utilisateurs');
