// Lancer : node 22-fastify/03-plugins-hooks.js
// Tester :
//   curl http://localhost:3000/api/public/heure
//   curl http://localhost:3000/api/admin/stats                         -> 401
//   curl http://localhost:3000/api/admin/stats -H "x-api-key: cle-secrete" -> 200

import Fastify from 'fastify';
import fp from 'fastify-plugin';

const app = Fastify();

// ============ 1) Un plugin PARTAGÉ (fastify-plugin) : une "base de données" ============
// fp() désactive l'encapsulation : app.db sera visible dans TOUTE l'application.
const pluginBaseDeDonnees = fp(async (fastify, options) => {
  const db = { visites: 0, nom: options.nom };
  fastify.decorate('db', db); // ajoute fastify.db

  // onClose : nettoyage quand l'application s'arrête (fermer la connexion...)
  fastify.addHook('onClose', async () => console.log(`🔌 Connexion "${db.nom}" fermée`));
});

// ============ 2) Un hook GLOBAL : s'exécute pour chaque requête ============
app.addHook('onRequest', async (request) => {
  request.debut = performance.now();
});
app.addHook('onResponse', async (request, reply) => {
  app.db.visites++;
  console.log(`${request.method} ${request.url} -> ${reply.statusCode} (${(performance.now() - request.debut).toFixed(1)} ms)`);
});

// ============ 3) Un plugin ENCAPSULÉ : routes publiques ============
async function routesPubliques(fastify) {
  fastify.get('/heure', async () => ({ heure: new Date().toLocaleTimeString('fr-FR') }));
}

// ============ 4) Un plugin ENCAPSULÉ avec son propre hook d'authentification ============
async function routesAdmin(fastify, options) {
  // Ce hook ne s'applique QU'AUX routes de ce plugin (encapsulation)
  fastify.addHook('preHandler', async (request, reply) => {
    if (request.headers['x-api-key'] !== options.cle) {
      return reply.code(401).send({ erreur: 'Clé API manquante ou invalide' });
    }
  });

  // decorateRequest : ajoute une propriété à chaque requête de ce contexte
  fastify.decorateRequest('estAdmin', true);

  fastify.get('/stats', async (request) => ({
    visites: fastify.db.visites, // db vient du plugin partagé
    base: fastify.db.nom,
    estAdmin: request.estAdmin,
  }));
}

// ============ Enregistrement (l'ORDRE compte) ============
await app.register(pluginBaseDeDonnees, { nom: 'demo' });
await app.register(routesPubliques, { prefix: '/api/public' });
await app.register(routesAdmin, { prefix: '/api/admin', cle: 'cle-secrete' });

// ready() charge tous les plugins ; printRoutes() affiche l'arbre des routes
await app.ready();
console.log(app.printRoutes());

await app.listen({ port: 3000 });
console.log('🚀 http://localhost:3000/api/public/heure');

process.on('SIGINT', async () => {
  await app.close(); // déclenche les hooks onClose
  process.exit(0);
});
