// Point d'entrée : démarre le serveur HTTP.
// Lancer : npm run projet     (ou : node --watch 19-projet-final/src/server.js)

import http from 'node:http';
import { config } from './config.js';
import { ouvrirBase } from './database/database.js';
import { creerApplication } from './app.js';
import { Logger } from './core/logger.js';

const logger = new Logger(config.logNiveau);
const db = ouvrirBase(config.fichierBase);
const { gestionnaire } = creerApplication({ db, config, logger });

const serveur = http.createServer(gestionnaire);

serveur.on('error', (err) => {
  logger.error(err.code === 'EADDRINUSE' ? `Le port ${config.port} est déjà utilisé` : err);
  process.exit(1);
});

serveur.listen(config.port, () => {
  logger.info(`🚀 API Tâches démarrée sur http://localhost:${config.port}/api/sante`);
  logger.info(`📁 Base de données : ${config.fichierBase}`);
});

// Arrêt propre : on termine les requêtes en cours puis on ferme la base
function arreter(signal) {
  logger.info(`${signal} reçu, arrêt en cours...`);
  serveur.close(() => {
    db.close();
    logger.info('Arrêt terminé.');
    process.exit(0);
  });
  serveur.closeIdleConnections();
  setTimeout(() => process.exit(1), 5000).unref(); // filet de sécurité
}
process.on('SIGINT', arreter);
process.on('SIGTERM', arreter);
