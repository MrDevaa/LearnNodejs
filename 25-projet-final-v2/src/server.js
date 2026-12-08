// Point d'entrée : construit l'app, écoute le port, arrêt propre.
// Lancer : cd 25-projet-final-v2 && npm start   (ou npm run dev)

import { construireApp } from './app.js';
import { config } from './config.js';

const app = await construireApp();

try {
  await app.listen({ port: config.port });
  app.log.info(`📚 Documentation : http://localhost:${config.port}/docs`);
} catch (err) {
  app.log.error(err);
  process.exit(1);
}

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, async () => {
    app.log.info(`${signal} reçu, arrêt propre...`);
    await app.close(); // termine les requêtes en cours, ferme la base (hook onClose)
    process.exit(0);
  });
}
