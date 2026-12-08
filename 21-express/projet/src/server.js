// PROJET 21 : API REST de produits avec Express 5 + Zod
// Lancer : cd 21-express && npm run projet      (ou npm run projet:dev)
// Tests  : cd 21-express && npm test
//
// Structure :
//   src/app.js                       crée l'app (middlewares, routes, erreurs)
//   src/erreurs.js                   HttpError
//   src/middlewares/valider.js       validation Zod réutilisable
//   src/produits/produits.schemas.js schémas Zod
//   src/produits/produits.routes.js  routes + contrôleur
//   src/produits/produits.service.js logique métier
//   src/produits/produits.repository.js stockage

import { creerApp } from './app.js';

const PORT = Number(process.env.PORT ?? 3000);
const serveur = creerApp().listen(PORT, () => {
  console.log(`🚀 API Produits (Express) sur http://localhost:${PORT}/api/produits`);
});

process.on('SIGINT', () => serveur.close(() => process.exit(0)));
process.on('SIGTERM', () => serveur.close(() => process.exit(0)));
