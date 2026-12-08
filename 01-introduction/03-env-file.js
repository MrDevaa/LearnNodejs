// Lancer : node --env-file=01-introduction/.env.example 01-introduction/03-env-file.js
// (ou copie .env.example en .env et utilise --env-file=01-introduction/.env)
//
// Depuis Node 20.6, plus besoin du paquet "dotenv" !
// Variante : --env-file-if-exists=.env (pas d'erreur si le fichier manque)

const port = Number(process.env.PORT ?? 3000); // ?? = valeur par défaut si undefined
const appName = process.env.APP_NAME ?? 'App sans nom';
const debug = process.env.DEBUG === 'true';

console.log({ port, appName, debug });

// On peut aussi charger un .env depuis le code :
// process.loadEnvFile('.env');

if (!process.env.APP_NAME) {
  console.warn('⚠ APP_NAME non défini : as-tu passé --env-file ?');
}
