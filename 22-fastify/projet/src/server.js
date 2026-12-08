// PROJET 22 : API d'événements et d'inscriptions avec Fastify 5
// Lancer : cd 22-fastify && npm run projet
// Docs   : http://localhost:3000/docs  (Swagger, générée depuis les schémas)
// Tests  : cd 22-fastify && npm test
//
// Structure :
//   src/app.js                  construit l'app (plugins, erreurs)
//   src/plugins/stockage.js     plugin partagé : app.stockage
//   src/plugins/auth.js         plugin partagé : app.exigerOrganisateur
//   src/evenements/schemas.js   JSON Schemas (validation + doc)
//   src/evenements/routes.js    plugin encapsulé : les routes

import { construireApp } from './app.js';

const app = await construireApp();

try {
  await app.listen({ port: Number(process.env.PORT ?? 3000) });
  console.log('📚 Documentation : http://localhost:3000/docs');
} catch (err) {
  app.log.error(err);
  process.exit(1);
}

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, async () => {
    await app.close();
    process.exit(0);
  });
}
