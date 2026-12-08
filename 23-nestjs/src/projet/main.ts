// PROJET 23 : API de bibliothèque avec NestJS
// Lancer : cd 23-nestjs && npm run dev
// Tests  : cd 23-nestjs && npm test
//
// Clés API (en-tête x-api-key) : "cle-biblio" (bibliothécaire), "cle-lecteur" (lecteur)
//
// Structure :
//   app.module.ts            module racine + guard global
//   commun/roles.ts          @Roles() + RolesGuard
//   auteurs/                 module Auteurs (exporte AuteursService)
//   livres/                  module Livres (importe AuteursModule) : livres et emprunts

import { creerApplication } from './app.js';

const app = await creerApplication();
const port = Number(process.env.PORT ?? 3000);
await app.listen(port);
console.log(`🚀 API Bibliothèque (NestJS) sur http://localhost:${port}/api/livres`);
