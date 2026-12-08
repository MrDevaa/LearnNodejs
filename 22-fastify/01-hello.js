// Lancer : node 22-fastify/01-hello.js   (après "npm install" dans 22-fastify)
// Puis : curl http://localhost:3000/api/sante
//        curl http://localhost:3000/bonjour/Ana

import Fastify from 'fastify';

// logger : logs structurés en JSON (pino), un par requête, avec un identifiant
const app = Fastify({
  logger: { level: 'info' },
});

// Le handler RENVOIE la valeur : Fastify la convertit en JSON
app.get('/api/sante', async () => {
  return { statut: 'ok', node: process.version };
});

app.get('/bonjour/:nom', async (request, reply) => {
  request.log.info({ nom: request.params.nom }, 'quelqu’un dit bonjour'); // log lié à la requête
  reply.header('X-Exemple', 'fastify');
  return { message: `Bonjour ${request.params.nom} !` };
});

// listen est async : on attend que le serveur soit prêt
try {
  // host: '0.0.0.0' rendrait le serveur accessible depuis le réseau (Docker, autre machine)
  await app.listen({ port: Number(process.env.PORT ?? 3000) });
} catch (err) {
  app.log.error(err);
  process.exit(1);
}

// app.close() ferme proprement le serveur et tous les plugins
process.on('SIGINT', async () => {
  await app.close();
  process.exit(0);
});
