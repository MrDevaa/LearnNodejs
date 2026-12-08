// Configuration lue depuis les variables d'environnement (fichier .env, voir .env.example).

const env = process.env;

export const config = Object.freeze({
  port: Number(env.PORT ?? 3000),
  niveauLog: env.LOG_LEVEL ?? 'info',
  baseDeDonnees: env.DATABASE_URL ?? 'file:data/taches.db',
  jwtSecret: env.JWT_SECRET ?? 'secret-de-developpement-a-changer-absolument',
  jwtDuree: env.JWT_DUREE ?? '2h',
  production: env.NODE_ENV === 'production',
});

if (config.production && config.jwtSecret.startsWith('secret-de-developpement')) {
  throw new Error('JWT_SECRET doit être défini en production');
}
