// Configuration centralisée.
// Les valeurs viennent des variables d'environnement, avec des valeurs par défaut pour le dev.

import { join } from 'node:path';

const racine = join(import.meta.dirname, '..');

// Charge 19-projet-final/.env s'il existe (Node 21.7+)
try {
  process.loadEnvFile(join(racine, '.env'));
} catch {
  // pas de fichier .env : on garde les variables existantes
}

export const config = Object.freeze({
  port: Number(process.env.PORT ?? 3000),
  fichierBase: process.env.FICHIER_BASE ?? join(racine, 'data', 'taches.db'),
  jwtSecret: process.env.JWT_SECRET ?? 'secret-de-dev-a-changer-en-production',
  jwtDureeSecondes: Number(process.env.JWT_DUREE_SECONDES ?? 3600),
  logNiveau: process.env.LOG_NIVEAU ?? 'info',
});
